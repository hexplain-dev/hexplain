/*
 * Desktop decoder. Combines the shared extension engine (Windows, Microsoft 365, email, blue screen codes)
 * with the desktop knowledge base (QuickBooks, Windows Event Log IDs, crash signals).
 * Runs in the app window and in Node tests. No network access.
 */
(function (root) {
  "use strict";

  const E = root.ECD || (typeof require === "function" ? require("../shared/engine.js") : null);
  const A = root.HX_APPS || (typeof require === "function" ? require("../data/apps.js") : null);
  if (typeof require === "function" && !root.ECD_DATA) require("../shared/data.js");

  const PRODUCTS = {
    any: "Not sure",
    qbd: "QuickBooks Desktop",
    qbo: "QuickBooks Online",
    windows: "Windows",
    m365: "Microsoft 365, Outlook or email",
    mac: "macOS",
    linux: "Linux"
  };

  // Steps an end user can safely try for codes from the shared engine, by kind.
  const USER_STEPS = {
    aadsts: ["Sign out of the Microsoft app or website and sign in again", "Make sure you are using your work or school account", "If your phone shows a sign-in approval, approve it", "If it still fails, send the ticket note to IT support"],
    smtp: ["Check the recipient's email address for typos", "If the message says the problem is temporary, wait and send again later", "Send the ticket note and the bounce message to IT support"],
    http: ["Refresh the page", "Check that other websites load", "Try again in a few minutes"],
    stop: ["Restart the computer", "Think about anything new you installed or plugged in recently", "If the blue screen comes back, send the ticket note to IT support"],
    default: ["Write down what you were doing when the error appeared", "Close the program and open it again", "Restart the computer if it keeps happening", "If it still happens, send the ticket note to IT support"]
  };
  const ESCALATE = {
    aadsts: "If signing in again does not help, your IT team needs to check your account or sign-in policy.",
    smtp: "If the address is correct and it keeps bouncing, IT support should check the mail flow.",
    stop: "Repeated blue screens can mean failing hardware or a driver problem. Contact IT support.",
    default: "If the steps do not help, contact IT support or the vendor of the program that showed the error."
  };

  const QB_WORDS = /quick\s?books|\bqbw?\b|\bqbo\b|intuit|payroll|company file/i;
  const BANK_WORDS = /bank|feed|qbo|quickbooks online/i;

  function hasQbContext(q, product) {
    return product === "qbd" || product === "qbo" || QB_WORDS.test(q);
  }

  function fromEngine(r) {
    const kind = USER_STEPS[r.kind] ? r.kind : "default";
    return {
      kind: r.kind,
      product: E.KIND_LABELS[r.kind] || r.kind,
      code: r.code,
      name: r.name,
      summary: r.summary,
      note: r.note || "",
      causes: r.causes || [],
      user: USER_STEPS[kind],
      tech: r.fixes || [],
      escalate: ESCALATE[kind] || ESCALATE.default,
      docs: E.docsUrl(r),
      generic: !!r.generic
    };
  }

  function fromApp(kind, product, code, e, docs, note) {
    return {
      kind: kind, product: product, code: code, name: e.name, summary: e.summary, note: note || "",
      causes: e.causes || [], user: e.user || USER_STEPS.default, tech: e.tech || [],
      escalate: e.escalate || ESCALATE.default, docs: docs, generic: false
    };
  }

  function qbDocs(code) {
    return "https://www.google.com/search?q=" + encodeURIComponent("site:quickbooks.intuit.com QuickBooks error " + code);
  }

  /** QuickBooks codes found in text. Returns [{result, rank}] where a higher rank shows first. */
  function quickbooks(q, product) {
    const out = [];
    const ctx = hasQbContext(q, product);
    const D = A.qbDesktop;
    const add = (key, label, note, strong) => {
      const e = D[key];
      if (!e || out.some((o) => o.result.name === e.name && o.result.code === label)) return;
      out.push({ result: fromApp("quickbooks", "QuickBooks Desktop", label, e, qbDocs(label), note), rank: ctx || strong ? 3 : 1 });
    };
    let m;

    const hre = /\bH\s?-?(101|202|303|505)\b/gi;
    while ((m = hre.exec(q))) add("H" + m[1], "H" + m[1], "", true);

    // Pairs such as "-6000, -77" or "6189, 816"
    const pre = /(?:^|[^\w.])-?(6\d{3})\s*,\s*-?(\d{1,5})\b|(?:^|[^\w.])-?(6\d{3})\s+-(\d{1,5})\b/g;
    const pairsSeen = new Set();
    while ((m = pre.exec(q))) {
      const a = m[1] || m[3], b = String(parseInt(m[2] || m[4], 10));
      pairsSeen.add(a);
      const label = a + ", " + (b === "0" ? "0" : "-" + b);
      if (D[a + ":" + b]) add(a + ":" + b, label, "", true);
      else if (a === "6000") add("6000", label, "The second number (" + b + ") is not in our database yet. The general 6000 steps below still apply.", true);
      else if (ctx) add("6000", label, "This exact QuickBooks code is not in our database yet. These are the general steps for company file errors.", true);
    }
    // A 6xxx code typed without its second number
    const sre = /(?:^|[^\w.])-?(6\d{3})\b/g;
    while ((m = sre.exec(q))) {
      const a = m[1];
      if (pairsSeen.has(a)) continue;
      if (a === "6000") add("6000", "-6000", "", false);
      const keys = Object.keys(D).filter((k) => k.indexOf(a + ":") === 0);
      for (const k of keys) add(k, a + ", " + (k.split(":")[1] === "0" ? "0" : "-" + k.split(":")[1]), "Matched on the first number only. Check that the second number in your error matches.", false);
    }

    const nre = /\b(15106|15215|15222|15241|15270|1328|3371|1603|1904|1935|1722|1402|12\d{3})\b/g;
    while ((m = nre.exec(q))) {
      const n = m[1];
      if (/^12\d{3}$/.test(n)) { if (parseInt(n, 10) <= 12200) add("12000", n, "", ctx); continue; }
      if (/^(1603|1904|1935|1722|1402)$/.test(n)) { if (ctx) add("INSTALL", n, "", true); continue; }
      if (n === "3371") { add("3371", /11118/.test(q) ? "3371, -11118" : "3371", "", ctx || /11118/.test(q)); continue; }
      add(n, n, "", /^15/.test(n));
    }
    if (/\b80029c4a\b/i.test(q)) add("80029C4A", "80029C4A", "", true);
    const psre = /\bPS\s?-?(\d{3})\b/gi;
    while ((m = psre.exec(q))) if (D["PS" + m[1]]) add("PS" + m[1], "PS" + m[1], "", true);
    const olre = /\b(OLSU|OL)\s?-\s?(\d{3,4})\b/gi;
    while ((m = olre.exec(q))) add(m[1].toUpperCase(), m[1].toUpperCase() + "-" + m[2], "Hexplain explains OL and OLSU bank feed codes as a group.", true);
    if (/unrecoverable error/i.test(q) && (ctx || /\d{5}\s+\d{5}/.test(q))) add("UNRECOVERABLE", "Unrecoverable error", "", true);

    // QuickBooks Online bank connection codes are short numbers, so only with QuickBooks or bank context.
    if (product === "qbo" || (ctx && BANK_WORDS.test(q))) {
      const bre = /\b(102|103|185|9999)\b/g;
      while ((m = bre.exec(q))) {
        const e = A.qbOnline[m[1]];
        out.push({ result: fromApp("quickbooks", "QuickBooks Online banking", m[1], e, qbDocs("bank " + m[1])), rank: 3 });
      }
    }
    return out;
  }

  function evDocs(key) {
    const p = key.split(":");
    return "https://learn.microsoft.com/en-us/search/?terms=" + encodeURIComponent("Event ID " + p[1] + " " + p[0]);
  }

  function eventResult(key) {
    const e = A.winEvents[key];
    if (!e) return null;
    const p = key.split(":");
    return fromApp("event", "Windows Event Log", p[0] + ", Event ID " + p[1], e, evDocs(key));
  }

  /** Event IDs typed as "event 41" or "Event ID 7031". */
  function events(q) {
    const out = [];
    const re = /\bevent\s*(?:id)?\s*[:#]?\s*(\d{1,5})\b/gi;
    let m;
    while ((m = re.exec(q))) {
      const id = m[1];
      const keys = Object.keys(A.winEvents).filter((k) => k.split(":")[1] === id);
      const lower = q.toLowerCase();
      for (const k of keys) {
        if (out.some((o) => o.result.name === A.winEvents[k].name)) continue;
        const provider = k.split(":")[0].toLowerCase().replace("microsoft-windows-", "");
        out.push({ result: eventResult(k), rank: lower.indexOf(provider) >= 0 ? 4 : 2 });
      }
    }
    return out;
  }

  function crashResult(key, label) {
    const e = A.crash[key];
    if (!e) return null;
    const docs = /^EXC_/.test(key) ? "https://developer.apple.com/search/?q=" + encodeURIComponent(key)
      : "https://man7.org/linux/man-pages/man7/signal.7.html";
    return fromApp("crash", "Crash report", label || key, e, docs);
  }

  function crashes(q) {
    const out = [];
    const re = /\b(SIG[A-Z]{3,4}|EXC_[A-Z_]+)\b/g;
    let m;
    while ((m = re.exec(q))) {
      if (!A.crash[m[1]] || out.some((o) => o.result.code === m[1])) continue;
      out.push({ result: crashResult(m[1]), rank: 2 });
    }
    if (/out of memory|oom[- ]kill/i.test(q)) out.push({ result: crashResult("OOM", "Out of memory"), rank: 2 });
    return out;
  }


  const MS_WORDS = /outlook|office|onedrive|teams|sharepoint|microsoft 365|m365|exchange/i;

  function msDocs(code) {
    return "https://learn.microsoft.com/en-us/search/?terms=" + encodeURIComponent(code);
  }

  /** Outlook, Microsoft 365 app and browser errors. */
  function microsoft(q, product) {
    const out = [];
    const ctx = product === "m365" || MS_WORDS.test(q);
    const push = (e, label, prod, docs, rank) => {
      if (!e || out.some((o) => o.result.name === e.name)) return;
      out.push({ result: fromApp("microsoft", prod, label, e, docs), rank: rank });
    };
    let m;
    const hex = /\b(?:0x)?([0-9a-f]{8})\b/gi;
    while ((m = hex.exec(q))) {
      if (!/^0x/i.test(m[0]) && !/[a-f]/i.test(m[1]) && !/^[48c]/i.test(m[1])) continue;
      const key = "0x" + m[1].toUpperCase();
      push(A.outlook[key], key, "Outlook and Microsoft 365", msDocs(key + " Outlook"), ctx ? 3 : 2);
    }
    const caa = /\b(?:0x)?(CAA[0-9A-F]{5})\b/gi;
    while ((m = caa.exec(q))) {
      const code = m[1].toUpperCase();
      let note = "";
      if (code === "CAA20003") note = "CAA20003 is often caused by a wrong clock or time zone. Check that first.";
      else if (/^CAA7/.test(code)) note = "CAA7xxxx codes usually point to a network, proxy or TLS problem.";
      push(Object.assign({}, A.outlook.CAA), code, "Microsoft 365 sign-in", msDocs(code), 3);
      if (note) out[out.length - 1].result.note = note;
    }
    const lower = q.toLowerCase();
    const phrases = [["cannot start microsoft outlook", "Cannot start Microsoft Outlook"], ["the set of folders cannot be opened", "Cannot start Microsoft Outlook"],
      ["need password", "Need password"], ["keeps asking for my password", "Need password"], ["keeps asking for password", "Need password"],
      ["mailbox is full", "Mailbox full"], ["mailbox full", "Mailbox full"], ["mailbox is almost full", "Mailbox full"],
      ["something went wrong", "Something went wrong"]];
    for (const p of phrases) if (lower.indexOf(p[0]) >= 0) push(A.outlook[p[1]], p[1], "Outlook and Microsoft 365", msDocs(p[1]), 3);

    const br = /\b(?:NET::)?((?:ERR|SEC_ERROR|SSL_ERROR)_[A-Z_]+)\b/g;
    while ((m = br.exec(q))) {
      const e = A.browser[m[1]];
      push(e, m[1], "Web browser", "https://www.google.com/search?q=" + encodeURIComponent(m[1] + " browser error"), 3);
    }
    return out;
  }

  /**
   * Decode whatever a person typed or pasted. Returns an array of results, best first.
   * opts.product is one of the PRODUCTS keys and moves matching results to the top.
   */
  function decode(input, opts) {
    const q = String(input || "").trim().slice(0, 20000);
    if (!q) return [];
    const product = (opts && opts.product) || "any";
    const ranked = [];

    ranked.push(...quickbooks(q, product));
    ranked.push(...microsoft(q, product));
    ranked.push(...events(q));
    ranked.push(...crashes(q));

    const engineHits = E.detect(q).map((h) => h.result);
    if (!engineHits.length) {
      const one = E.lookup(q.replace(/^(error|code|error code)\s*[:#]?\s*/i, ""));
      if (one) engineHits.push(one);
    }
    const engineRank = product === "qbd" || product === "qbo" ? 1 : 2;
    for (const r of engineHits) ranked.push({ result: fromEngine(r), rank: r.generic ? 0 : engineRank });

    const seen = new Set();
    const hasSpecific = ranked.some((x) => !x.result.generic);
    return ranked
      .filter((x) => !(hasSpecific && x.result.generic))
      .map((x, i) => Object.assign(x, { i }))
      .sort((a, b) => b.rank - a.rank || a.i - b.i)
      .map((x) => x.result)
      .filter((r) => {
        const k = r.product + "|" + r.code + "|" + r.name;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      });
  }

  /**
   * Decode one log entry from a scan: {source, provider, id, message, ...}.
   * Returns {event, codes, explained}: the explanation of the event itself (if known) and of any codes in its text.
   */
  function decodeLogEntry(entry) {
    let event = null;
    if (entry.source === "windows" && entry.provider && entry.id != null) {
      event = eventResult(entry.provider + ":" + entry.id);
    }
    const text = [entry.app || "", entry.message || ""].join(" ");
    const codes = decode(text, { product: entry.product || "any" }).filter((r) => !event || r.name !== event.name);
    // Only a known event or a specific code counts as explained. A code we only know the category of does not.
    return { event: event, codes: codes, explained: !!event || codes.some((r) => !r.generic) };
  }

  /** Plain text for a ticket or chat message. mode is "user" or "tech". */
  function ticketNote(r, mode, context) {
    const lines = [];
    lines.push(r.product + ": " + r.code + " " + r.name);
    lines.push(r.summary);
    if (r.note) lines.push(r.note);
    if (context) lines.push("Context: " + context);
    if (r.causes.length) lines.push("Likely causes: " + r.causes.join("; "));
    if (mode === "tech") {
      if (r.tech.length) lines.push("Steps: " + r.tech.join("; "));
    } else {
      if (r.user.length) lines.push("Already tried / user steps: " + r.user.join("; "));
    }
    if (r.escalate) lines.push("Escalation: " + r.escalate);
    lines.push("Reference: " + r.docs);
    lines.push("(Decoded by Hexplain)");
    return lines.join("\n");
  }

  /** Pull candidate numeric codes out of text so the operating system can be asked about them. */
  function osCandidates(input) {
    const q = String(input || "");
    const out = [];
    let m;
    const hex = /\b0x([0-9a-f]{1,8})\b/gi;
    while ((m = hex.exec(q))) out.push(parseInt(m[1], 16) >>> 0);
    const neg = /(?<![\w.])-(\d{9,10})\b/g;
    while ((m = neg.exec(q))) { const n = -parseInt(m[1], 10); if (n >= -2147483648) out.push(n >>> 0); }
    if (!out.length) {
      const bare = q.trim().match(/^(?:error\s*)?(\d{1,5}|[0-9a-f]{8})$/i);
      if (bare) out.push(/^[0-9a-f]{8}$/i.test(bare[1]) && /[a-f]/i.test(bare[1]) ? parseInt(bare[1], 16) >>> 0 : parseInt(bare[1], 10));
    }
    return Array.from(new Set(out)).slice(0, 5);
  }

  const api = { decode, decodeLogEntry, ticketNote, osCandidates, PRODUCTS, hex8: E.hex8 };
  root.HX = api;
  if (typeof module === "object" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
