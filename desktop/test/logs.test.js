const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const L = require("../lib/logs.js");

test("macOS .ips crash report", () => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "hx-")), "Mail-2026-12-01-101010.ips");
  fs.writeFileSync(f, JSON.stringify({ app_name: "Mail", timestamp: "2026-12-01 10:10:10.00 -0500", bug_type: "309" }) + "\n" +
    JSON.stringify({ exception: { codes: "0x1", type: "EXC_BAD_ACCESS", signal: "SIGSEGV" }, termination: { indicator: "Segmentation fault: 11" } }));
  const r = L.parseMacReport(f);
  assert.equal(r.app, "Mail");
  assert.match(r.message, /EXC_BAD_ACCESS \(SIGSEGV\)/);
});
test("macOS legacy .crash report", () => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "hx-")), "x.crash");
  fs.writeFileSync(f, "Process:               Excel [123]\nDate/Time:             2026-12-01 10:00:00 -0500\nException Type:        EXC_CRASH (SIGABRT)\n");
  const r = L.parseMacReport(f);
  assert.equal(r.app, "Excel");
  assert.match(r.message, /SIGABRT/);
});
test("journal JSON lines", () => {
  const r = L.journalEntries(JSON.stringify({ __REALTIME_TIMESTAMP: "1765000000000000", SYSLOG_IDENTIFIER: "kernel", PRIORITY: "3", MESSAGE: "Out of memory: Killed process 42 (firefox)" }) + "\n");
  assert.equal(r[0].app, "kernel");
  assert.match(r[0].message, /Out of memory/);
});
test("log file lines with errors are picked up, UTF-16 too", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "hx-"));
  const f = path.join(dir, "QBWin.log");
  fs.writeFileSync(f, Buffer.from("\ufeffINFO all good\r\nLVL_ERROR--Error -6000, -77 opening company file\r\n", "utf16le"));
  const r = L.scanFile(f, { app: "QuickBooks", product: "qbd" }, 10);
  assert.equal(r.entries.length, 1);
  assert.match(r.entries[0].message, /-6000, -77/);
});
test("PowerShell script asks for Security IDs only when wanted", () => {
  assert.match(L.windowsEventScript(7, false, true), /@\('Application','System','Security'\)/);
  assert.match(L.windowsEventScript(7, false, false), /@\('Application','System'\)\)/);
});
test("scan runs on this platform without throwing", async () => {
  const r = await L.scan({ days: 1 });
  assert.ok(Array.isArray(r.entries));
});
test("successful NTLM checks (4776 status 0) are skipped", () => {
  assert.match(L.windowsEventScript(7, false, true), /\$e\.Id -eq 4776/);
});
