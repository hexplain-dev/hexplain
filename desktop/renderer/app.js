/* Hexplain desktop window. Builds every element with the DOM API, never innerHTML. */
(function () {
  "use strict";
  const H = window.HX;
  const api = window.hexplain;
  const $ = (id) => document.getElementById(id);
  let info = { platform: "", version: "", requestUrl: "" };
  let mode = localStorage.getItem("hx-mode") === "tech" ? "tech" : "user";
  let lastScan = null;
  const customPaths = [];

  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : String(kid));
    return el;
  }
  const link = (text, url) => h("a", { class: "link", role: "link", tabindex: "0", onclick: () => api.open(url) }, text);

  function requestUrl(code) {
    const c = String(code || "").trim().slice(0, 80);
    return info.requestUrl + "&code=" + encodeURIComponent(c) + "&title=" + encodeURIComponent("Missing code: " + c);
  }

  // ---------- result card ----------

  function card(r, context) {
    const tech = mode === "tech";
    const copyBtn = h("button", { class: "btn small", type: "button" }, "Copy ticket note");
    copyBtn.addEventListener("click", async () => {
      await api.copy(H.ticketNote(r, mode, context));
      copyBtn.textContent = "Copied";
      setTimeout(() => (copyBtn.textContent = "Copy ticket note"), 1500);
    });
    const steps = tech ? r.tech : r.user;
    return h("div", { class: "card" },
      h("div", { class: "kind" }, r.product),
      h("div", { class: "code" }, r.code),
      h("h3", {}, r.name),
      h("p", { class: "sum" }, r.summary),
      r.note ? h("p", { class: "note" }, r.note) : null,
      tech && r.causes.length ? [h("h4", {}, "Likely causes"), h("ul", {}, r.causes.map((c) => h("li", {}, c)))] : null,
      steps.length ? [h("h4", {}, tech ? "Steps for IT support" : "What you can try"), h("ol", {}, steps.map((s) => h("li", {}, s)))] : null,
      r.escalate ? h("div", { class: "esc" }, h("b", {}, tech ? "Escalate: " : "When to get help: "), r.escalate) : null,
      h("div", { class: "actions" }, copyBtn, link("Official help", r.docs))
    );
  }

  function osCard(items) {
    return h("div", { class: "card oscard" },
      h("div", { class: "kind" }, "Windows built-in message"),
      h("h3", {}, "What Windows says about this code"),
      items.map((x) => h("p", { class: "sum" }, h("b", {}, H.hex8(x.code) + " (" + x.module + "): "), x.text)),
      h("p", { class: "note" }, "This text comes from Windows on this computer. It is often short, so also check where the error appeared.")
    );
  }

  function noMatch(q) {
    return h("div", { class: "card" },
      h("h3", {}, "Not in Hexplain yet"),
      h("p", { class: "sum" }, "Hexplain did not recognize a code in that text. Try the exact code as shown, for example H202, -6000 -77, 0x80070005 or AADSTS50076."),
      mode === "tech" ? h("p", { class: "note" }, "Tip: the Scan tab can find the matching Windows event or crash report, which often names the failing program and a more specific code.") : h("p", { class: "note" }, "If you need help now, copy the full error text and send it to your IT support."),
      h("div", { class: "actions" },
        info.requestUrl ? link("Request this code", requestUrl(q)) : null,
        link("Search the web", "https://www.bing.com/search?q=" + encodeURIComponent(String(q).slice(0, 200) + " error")))
    );
  }

  // ---------- look up ----------

  async function explain() {
    const q = $("q").value.trim();
    const out = $("results");
    out.replaceChildren();
    if (!q) return;
    const results = H.decode(q, { product: $("product").value });
    if (results.length > 1) out.append(h("p", { class: "summary" }, results.length + " possible matches, best first."));
    results.forEach((r) => out.append(card(r, "")));
    if (info.platform === "win32") {
      const codes = H.osCandidates(q);
      if (codes.length && (mode === "tech" || !results.length)) {
        const slot = h("div", {}, h("p", { class: "muted" }, h("span", { class: "spinner" }), "Asking Windows about this code..."));
        out.append(slot);
        const items = await api.osLookup(codes);
        slot.replaceChildren(...(items.length ? [osCard(items)] : []));
        if (!results.length && !items.length) out.append(noMatch(q));
        return;
      }
    }
    if (!results.length) out.append(noMatch(q));
  }

  // ---------- scan ----------

  function scanIntro() {
    const p = info.platform;
    if (p === "win32") return "Reads errors from the Windows Application, System and Security event logs, plus QuickBooks log files, and explains what it finds. Nothing leaves this computer.";
    if (p === "darwin") return "Reads crash reports and log files on this Mac and explains what it finds. Nothing leaves this computer.";
    return "Reads errors from the system journal, sign-in failures and crash dumps and explains what it finds. Nothing leaves this computer.";
  }

  function entryTitle(e, d) {
    if (d.event) return d.event.name;
    const known = d.codes.find((r) => !r.generic);
    if (known) return known.name;
    return e.message.slice(0, 140);
  }

  function renderScan() {
    const box = $("scan-results");
    box.replaceChildren();
    if (!lastScan) return;
    const f = $("filter").value.trim().toLowerCase();
    const onlyExplained = $("only-explained").checked;
    let shown = 0, explained = 0;
    const frag = document.createDocumentFragment();
    for (const item of lastScan.items) {
      const { e, d } = item;
      const has = d.explained;
      if (has) explained++;
      if (onlyExplained && !has) continue;
      if (f && (e.app + " " + e.provider + " " + e.message + " " + (e.id || "") + " " + entryTitle(e, d)).toLowerCase().indexOf(f) < 0) continue;
      if (++shown > 400) continue;
      const when = e.time ? new Date(e.time).toLocaleString() : "";
      const where = e.source === "windows" ? e.log + " log, " + e.provider + " " + e.id : e.file ? e.file : e.app;
      const det = h("details", { class: "entry" },
        h("summary", {},
          h("span", { class: "when" }, when),
          h("span", { class: "what" }, h("b", {}, e.app || e.provider || ""), " ", entryTitle(e, d)),
          h("span", { class: has ? "badge" : "badge none" }, has ? "Explained" : (e.level || "Entry"))
        ));
      det.addEventListener("toggle", () => {
        if (!det.open || det.dataset.filled) return;
        det.dataset.filled = "1";
        const ctx = where + (when ? " at " + when : "");
        det.append(h("div", { class: "body" },
          h("div", { class: "muted" }, where),
          h("pre", {}, e.message),
          d.event ? card(d.event, ctx) : null,
          d.codes.map((r) => card(r, ctx)),
          !has ? h("p", { class: "note" }, mode === "tech"
            ? "No known code in this entry. Search the event source and ID, or copy the code into the Look up tab."
            : "Hexplain has no explanation for this one. If it matches a problem you are having, send this text to IT support.") : null
        ));
      });
      frag.append(det);
    }
    if (!lastScan.items.length) { box.append(h("p", { class: "summary" }, "No errors found in this period. Try a longer look back, or include warnings.")); return; }
    box.append(h("p", { class: "summary" }, lastScan.items.length + " entries found, " + explained + " explained" + (shown > 400 ? ". Showing the first 400, use the filter to narrow down." : ".")));
    box.append(frag);
  }

  async function doScan() {
    const btn = $("scan");
    btn.disabled = true;
    $("scan-notes").replaceChildren(h("p", { class: "muted" }, h("span", { class: "spinner" }), "Scanning. This can take up to a minute on busy computers..."));
    $("scan-results").replaceChildren();
    try {
      const res = await api.scan({
        days: $("days").value, security: $("opt-security").checked, appLogs: $("opt-applogs").checked,
        crashes: $("opt-crashes").checked, warnings: $("opt-warnings").checked, custom: customPaths.slice()
      });
      lastScan = { raw: res, items: res.entries.map((e) => ({ e, d: H.decodeLogEntry(e) })) };
      const notes = res.notes.map((n) => {
        const text = typeof n === "string" ? n : n.text;
        const needsAdmin = typeof n === "object" && n.type === "needs-admin";
        return h("div", { class: "notice" }, h("span", {}, text),
          needsAdmin && info.platform === "win32" ? h("button", { class: "btn small", type: "button", onclick: () => api.relaunchAsAdmin() }, "Restart as administrator") : null);
      });
      $("scan-notes").replaceChildren(...notes);
      $("scan-bar").classList.remove("hidden");
      renderScan();
    } catch (err) {
      $("scan-notes").replaceChildren(h("div", { class: "notice" }, "The scan failed: " + (err && err.message ? err.message : err)));
    } finally {
      btn.disabled = false;
    }
  }

  function scanReport() {
    if (!lastScan) return "";
    const lines = ["Hexplain scan report", "Generated " + new Date().toLocaleString() + " on " + info.platform, ""];
    for (const { e, d } of lastScan.items) {
      if (!d.explained) continue;
      lines.push("[" + (e.time || "") + "] " + (e.source === "windows" ? e.log + " / " + e.provider + " / " + e.id : e.app));
      if (d.event) lines.push("  " + d.event.name + ": " + d.event.summary);
      for (const r of d.codes) lines.push("  " + r.code + " " + r.name + ": " + r.summary);
      lines.push("  Message: " + e.message.slice(0, 400));
      lines.push("");
    }
    return lines.join("\n");
  }

  function showCustom() {
    $("custom-list").textContent = customPaths.length ? "Also scanning: " + customPaths.join(", ") : "";
  }

  // ---------- wiring ----------

  function setMode(m) {
    mode = m;
    localStorage.setItem("hx-mode", m);
    document.querySelectorAll(".seg").forEach((b) => b.classList.toggle("active", b.dataset.mode === m));
    if ($("q").value.trim()) explain();
    if (lastScan) renderScan();
  }

  function setTab(t) {
    document.querySelectorAll(".tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === t));
    ["lookup", "scan", "about"].forEach((x) => $("tab-" + x).classList.toggle("hidden", x !== t));
  }

  async function init() {
    info = await api.info();
    for (const [k, v] of Object.entries(H.PRODUCTS)) $("product").append(h("option", { value: k }, v));
    $("version").textContent = "Version " + info.version;
    $("scan-intro").textContent = scanIntro();
    if (info.platform === "darwin") $("opt-security").parentElement.classList.add("hidden");
    if (info.platform === "linux") $("lbl-security").textContent = "Sign-in failures";
    if (info.platform !== "win32") $("lbl-applogs").textContent = info.platform === "darwin" ? "App logs in ~/Library/Logs" : "App logs";
    if (info.platform === "linux") $("opt-applogs").parentElement.classList.add("hidden");

    document.querySelectorAll(".tab").forEach((b) => b.addEventListener("click", () => setTab(b.dataset.tab)));
    document.querySelectorAll(".seg").forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode)));
    setMode(mode);
    $("go").addEventListener("click", explain);
    $("q").addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) explain(); });
    $("product").addEventListener("change", () => { if ($("q").value.trim()) explain(); });
    $("paste").addEventListener("click", async () => { $("q").value = await api.paste(); explain(); });
    $("scan").addEventListener("click", doScan);
    $("filter").addEventListener("input", renderScan);
    $("only-explained").addEventListener("change", renderScan);
    $("copy-report").addEventListener("click", async () => {
      await api.copy(scanReport());
      $("copy-report").textContent = "Copied";
      setTimeout(() => ($("copy-report").textContent = "Copy report"), 1500);
    });
    $("add-files").addEventListener("click", async () => { for (const p of await api.pick()) if (!customPaths.includes(p)) customPaths.push(p); showCustom(); });
    $("add-folder").addEventListener("click", async () => { for (const p of await api.pickFolder()) if (!customPaths.includes(p)) customPaths.push(p); showCustom(); });
    $("q").focus();
  }

  init();
})();
