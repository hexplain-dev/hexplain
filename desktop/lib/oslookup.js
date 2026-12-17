/*
 * Asks Windows itself for the text of an error code (FormatMessage), so codes that are not
 * in Hexplain's database still get an explanation. Windows only, fully offline.
 * Tries the system message table, then NTSTATUS (ntdll), internet (wininet, winhttp) and network (netmsg) tables.
 */
"use strict";
const { execFile } = require("child_process");

const CS = `
using System; using System.Text; using System.Runtime.InteropServices;
public static class HxMsg {
  [DllImport("kernel32.dll", CharSet=CharSet.Unicode, SetLastError=true)]
  static extern int FormatMessageW(int flags, IntPtr src, uint id, int lang, StringBuilder buf, int size, IntPtr args);
  [DllImport("kernel32.dll", CharSet=CharSet.Unicode, SetLastError=true)]
  static extern IntPtr LoadLibraryExW(string name, IntPtr file, int flags);
  public static string Get(uint code, string module) {
    var sb = new StringBuilder(4096);
    int flags = 0x1000 | 0x200;
    IntPtr h = IntPtr.Zero;
    if (!String.IsNullOrEmpty(module)) {
      h = LoadLibraryExW(module, IntPtr.Zero, 0x2 | 0x20);
      if (h == IntPtr.Zero) return null;
      flags = 0x800 | 0x200;
    }
    int n = FormatMessageW(flags, h, code, 0, sb, sb.Capacity, IntPtr.Zero);
    return n > 0 ? sb.ToString().Trim() : null;
  }
}`;

function script(codes) {
  const list = codes.map((c) => String(c >>> 0)).join(",");
  return `$ProgressPreference='SilentlyContinue';[Console]::OutputEncoding=[Text.Encoding]::UTF8
Add-Type -TypeDefinition @'
${CS}
'@
$out=@()
foreach($c in @(${list})){
  $u=[uint32]$c
  foreach($m in @('', 'ntdll.dll', 'wininet.dll', 'winhttp.dll', 'netmsg.dll')){
    $t=[HxMsg]::Get($u,$m)
    if($t){ $out+=[pscustomobject]@{code=$c;module=$(if($m){$m}else{'system'});text=$t}; break }
  }
  if(($u -shr 16) -eq 0x8007){
    $t=[HxMsg]::Get([uint32]($u -band 0xFFFF),'')
    if($t){ $out+=[pscustomobject]@{code=$c;module='system (Win32 part)';text=$t} }
  }
}
ConvertTo-Json -InputObject @($out) -Compress`;
}

/** codes: array of unsigned 32 bit numbers. Resolves to [{code, module, text}] (empty on other platforms). */
function lookup(codes) {
  return new Promise((resolve) => {
    if (process.platform !== "win32" || !codes || !codes.length) return resolve([]);
    const safe = codes.filter((c) => Number.isInteger(c) && c >= 0 && c <= 0xFFFFFFFF).slice(0, 5);
    if (!safe.length) return resolve([]);
    const encoded = Buffer.from(script(safe), "utf16le").toString("base64");
    execFile("powershell.exe", ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-EncodedCommand", encoded],
      { timeout: 30000, windowsHide: true, maxBuffer: 4 * 1024 * 1024 }, (err, stdout) => {
        try {
          const v = JSON.parse(String(stdout || "").trim() || "[]");
          resolve((Array.isArray(v) ? v : [v]).filter((x) => x && x.text));
        } catch (e) {
          resolve([]);
        }
      });
  });
}

module.exports = { lookup, script };
