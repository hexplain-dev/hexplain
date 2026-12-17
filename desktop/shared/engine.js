/*
 * Detection and decoding engine.
 * Runs in the browser (content script, popup) and in Node (tests).
 * It has no network access and no dependencies.
 */
(function (root) {
  "use strict";

  const FACILITIES = {
    0: "Null", 1: "RPC", 2: "Dispatch", 3: "Storage", 4: "ITF (interface specific)",
    7: "Win32", 8: "Windows", 9: "Security / SSPI", 10: "Control", 11: "Certificates",
    12: "Internet (WinINet)", 13: "Media server", 14: "MSMQ", 15: "Setup API",
    16: "Smart card", 17: "COM+", 18: "Active Directory (AAF)", 19: "URT (.NET)",
    20: "ACS", 21: "DirectPlay", 22: "UMI", 23: "SXS (side by side)",
    24: "Device management (MDM enrollment)", 25: "HTTP", 26: "Usage logs",
    32: "Background Intelligent Transfer", 36: "Windows Update",
    0x7D1: "Intune / Configuration Manager"
  };

  function hex8(n) {
    return "0x" + (n >>> 0).toString(16).toUpperCase().padStart(8, "0");
  }

  function getData() {
    return root.ECD_DATA || (typeof require === "function" ? require("./data.js") : null);
  }

  // Order matters: earlier patterns win when matches overlap.
  const PATTERNS = [
    // Entra ID / Azure AD sign-in errors
    { type: "aadsts", re: /\bAADSTS(\d{4,7})\b/gi, key: (m) => m[1] },
    // SMTP enhanced status codes after a reply code ("550 5.1.1") or a hash ("#5.7.1")
    { type: "smtp", re: /(?:\b[245]\d\d[ \-]|#)([245]\.\d{1,3}\.\d{1,3})\b/g, key: (m) => m[1], group: 1 },
    // Hex codes: HRESULT, NTSTATUS, stop codes, Win32
    { type: "hex", re: /\b0x([0-9a-f]{8})\b/gi, key: (m) => m[1] },
    // Negative decimal HRESULT as shown by Intune and ConfigMgr, e.g. -2016281112
    { type: "negdec", re: /(?<![\w.])-(\d{10})\b/g, key: (m) => m[1] },
    // HTTP status with an explicit HTTP prefix
    { type: "http", re: /\bHTTP(?:\/\d(?:\.\d)?)?[ :]+([1-5]\d\d)\b/g, key: (m) => m[1], group: 1 },
    // Named stop codes, e.g. IRQL_NOT_LESS_OR_EQUAL
    { type: "stopname", re: /\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+){1,}\b/g, key: (m) => m[0] }
  ];

  /** Resolve a raw match into a decoded result, or null if we do not recognize it. */
  function resolve(type, key) {
    const D = getData();
    if (!D) return null;
    switch (type) {
      case "aadsts": {
        const k = String(parseInt(key, 10));
        const e = D.aadsts[k];
        return e ? result("aadsts", "AADSTS" + k, e) : null;
      }
      case "smtp": {
        const e = D.smtp[key];
        return e ? result("smtp", key, e) : null;
      }
      case "http": {
        const e = D.http[key];
        return e ? result("http", "HTTP " + key, e) : null;
      }
      case "stopname": {
        const code = D.stopByName[key];
        if (code) return result("stop", code, D.stop[code]);
        return D.byName[key] ? D.byName[key]() : null;
      }
      case "negdec": {
        const n = -parseInt(key, 10);
        if (n < -2147483648) return null;
        return resolveHex(n >>> 0, true);
      }
      case "hex":
        return resolveHex(parseInt(key, 16) >>> 0, false);
      default:
        return null;
    }
  }

  function resolveHex(n, fromNegative) {
    const D = getData();
    const code = hex8(n);
    const label = fromNegative ? code + " (" + (n | 0) + ")" : code;

    if (D.hresult[code]) return result("hresult", label, D.hresult[code]);
    if (D.ntstatus[code]) return result("ntstatus", label, D.ntstatus[code]);
    if (D.stop[code]) return result("stop", label, D.stop[code]);

    // Small values are plain Win32 errors written in hex.
    if (n <= 0xFFFF && !fromNegative) {
      const w = D.win32[String(n)];
      return w ? result("win32", label + " (" + n + ")", w) : null;
    }

    const severity = (n >>> 31) & 1;
    const facility = (n >>> 16) & 0x7ff;
    const low = n & 0xffff;

    // HRESULT_FROM_WIN32: 0x8007xxxx
    if (severity === 1 && facility === 7) {
      const w = D.win32[String(low)];
      if (w) {
        return Object.assign(result("hresult", label, w), {
          note: "This is Windows error " + low + " (" + w.name + ") wrapped as an HRESULT."
        });
      }
      return generic(label, "Win32", low);
    }

    // Anything else with the severity bit set: decode the structure so the tech gets something useful.
    if (severity === 1 && (n >>> 28) === 0x8) {
      const fname = FACILITIES[facility];
      if (fname) return generic(label, fname, low);
    }
    return null;
  }

  function generic(label, facilityName, low) {
    return {
      kind: "hresult",
      code: label,
      name: "Unlisted HRESULT",
      summary: "A failure code from the " + facilityName + " area of Windows (facility). " +
        "The specific value " + low + " is not in our database yet.",
      causes: [],
      fixes: ["Search the full code together with the product name that showed it."],
      generic: true
    };
  }

  function result(kind, code, e) {
    return {
      kind: kind,
      code: code,
      name: e.name,
      summary: e.summary,
      causes: e.causes || [],
      fixes: e.fixes || []
    };
  }

  /**
   * Find every recognized code in a block of text.
   * Returns [{start, end, text, result}] sorted by start, without overlaps.
   */
  function detect(text) {
    const out = [];
    if (!text || text.length < 3) return out;
    for (const p of PATTERNS) {
      p.re.lastIndex = 0;
      let m;
      while ((m = p.re.exec(text)) !== null) {
        let start = m.index;
        let matched = m[0];
        if (p.group) {
          const g = m[p.group];
          start = m.index + m[0].lastIndexOf(g);
          matched = g;
        }
        if (p.type === "negdec") { start = m.index; matched = m[0]; }
        const end = start + matched.length;
        if (out.some((o) => start < o.end && end > o.start)) continue;
        const r = resolve(p.type, p.key(m));
        if (r) out.push({ start: start, end: end, text: matched, result: r });
      }
    }
    return out.sort((a, b) => a.start - b.start);
  }

  /** Decode one code typed by a person (popup search, right-click on a selection). */
  function lookup(input) {
    const D = getData();
    if (!input) return null;
    let q = String(input).trim();
    if (!q) return null;

    // First, try the same detection used on pages.
    const found = detect(q);
    if (found.length) return found[0].result;

    const upper = q.toUpperCase().replace(/\s+/g, "");

    // Bare SMTP status like 5.7.1
    if (/^[245]\.\d{1,3}\.\d{1,3}$/.test(upper) && D.smtp[upper]) return resolve("smtp", upper);
    // Hex without 0x
    if (/^[0-9A-F]{8}$/.test(upper)) return resolveHex(parseInt(upper, 16) >>> 0, false);
    if (/^0X[0-9A-F]{1,8}$/.test(upper)) return resolveHex(parseInt(upper, 16) >>> 0, false);
    // Negative decimal
    if (/^-\d{1,10}$/.test(upper)) {
      const n = parseInt(upper, 10);
      if (n >= -2147483648) return resolveHex(n >>> 0, true);
    }
    // Plain decimal: Win32 first, then AADSTS, then HTTP
    if (/^\d{1,7}$/.test(upper)) {
      const n = String(parseInt(upper, 10));
      if (D.win32[n]) return result("win32", "Error " + n + " (" + hex8(parseInt(n, 10)) + ")", D.win32[n]);
      if (D.aadsts[n]) return resolve("aadsts", n);
      if (D.http[n]) return resolve("http", n);
      // Large unsigned decimal HRESULT
      const big = parseInt(upper, 10);
      if (big > 0xFFFF && big <= 0xFFFFFFFF) return resolveHex(big >>> 0, false);
    }
    // Symbolic names: stop codes, Win32, HRESULT, NTSTATUS
    if (D.stopByName[upper]) return resolve("stopname", upper);
    const byName = D.byName[upper];
    if (byName) return byName();
    return null;
  }

  /** Plain text block a tech can paste into a ticket. */
  function ticketNote(r) {
    const lines = [r.code + " " + r.name, r.summary];
    if (r.note) lines.push(r.note);
    if (r.causes.length) lines.push("Likely causes: " + r.causes.join("; "));
    if (r.fixes.length) lines.push("Next steps: " + r.fixes.join("; "));
    return lines.join("\n");
  }

  /** Official reference link. We link out instead of copying anyone's docs. */
  function docsUrl(r) {
    if (r.kind === "aadsts") {
      const n = r.code.replace(/\D/g, "");
      return "https://login.microsoftonline.com/error?code=" + n;
    }
    if (r.kind === "http") {
      return "https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/" + r.code.replace(/\D/g, "");
    }
    const term = r.kind === "smtp" ? "Exchange NDR " + r.code : r.code.split(" ")[0];
    return "https://learn.microsoft.com/en-us/search/?terms=" + encodeURIComponent(term);
  }

  const KIND_LABELS = {
    win32: "Windows error", hresult: "HRESULT", ntstatus: "NTSTATUS",
    stop: "Blue screen stop code", aadsts: "Microsoft Entra sign-in",
    smtp: "Email delivery (SMTP)", http: "HTTP status"
  };

  const api = { detect, lookup, resolve, ticketNote, docsUrl, hex8, KIND_LABELS };
  root.ECD = api;
  if (typeof module === "object" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
