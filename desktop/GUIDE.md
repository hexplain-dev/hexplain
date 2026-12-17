# Hexplain desktop: guide

Hexplain desktop is the installable version of the Hexplain browser extension. It runs on Windows, macOS and Linux.

What it does:

- **Look up an error.** Paste an error message or type a code. Hexplain explains it in plain words and shows steps.
- **Two views.** "Me (end user)" shows safe steps anyone can try and when to ask for help. "IT support" shows likely causes, technical steps and when to escalate to the vendor.
- **Scan this computer.** On click only, it reads recent errors from the computer's own logs and explains the ones it recognizes:
  - Windows: Application, System and Security event logs, plus QuickBooks log files
  - macOS: crash reports, plus log files in ~/Library/Logs
  - Linux: system journal errors, sign-in failures and crash dumps
  - Any log file or folder the user adds
- **Codes not in the database.** On Windows, Hexplain asks Windows itself for its built-in text for the code. Event log entries also include the program's own message, so the user still gets useful context.
- **Offline.** Nothing is sent anywhere. Links open in the browser only when clicked.

Coverage in v1: everything in the extension (Windows, HRESULT, NTSTATUS, blue screens, Entra sign-in, email bounces, HTTP), plus QuickBooks Desktop and QuickBooks Online bank feed errors, Outlook (classic, new and web), Microsoft 365 sign-in (CAA codes), OneDrive, browser errors (ERR_..., SEC_ERROR_...), common Windows Event IDs including Security events, and macOS and Linux crash signals.

---

## Part 1: Getting the installers (one time, about 15 minutes of waiting)

The installers are built for you by GitHub Actions in the hexplain repository. It is free for public repositories. You do not need a Mac or Linux computer.

1. Open the pull request for the desktop app in github.com/hexplain-dev/hexplain and look at the **Checks** section. When the **Desktop app** checks are green, the Windows and Linux installers are built. Mac installers are built separately by the **Desktop app (Mac)** workflow (see Part 2), because GitHub's Mac machines are not always available.
2. To try them before merging: on the pull request, click **Checks**, then **Desktop app** on the left, then scroll to **Artifacts** at the bottom of the summary. Download `hexplain-Windows`, `hexplain-macOS` or `hexplain-Linux` (each is a zip file with the installers inside).
3. When you are happy, click **Merge pull request** on the pull request.

**Demo videos.** Every build also opens the finished app on Windows, macOS and Linux, clicks through the main features and records a video. This doubles as a check that the app starts on each system. The videos are under **Artifacts** as `demo-video-Windows` and `demo-video-Linux` (the Mac one comes from the separate Desktop app (Mac) workflow), and also in a private draft release called "Demo videos" on the Releases page.

## Part 2: Publishing a release that people can download

1. In the repository, click the **Actions** tab.
2. On the left, click **Desktop app**.
3. Click **Run workflow** (right side), keep the branch as `main`, tick **Create a draft release with the installers**, and click the green **Run workflow** button.
4. Wait for it to finish (about 10 minutes).
5. For the Mac files: on the left click **Desktop app (Mac)**, then **Run workflow**, then the green **Run workflow** button. It adds the two .dmg files to the same draft. If GitHub has no Mac machine free, it waits and may give up after a while. Just run it again later.
6. Click the **Code** tab, then **Releases** on the right side. You will see a draft called "Hexplain desktop 1.0.0".
7. Click the pencil (edit) icon, check the files are attached, and click **Publish release**.

The download page link to share is then: `https://github.com/hexplain-dev/hexplain/releases/latest`

For a new version later: change `"version"` in `desktop/package.json` (Claude can do this in a pull request), merge, then repeat Part 2.

## Part 3: Which file to download

