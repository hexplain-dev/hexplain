/*
 * Copies the shared decoding engine and code database from the browser extension source,
 * so the desktop app and the extension always agree.
 *   node scripts/sync-engine.js [path-to-extension-folder]
 * Default source: ../../hexplain/extension (the project files layout).
 */
"use strict";
const fs = require("fs");
const path = require("path");
const src = path.resolve(process.argv[2] || path.join(__dirname, "..", "..", "..", "hexplain", "extension"));
for (const f of ["engine.js", "data.js"]) {
  const from = path.join(src, "src", f);
  if (!fs.existsSync(from)) { console.error("Not found: " + from); process.exit(1); }
  fs.copyFileSync(from, path.join(__dirname, "..", "shared", f));
  console.log("copied " + f);
}
