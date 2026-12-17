const test = require("node:test");
const assert = require("node:assert");
const H = require("../lib/decode.js");
const top = (q, o) => (H.decode(q, o)[0] || {});

test("QuickBooks H codes", () => assert.match(top("Error code H202").name, /blocked/));
test("QuickBooks 6000 pair", () => assert.equal(top("Error -6000, -77: We're sorry").code, "6000, -77"));
test("QuickBooks 6189 816", () => assert.match(top("Error 6189, 816").name, /transaction log/));
test("QuickBooks 6000 alone shows the family first", () => assert.match(top("-6000").name, /6000 series/));
test("1603 is Windows without context, QuickBooks with it", () => {
  assert.equal(top("Error 1603").name, "ERROR_INSTALL_FAILURE");
  assert.match(top("QuickBooks install error 1603").name, /QuickBooks install/);
});
test("QuickBooks Online bank code needs context", () => {
  assert.equal(H.decode("103").filter((r) => r.product === "QuickBooks Online banking").length, 0);
  assert.match(top("103", { product: "qbo" }).name, /sign-in rejected/);
});
test("Outlook hex replaces the generic HRESULT", () => {
  const r = H.decode("0x800CCC0F");
  assert.equal(r.length, 1);
  assert.match(r[0].name, /interrupted/);
});
test("CAA sign-in code", () => assert.match(top("Error code: CAA20003").note, /clock/));
test("browser errors", () => assert.match(top("NET::ERR_CERT_AUTHORITY_INVALID").name, /not trusted/));
test("event IDs", () => assert.match(top("Event ID 41 Kernel-Power").name, /Unexpected restart/));
test("crash signals", () => assert.match(top("Exception Type: EXC_BAD_ACCESS (SIGSEGV)").name, /invalid memory/));
test("extension engine still works", () => assert.equal(top("0x80070005").name, "ERROR_ACCESS_DENIED"));
test("nothing found", () => assert.deepEqual(H.decode("hello there"), []));

test("log entry: event plus code in message", () => {
  const d = H.decodeLogEntry({ source: "windows", provider: "Application Error", id: 1000, message: "Faulting application name: QBW.EXE, Exception code: 0xc0000005" });
  assert.match(d.event.name, /crashed/);
  assert.ok(d.codes.some((r) => r.name === "STATUS_ACCESS_VIOLATION"));
});
test("log entry: security failed sign-in decodes the sub status", () => {
  const d = H.decodeLogEntry({ source: "windows", provider: "Microsoft-Windows-Security-Auditing", id: 4625, message: "An account failed to log on. Status: 0xC000006D Sub Status: 0xC000006A" });
  assert.match(d.event.name, /Failed sign-in/);
  assert.ok(d.codes.some((r) => r.name === "STATUS_WRONG_PASSWORD"));
});
test("ticket note follows the mode", () => {
  const r = top("H202");
  assert.match(H.ticketNote(r, "tech"), /Steps: /);
  assert.match(H.ticketNote(r, "user"), /user steps/);
});
test("OS lookup candidates", () => {
  assert.deepEqual(H.osCandidates("failed with 0x80070005"), [0x80070005]);
  assert.deepEqual(H.osCandidates("1326"), [1326]);
});
test("no em dashes in any explanation", () => {
  const fs = require("fs");
  for (const f of ["data/apps.js", "lib/decode.js", "renderer/app.js", "renderer/index.html", "lib/logs.js"]) {
    assert.ok(!fs.readFileSync(require("path").join(__dirname, "..", f), "utf8").includes("\u2014"), f);
  }
});
test("log entry with only a category-level code is not counted as explained", () => {
  const d = H.decodeLogEntry({ source: "windows", provider: "Some-Unknown-Provider", id: 9999, message: "Failed with 0x80070079" });
  assert.equal(d.explained, false);
});
