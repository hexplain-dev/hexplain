/* The only bridge between the window and the computer. Keeps the window sandboxed. */
"use strict";
const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("hexplain", {
  info: () => ipcRenderer.invoke("hx:info"),
  scan: (opts) => ipcRenderer.invoke("hx:scan", opts),
  osLookup: (codes) => ipcRenderer.invoke("hx:oslookup", codes),
  copy: (text) => ipcRenderer.invoke("hx:copy", text),
  paste: () => ipcRenderer.invoke("hx:paste"),
  open: (url) => ipcRenderer.invoke("hx:open", url),
  pick: () => ipcRenderer.invoke("hx:pick"),
  pickFolder: () => ipcRenderer.invoke("hx:pickFolder"),
  relaunchAsAdmin: () => ipcRenderer.invoke("hx:admin")
});
