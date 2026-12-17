/*
 * Reads recent errors from the computer's own logs. Runs only when the user clicks Scan.
 * Nothing leaves the computer.
 *   Windows: Application, System and (as administrator) Security event logs, plus app log files (QuickBooks)
 *   macOS:   crash reports in DiagnosticReports
 *   Linux:   systemd journal errors, sign-in failures, crash dumps
 * Plus any log files or folders the user picks.
 */
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFile } = require("child_process");

const MAX_MSG = 2000;
const MAX_FILE_BYTES = 512 * 1024;
const LINE_HINT = /\b(error|exception|fail(ed|ure)?|fatal|crash(ed)?|unrecoverable|denied|timed out|timeout)\b|0x[0-9a-f]{8}|\bH[1-5]0[1-5]\b|-6\d{3}\b/i;

function run(cmd, args, opts) {
  return new Promise((resolve) => {
    execFile(cmd, args, Object.assign({ maxBuffer: 32 * 1024 * 1024, timeout: 90000, windowsHide: true }, opts || {}),
      (err, stdout, stderr) => resolve({ err, stdout: String(stdout || ""), stderr: String(stderr || "") }));
  });
}

function powershell(script) {
  const full = "$ProgressPreference='SilentlyContinue';[Console]::OutputEncoding=[Text.Encoding]::UTF8;" + script;
  const encoded = Buffer.from(full, "utf16le").toString("base64");
  return run("powershell.exe", ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-EncodedCommand", encoded]);
}

function clip(s) {
  s = String(s || "").replace(/\s+/g, " ").trim();
  return s.length > MAX_MSG ? s.slice(0, MAX_MSG) + " ..." : s;
}

function parseJsonList(text) {
  const t = text.trim();
  if (!t) return [];
  try {
    const v = JSON.parse(t);
    return Array.isArray(v) ? v : [v];
  } catch (e) {
    return [];
  }
}

// ---------- Windows ----------

function windowsEventScript(days, warnings, security) {
  const levels = warnings ? "1,2,3" : "1,2";
  const logs = security ? "'Application','System','Security'" : "'Application','System'";
  return `
$start=(Get-Date).AddDays(-${days})
$out=New-Object System.Collections.ArrayList
foreach($log in @(${logs})){
  try {
    if($log -eq 'Security'){
      $ev=Get-WinEvent -FilterHashtable @{LogName='Security';Id=@(4625,4740,4771,4776,4719,1102);StartTime=$start} -MaxEvents 300 -ErrorAction Stop
    } else {
      $ev=Get-WinEvent -FilterHashtable @{LogName=$log;Level=@(${levels});StartTime=$start} -MaxEvents 400 -ErrorAction Stop
    }
    foreach($e in $ev){
      # 4776 is logged for every NTLM credential check. Status 0 means it succeeded, so it is not a problem.
      if($e.Id -eq 4776 -and $e.Properties.Count -gt 3 -and [int64]$e.Properties[3].Value -eq 0){ continue }
      $m=$e.Message; if(-not $m){ $m=($e.Properties | ForEach-Object { $_.Value }) -join ' ' }
      [void]$out.Add([pscustomobject]@{log=$log;time=$e.TimeCreated.ToString('o');provider=$e.ProviderName;id=$e.Id;level=$e.LevelDisplayName;message=[string]$m})
    }
  } catch {
    $msg=$_.Exception.Message
    if($msg -match 'No events were found'){ }
    elseif($_.Exception -is [System.UnauthorizedAccessException] -or $msg -match 'unauthorized|privilege|Access is denied'){ [void]$out.Add([pscustomobject]@{log=$log;error='access'}) }
    else { [void]$out.Add([pscustomobject]@{log=$log;error=$msg}) }
  }
}
$admin=([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
[void]$out.Add([pscustomobject]@{admin=$admin})
ConvertTo-Json -InputObject @($out) -Depth 3 -Compress
`;
}

async function scanWindowsEvents(opts, notes) {
  const res = await powershell(windowsEventScript(opts.days, opts.warnings, opts.security));
  const rows = parseJsonList(res.stdout);
  if (!rows.length && res.err) notes.push("Could not read the Windows event logs: " + clip(res.stderr || res.err.message));
  const entries = [];
  let admin = false;
  for (const r of rows) {
    if (r.admin !== undefined) { admin = !!r.admin; continue; }
    if (r.error === "access") { notes.push({ type: "needs-admin", text: "The " + r.log + " log needs administrator rights. Use Restart as administrator to include it." }); continue; }
    if (r.error) { notes.push("Could not read the " + r.log + " log: " + clip(r.error)); continue; }
    entries.push({
      source: "windows", log: r.log, time: r.time, provider: r.provider, id: r.id, level: r.level || "",
      app: r.provider, message: clip(r.message)
    });
  }
  return { entries, admin };
}

// App log folders checked automatically on Windows. QuickBooks keeps QBWin.log under the user's local app data.
function windowsAppLogRoots() {
  const local = process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local");
  const programData = process.env.PROGRAMDATA || "C:\\ProgramData";
  return [
    { dir: path.join(local, "Intuit"), app: "QuickBooks", product: "qbd" },
    { dir: path.join(programData, "Intuit"), app: "QuickBooks", product: "qbd" }
  ];
}

// ---------- Files (QuickBooks logs, custom logs) ----------

function listLogFiles(dir, sinceMs, depth, out) {
  if (depth < 0 || out.length > 200) return;
  let items;
  try { items = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
  for (const it of items) {
    const p = path.join(dir, it.name);
    if (it.isDirectory()) listLogFiles(p, sinceMs, depth - 1, out);
    else if (/\.(log|txt)$/i.test(it.name)) {
      try { if (fs.statSync(p).mtimeMs >= sinceMs) out.push(p); } catch (e) { /* skip */ }
    }
  }
}

function tail(file) {
  const st = fs.statSync(file);
  const start = Math.max(0, st.size - MAX_FILE_BYTES) & ~1;
  const fd = fs.openSync(file, "r");
  try {
    const buf = Buffer.alloc(st.size - start);
    fs.readSync(fd, buf, 0, buf.length, start);
    // QuickBooks and some Windows apps write UTF-16 logs.
    if (buf.length > 3 && ((buf[0] === 0xff && buf[1] === 0xfe) || (buf[1] === 0 && buf[3] === 0))) return buf.toString("utf16le").replace(/^\ufeff/, "");
    return buf.toString("utf8");
  } finally {
    fs.closeSync(fd);
  }
}

function scanFile(file, meta, limit) {
  const entries = [];
  let text;
  try { text = tail(file); } catch (e) { return { entries, error: e.code || e.message }; }
  const lines = text.split(/\r?\n/);
  const mtime = fs.statSync(file).mtime.toISOString();
  for (let i = lines.length - 1; i >= 0 && entries.length < limit; i--) {
    const line = lines[i];
    if (!line || line.length < 6 || !LINE_HINT.test(line)) continue;
    entries.push({
      source: "file", file: file, time: mtime, app: meta.app || path.basename(file), product: meta.product || "any",
      level: "Log line", message: clip(line)
    });
  }
  return { entries };
}

function scanPaths(roots, sinceMs, notes) {
  const entries = [];
  for (const r of roots) {
    let files = [];
    try {
      const st = fs.statSync(r.dir);
      if (st.isFile()) files = [r.dir];
      else listLogFiles(r.dir, sinceMs, 5, files);
    } catch (e) {
      if (r.custom) notes.push("Could not open " + r.dir + " (" + (e.code || e.message) + ")");
      continue;
    }
    for (const f of files.slice(0, 40)) {
      const res = scanFile(f, r, 60);
      if (res.error && r.custom) notes.push("Could not read " + f + " (" + res.error + ")");
      entries.push(...res.entries);
    }
  }
  return entries;
}

// ---------- macOS ----------

function parseMacReport(file) {
  let text;
  try { text = fs.readFileSync(file, "utf8").slice(0, 400000); } catch (e) { return null; }
  let app = "", when = "", exc = "", sig = "", extra = "";
  if (/\.ips$/i.test(file)) {
    const nl = text.indexOf("\n");
    try {
      const head = JSON.parse(text.slice(0, nl));
      app = head.app_name || head.name || "";
      when = head.timestamp || "";
    } catch (e) { /* not JSON */ }
    const m = text.match(/"exception"\s*:\s*\{[^}]*?"type"\s*:\s*"([A-Z_]+)"(?:[^}]*?"signal"\s*:\s*"([A-Z]+)")?/);
    if (m) { exc = m[1]; sig = m[2] || ""; }
    const t = text.match(/"termination"\s*:\s*\{[^}]*?"indicator"\s*:\s*"([^"]+)"/);
    if (t) extra = t[1];
  } else {
    const p = text.match(/^Process:\s+(.+?)\s+\[/m);
    if (p) app = p[1];
    const d = text.match(/^Date\/Time:\s+(.+)$/m);
    if (d) when = d[1];
    const e = text.match(/^Exception Type:\s+(\S+)(?:\s+\((\S+)\))?/m);
    if (e) { exc = e[1]; sig = e[2] || ""; }
    const r = text.match(/^Termination Reason:\s+(.+)$/m);
    if (r) extra = r[1];
  }
  const kind = /\.hang$/i.test(file) ? "Hang" : /\.diag$/i.test(file) ? "Diagnostic" : "Crash";
  return {
    source: "mac", file: file, time: new Date(when || fs.statSync(file).mtime).toISOString(), app: app || path.basename(file),
    level: kind, message: clip([kind + " report for " + (app || path.basename(file)), exc, sig ? "(" + sig + ")" : "", extra].join(" "))
  };
}

function scanMac(sinceMs) {
  const dirs = [path.join(os.homedir(), "Library", "Logs", "DiagnosticReports"), "/Library/Logs/DiagnosticReports"];
  const entries = [];
  for (const d of dirs) {
    let names = [];
    try { names = fs.readdirSync(d); } catch (e) { continue; }
    for (const n of names) {
      if (!/\.(ips|crash|hang|diag)$/i.test(n)) continue;
      const f = path.join(d, n);
      try { if (fs.statSync(f).mtimeMs < sinceMs) continue; } catch (e) { continue; }
      const r = parseMacReport(f);
      if (r) entries.push(r);
      if (entries.length >= 300) return entries;
    }
  }
  return entries;
}

// ---------- Linux ----------

function journalEntries(stdout, level) {
  const out = [];
  for (const line of stdout.split("\n")) {
    if (!line.trim()) continue;
    let j;
    try { j = JSON.parse(line); } catch (e) { continue; }
    let msg = j.MESSAGE;
    if (Array.isArray(msg)) msg = Buffer.from(msg).toString("utf8");
    out.push({
      source: "linux", time: new Date(Number(j.__REALTIME_TIMESTAMP || 0) / 1000).toISOString(),
      app: j.SYSLOG_IDENTIFIER || j._COMM || "system", level: level || ("Priority " + (j.PRIORITY || "")), message: clip(msg)
    });
  }
  return out;
}

async function scanLinux(opts, notes) {
  const since = opts.days + " days ago";
  const entries = [];
  const prio = opts.warnings ? "0..4" : "0..3";
  const j = await run("journalctl", ["--no-pager", "-o", "json", "-p", prio, "--since", since, "-n", "400"]);
  if (j.err && !j.stdout) notes.push("Could not read the system journal: " + clip(j.stderr || j.err.message));
  entries.push(...journalEntries(j.stdout));
  if (opts.security) {
    const a = await run("journalctl", ["--no-pager", "-o", "json", "--since", since, "-n", "200", "-g", "authentication failure|Failed password|FAILED LOGIN|account locked"]);
    if (a.err && !a.stdout && /permission|not seeing messages/i.test(a.stderr)) notes.push({ type: "needs-admin", text: "Some sign-in records need extra rights. Add the user to the adm or systemd-journal group, or run Hexplain with sudo." });
    entries.push(...journalEntries(a.stdout, "Security"));
  }
  const c = await run("coredumpctl", ["list", "--no-pager", "--no-legend", "--since", since]);
  for (const line of c.stdout.split("\n").filter(Boolean).slice(-100)) {
    const m = line.trim().match(/^(\w{3}\s+\S+\s+\S+(?:\s+\S+)?)\s+(\d+)\s+\d+\s+\d+\s+(SIG[A-Z]+|\d+)\s+\S+\s+(\S+)/);
    entries.push({ source: "linux", time: m ? new Date(m[1]).toISOString() : new Date().toISOString(), app: m ? path.basename(m[4]) : "crash", level: "Crash", message: clip("Crash dump: " + line) });
  }
  return entries;
}

// ---------- entry point ----------

/**
 * opts: { days, warnings, security, appLogs, crashes, custom: [paths] }
 * Returns { platform, admin, entries, notes }
 */
async function scan(opts) {
  const o = Object.assign({ days: 7, warnings: false, security: true, appLogs: true, crashes: true, custom: [] }, opts || {});
  o.days = Math.min(90, Math.max(1, parseInt(o.days, 10) || 7));
  const sinceMs = Date.now() - o.days * 86400000;
  const notes = [];
  let entries = [];
  let admin = null;

  if (process.platform === "win32") {
    const w = await scanWindowsEvents(o, notes);
    entries.push(...w.entries);
    admin = w.admin;
    if (o.appLogs) entries.push(...scanPaths(windowsAppLogRoots(), sinceMs, notes));
  } else if (process.platform === "darwin") {
    if (o.crashes) entries.push(...scanMac(sinceMs));
    if (o.appLogs) entries.push(...scanPaths([{ dir: path.join(os.homedir(), "Library", "Logs"), app: "" }], sinceMs, notes).slice(0, 200));
  } else {
    entries.push(...await scanLinux(o, notes));
    if (o.crashes) entries.push(...scanPaths([{ dir: "/var/crash", app: "Crash report" }], sinceMs, notes));
  }
  if (o.custom && o.custom.length) {
    entries.push(...scanPaths(o.custom.map((p) => ({ dir: p, app: path.basename(p), custom: true })), sinceMs, notes));
  }
  entries = entries.filter((e) => e.message).sort((a, b) => String(b.time).localeCompare(String(a.time))).slice(0, 1500);
  return { platform: process.platform, admin: admin, entries: entries, notes: notes };
}

module.exports = { scan, parseMacReport, journalEntries, scanFile, windowsEventScript };
