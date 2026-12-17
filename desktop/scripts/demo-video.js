/*
 * Opens the BUILT app (not the source), walks through the main features and records a video.
 * Doubles as a smoke test: it fails if the app does not start or does not explain a code.
 *   node scripts/demo-video.js            (after electron-builder has run)
 * Output: release/demo/hexplain-<platform>.mp4
 * Frames are captured with screenshots and joined with ffmpeg, which works the same on every system.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { _electron } = require("playwright");
const ffmpeg = require("ffmpeg-static");

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "release", "demo");

function appPath() {
  const rel = path.join(ROOT, "release");
  if (process.platform === "win32") return path.join(rel, "win-unpacked", "Hexplain.exe");
  if (process.platform === "darwin") {
    for (const d of ["mac-arm64", "mac", "mac-universal"]) {
      const p = path.join(rel, d, "Hexplain.app", "Contents", "MacOS", "Hexplain");
      if (fs.existsSync(p)) return p;
    }
    throw new Error("No built Mac app found in release/");
  }
  return path.join(rel, "linux-unpacked", "hexplain-desktop");
}

const pause = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const size = { width: 1120, height: 800 };
  const args = process.platform === "linux" ? ["--no-sandbox"] : [];
  const app = await _electron.launch({ executablePath: appPath(), args });
  const w = await app.firstWindow();
  await w.setViewportSize(size);
  await w.waitForSelector("#product option", { state: "attached" });

  // Frame recorder: screenshots as fast as the system allows, with timestamps for exact timing.
  const frameDir = path.join(OUT, "frames-" + process.platform);
  fs.rmSync(frameDir, { recursive: true, force: true });
  fs.mkdirSync(frameDir, { recursive: true });
  const frames = [];
  let recording = true;
  const recorder = (async () => {
    while (recording) {
      const t = Date.now();
      try {
        const f = path.join(frameDir, String(frames.length).padStart(5, "0") + ".jpg");
        fs.writeFileSync(f, await w.screenshot({ type: "jpeg", quality: 80 }));
        frames.push({ f, t });
      } catch (e) { /* window busy or closing */ }
      const wait = 200 - (Date.now() - t);
      if (wait > 0) await pause(wait);
    }
  })();
  const top = () => w.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
  const down = (y) => w.evaluate((n) => window.scrollBy({ top: n, behavior: "smooth" }), y);

  async function lookUp(text, product, waitMs) {
    await top();
    await w.fill("#q", "");
    await w.type("#q", text, { delay: 35 });
    if (product) await w.selectOption("#product", product);
    await pause(600);
    await w.click("#go");
    await w.waitForSelector("#results .card", { timeout: 60000 });
    await pause(waitMs || 2500);
    await down(350);
    await pause(2000);
  }

  // 1. End user view
  await w.click('.seg[data-mode="user"]');
  await pause(1500);
  await lookUp("QuickBooks Error H202 when switching to multi-user mode", "qbd");

  // 2. Same error, IT support view
  await top();
  await pause(800);
  await w.click('.seg[data-mode="tech"]');
  await pause(2500);
  await down(400);
  await pause(2500);

  // 3. Outlook, sign-in, email bounce, browser, unknown code
  await lookUp("Sending reported error (0x800CCC0F): The connection to the server was interrupted.", "m365");
  await lookUp("AADSTS50076: Due to a configuration change made by your administrator, you must use multi-factor authentication", "m365");
  await lookUp("Remote Server returned '550 5.1.1 RESOLVER.ADR.RecipNotFound; not found'", "any");
  await lookUp("NET::ERR_CERT_DATE_INVALID", "any");
  await lookUp("The operation failed with 0x80070079", "windows", 4000);

  // 4. Scan this computer
  await top();
  await w.click('.tab[data-tab="scan"]');
  await pause(2000);
  await w.selectOption("#days", "3");
  await pause(800);
  await w.click("#scan");
  await w.waitForSelector("#scan-results .summary", { timeout: 180000 });
  await pause(2500);
  const explained = await w.$$("details.entry .badge:not(.none)");
  if (explained.length) {
    await w.check("#only-explained");
    await pause(1500);
    const first = await w.$("details.entry");
    await first.click();
    await pause(3500);
    await down(500);
    await pause(3000);
  } else {
    const first = await w.$("details.entry");
    if (first) { await first.click(); await pause(3000); }
  }

  // 5. About
  await top();
  await w.click('.tab[data-tab="about"]');
  await pause(3000);

  await pause(1000);
  recording = false;
  await recorder;
  await app.close();

  // Join the frames, each shown for as long as it was on screen.
  const list = [];
  frames.forEach((fr, i) => {
    const next = frames[i + 1] ? frames[i + 1].t : fr.t + 1000;
    list.push("file '" + fr.f.replace(/\\/g, "/").replace(/'/g, "'\\''") + "'", "duration " + ((next - fr.t) / 1000).toFixed(3));
  });
  list.push("file '" + frames[frames.length - 1].f.replace(/\\/g, "/") + "'");
  const listFile = path.join(frameDir, "frames.txt");
  fs.writeFileSync(listFile, list.join("\n"));
  const names = { win32: "windows", darwin: "mac", linux: "linux" };
  const dest = path.join(OUT, "hexplain-" + (names[process.platform] || process.platform) + ".mp4");
  execFileSync(ffmpeg, ["-y", "-f", "concat", "-safe", "0", "-i", listFile, "-vf", "fps=15,scale=1120:-2,format=yuv420p",
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "26", "-movflags", "+faststart", dest], { stdio: "inherit" });
  fs.rmSync(frameDir, { recursive: true, force: true });
  if (!frames.length) throw new Error("No frames captured");
  console.log("Video saved: " + dest + " (" + frames.length + " frames)");
}

main().catch((e) => { console.error(e); process.exit(1); });
