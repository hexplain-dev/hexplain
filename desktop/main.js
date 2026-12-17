/*
 * Hexplain desktop: main process.
 * The window is sandboxed. It talks to this process only through the small API in preload.js.
 * Hexplain makes no network requests. Links open in the user's browser only when clicked.
 */
"use strict";
const { app, BrowserWindow, ipcMain, shell, clipboard, dialog, Menu, session } = require("electron");
const path = require("path");
const { spawn } = require("child_process");
const logs = require("./lib/logs.js");
const oslookup = require("./lib/oslookup.js");

const REQUEST_URL = "https://github.com/hexplain-dev/hexplain/issues/new?template=missing-code.yml";
let win = null;

// A copy restarted as administrator skips the lock, because the first copy is still closing.
const elevatedRestart = process.argv.includes("--hx-elevated");
if (!elevatedRestart && !app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
  });
}

function createWindow() {
  win = new BrowserWindow({
    width: 1120,
    height: 800,
    minWidth: 760,
    minHeight: 560,
    title: "Hexplain",
    icon: path.join(__dirname, "renderer", "icon.png"),
    backgroundColor: "#f8fafc",
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      spellcheck: false
    }
  });
  win.once("ready-to-show", () => win.show());
  win.loadFile(path.join(__dirname, "renderer", "index.html"));
  // Never open new windows or navigate away inside the app.
  win.webContents.setWindowOpenHandler(({ url }) => { openLink(url); return { action: "deny" }; });
  win.webContents.on("will-navigate", (e, url) => { if (!url.startsWith("file://")) { e.preventDefault(); openLink(url); } });
}

function openLink(url) {
  if (typeof url === "string" && /^https:\/\/[^\s]+$/.test(url)) shell.openExternal(url);
}

function relaunchAsAdmin() {
  if (process.platform !== "win32") return false;
  const exe = process.execPath.replace(/'/g, "''");
  const args = app.isPackaged ? " -ArgumentList '--hx-elevated'"
    : " -ArgumentList '\"" + path.resolve(__dirname).replace(/'/g, "''") + "\"','--hx-elevated'";
  const ps = "Start-Process -FilePath '" + exe + "' -Verb RunAs" + args;
  const child = spawn("powershell.exe", ["-NoProfile", "-WindowStyle", "Hidden", "-Command", ps], { detached: true, stdio: "ignore", windowsHide: true });
  child.on("exit", (code) => { if (code === 0) app.quit(); });
  child.unref();
  return true;
}

ipcMain.handle("hx:info", () => ({ platform: process.platform, version: app.getVersion(), requestUrl: REQUEST_URL }));
ipcMain.handle("hx:scan", async (_e, opts) => {
  const o = opts && typeof opts === "object" ? opts : {};
  const custom = Array.isArray(o.custom) ? o.custom.filter((p) => typeof p === "string").slice(0, 20) : [];
  return logs.scan({ days: o.days, warnings: !!o.warnings, security: o.security !== false, appLogs: o.appLogs !== false, crashes: o.crashes !== false, custom });
});
ipcMain.handle("hx:oslookup", (_e, codes) => oslookup.lookup(Array.isArray(codes) ? codes.map(Number) : []));
ipcMain.handle("hx:copy", (_e, text) => { clipboard.writeText(String(text || "").slice(0, 200000)); return true; });
ipcMain.handle("hx:paste", () => clipboard.readText().slice(0, 20000));
ipcMain.handle("hx:open", (_e, url) => { openLink(url); return true; });
ipcMain.handle("hx:pick", async () => {
  const r = await dialog.showOpenDialog(win, {
    title: "Choose log files or a folder",
    properties: ["openFile", "openDirectory", "multiSelections"].filter((p) => process.platform === "darwin" || p !== "openDirectory"),
    filters: [{ name: "Logs", extensions: ["log", "txt"] }, { name: "All files", extensions: ["*"] }]
  });
  return r.canceled ? [] : r.filePaths;
});
ipcMain.handle("hx:pickFolder", async () => {
  const r = await dialog.showOpenDialog(win, { title: "Choose a log folder", properties: ["openDirectory"] });
  return r.canceled ? [] : r.filePaths;
});
ipcMain.handle("hx:admin", () => relaunchAsAdmin());

app.whenReady().then(() => {
  // Keep the promise that Hexplain makes no network requests: no spellcheck dictionary downloads,
  // and the window may not load anything from the internet.
  session.defaultSession.setSpellCheckerEnabled(false);
  session.defaultSession.webRequest.onBeforeRequest((details, cb) => cb({ cancel: !/^(file|devtools|chrome-extension):/.test(details.url) }));
  if (process.platform !== "darwin") Menu.setApplicationMenu(null);
  createWindow();
  app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