| Computer | File | How to install |
| --- | --- | --- |
| Windows (home users) | `Hexplain-1.0.0-win-x64.exe` | Double click and follow the setup |
| Windows (IT, deploy with Intune, GPO or RMM) | `Hexplain-1.0.0-win-x64.msi` | Installs for all users. Silent: `msiexec /i Hexplain-1.0.0-win-x64.msi /qn` |
| Mac with Apple chip (M1 and newer) | `Hexplain-1.0.0-mac-arm64.dmg` | Open, drag Hexplain to Applications |
| Mac with Intel chip | `Hexplain-1.0.0-mac-x64.dmg` | Open, drag Hexplain to Applications |
| Linux, any | `Hexplain-1.0.0-linux-x86_64.AppImage` | Make it executable (`chmod +x`), then run it |
| Ubuntu, Debian, Mint | `Hexplain-1.0.0-linux-amd64.deb` | `sudo apt install ./Hexplain-1.0.0-linux-amd64.deb` |
| Fedora, RHEL, openSUSE | `Hexplain-1.0.0-linux-x86_64.rpm` | `sudo dnf install ./Hexplain-1.0.0-linux-x86_64.rpm` |

## Part 4: The "unknown publisher" warnings (because the installers are not code signed)

You chose to skip code signing for v1, which keeps the cost at $0. The app works the same, but Windows and macOS show a warning the first time. Put these steps on the download page so users are not scared off.

**Windows**

1. The browser may say the file "isn't commonly downloaded". Click the three dots or the arrow next to the download and choose **Keep**, then **Keep anyway**.
2. When you run it, a blue box says **Windows protected your PC**. Click **More info**, then **Run anyway**.
3. This warning fades as more people download the same file (Microsoft SmartScreen builds reputation over time), and goes away for good once the installer is signed.

**macOS** (macOS 15 Sequoia and newer)

1. Open the .dmg and drag Hexplain to Applications.
2. Open Hexplain. macOS says it cannot verify the app. Click **Done** (not Move to Trash).
3. Open **System Settings**, then **Privacy & Security**, scroll down, and click **Open Anyway** next to the Hexplain message. Enter your Mac password.
4. Open Hexplain again and click **Open**. After this, it opens normally.

On older macOS versions, right click Hexplain in Applications and choose **Open** instead.

**Linux** has no such warning.

## Part 5: Reading the Security log (Windows)

The Security log (failed sign-ins, lockouts, cleared logs) needs administrator rights. The Application and System logs do not.

- In the app: if a scan says the Security log needs administrator rights, click **Restart as administrator** and approve the Windows prompt.
- Or: right click the Hexplain shortcut and choose **Run as administrator**.
- IT can also make the shortcut always run as administrator: right click the shortcut, **Properties**, **Advanced**, tick **Run as administrator**.

On Linux, sign-in failure records need the user to be in the `adm` or `systemd-journal` group, or Hexplain run with sudo.

## Part 6: Costs to know about (nothing is bought yet)

| Item | Cost | What it fixes | Status |
| --- | --- | --- | --- |
| GitHub Actions builds | Free for public repos | Builds all installers | In use |
| GitHub Releases downloads | Free | Hosting the installers | In use |
| Microsoft Store listing (MSIX package) | Free registration for individuals and companies | Store installs are signed by Microsoft, so no SmartScreen warning | Option for later. Claude can add an MSIX build |
| Azure Artifact Signing (Windows signing) | About $10 a month, eligibility rules apply | Removes the Windows warning on the .exe and .msi | Later, if wanted |
| Traditional Windows code signing certificate | About $100 to $400 a year | Same as above | Later, if wanted |
| Apple Developer Program | $99 a year | Removes the macOS warning (signing plus notarization) | Later, if wanted |

Pricing links: [Microsoft Store registration](https://learn.microsoft.com/en-us/windows/apps/publish/get-started), [Azure Artifact Signing pricing](https://azure.microsoft.com/en-us/pricing/details/artifact-signing/), [Apple Developer Program](https://developer.apple.com/programs/).

## For developers

```
cd desktop
npm install
npm start            # run the app
npm test             # tests
npm run dist:linux   # build Linux installers locally (needs rpmbuild for .rpm)
```

Files:

- `main.js`, `preload.js`: Electron main process and the small, sandboxed bridge to the window
- `renderer/`: the window (no remote content, strict content security policy)
- `lib/decode.js`: combines the extension engine with the desktop knowledge base
- `lib/logs.js`: log scanning per operating system
- `lib/oslookup.js`: asks Windows for its built-in text for unknown codes
- `data/apps.js`: QuickBooks, Outlook, Microsoft 365, browser, Event ID and crash signal explanations (original writing)
- `shared/engine.js`, `shared/data.js`: copied from the extension. Run `npm run sync-engine -- <path to extension folder>` after the extension's data changes so both stay in step.
