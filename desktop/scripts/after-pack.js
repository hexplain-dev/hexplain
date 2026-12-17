/*
 * macOS: give the app an ad-hoc signature after packaging. This costs nothing and is not an Apple
 * Developer ID signature, but Apple Silicon Macs refuse to run apps with no signature at all.
 * Users still see the "unidentified developer" prompt (see GUIDE.md for how to open it).
 */
"use strict";
const { execFileSync } = require("child_process");
const path = require("path");
exports.default = async function afterPack(ctx) {
  if (ctx.electronPlatformName !== "darwin") return;
  const appPath = path.join(ctx.appOutDir, ctx.packager.appInfo.productFilename + ".app");
  execFileSync("codesign", ["--force", "--deep", "--sign", "-", appPath], { stdio: "inherit" });
};
