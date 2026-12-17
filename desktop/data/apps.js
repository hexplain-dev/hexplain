/*
 * Desktop app knowledge base: application error codes (QuickBooks), Windows Event Log IDs,
 * and crash signals from macOS and Linux crash reports.
 * All explanations and steps are original writing for Hexplain. Code numbers, event IDs and
 * tool names are public facts. We link to the vendor's own help for the full official steps.
 *
 * Each entry:
 *   name     short title
 *   summary  what it means, in plain words
 *   causes   likely causes
 *   user     steps an end user can safely try
 *   tech     steps for IT support
 *   escalate when to stop and contact the vendor or IT
 */
(function (root) {
  "use strict";

  const QB_TOOL = "Download and run QuickBooks Tool Hub (free from Intuit), then use the tool that matches the problem.";
  const QB_SUPPORT = "If these steps do not help, contact Intuit QuickBooks support. Have the product name, year, license number and the full error text ready.";
  const QB_USER_BASIC = [
    "Write down the full error text, including both numbers if there are two",
    "Close QuickBooks completely and open it again",
    "If you are on a shared office network, ask whether anyone else is having the same problem",
    "Send the ticket note from this app to your IT support or bookkeeper"
  ];

  const qbDesktop = {
    H101: {
      name: "Multi-user mode cannot reach the host",
      summary: "This computer tried to open a company file in multi-user mode but could not talk to the computer that hosts the file.",
      causes: ["Hosting is set up on the wrong computer", "Firewall blocking QuickBooks traffic between computers", "QuickBooks database service stopped on the host"],
      user: QB_USER_BASIC,
      tech: [
        "On the server that stores the company file, confirm QuickBooks Database Server Manager is installed and has scanned the folder holding the file",
        "In Services on the server, confirm the QuickBooksDBXX service (XX is the version) is running",
        "Make sure only the server has multi-user hosting turned on (File, Utilities, Host Multi-User Access). Workstations should not host",
        "Allow the ports shown in Database Server Manager for your QuickBooks year through the server firewall",
        QB_TOOL + " The network tools section includes QuickBooks File Doctor"
      ],
      escalate: QB_SUPPORT
    },
    H202: {
      name: "Multi-user connection to the server is blocked",
      summary: "QuickBooks on this computer can see the company file location but cannot open a multi-user connection to the server that hosts it.",
      causes: ["QuickBooksDBXX service stopped on the server", "Firewall or security software blocking the connection", "The workstation cannot resolve the server's name in DNS", "Database Server Manager has not scanned the folder"],
      user: QB_USER_BASIC.concat(["You can usually keep working by switching to single-user mode only if nobody else needs the file. Ask IT first"]),
      tech: [
        "From the workstation, ping the server by name. If the name fails but the IP works, fix DNS or the hosts file",
        "On the server, check that the QuickBooksDBXX service is running and set to Automatic",
        "Open Database Server Manager on the server and scan the folder that holds the .QBW file",
        "Add firewall rules on the server for the QuickBooks ports listed in Database Server Manager",
        QB_TOOL + " Run QuickBooks File Doctor from the Network Issues section"
      ],
      escalate: QB_SUPPORT
    },
    H303: null, // filled below, same family as H101
    H505: {
      name: "Hosting settings are wrong for multi-user",
      summary: "QuickBooks could not reach the hosting computer in multi-user mode, usually because hosting or the database service is not set up correctly on the server.",
      causes: ["Database Server Manager missing or not scanned on the server", "Hosting turned on at a workstation instead of the server", "Firewall blocking the QuickBooks ports", "Server name resolves to the wrong address"],
      user: QB_USER_BASIC,
      tech: [
        "Confirm the server is the only computer with Host Multi-User Access turned on",
        "On the server, rescan the company file folder in Database Server Manager",
        "Check that the QuickBooksDBXX service runs and the folder grants the QBDataServiceUserXX account full control",
        "Allow the ports from Database Server Manager through the firewall",
        QB_TOOL + " Run QuickBooks File Doctor"
      ],
      escalate: QB_SUPPORT
    },
    "6000": {
      name: "Company file could not be opened (6000 series)",
      summary: "Codes that start with -6000 mean QuickBooks could not open the company file. The second number narrows down why.",
      causes: ["File stored somewhere QuickBooks cannot use, such as a cloud sync folder or USB drive", "Folder permissions missing", "Network or hosting problem", "Damaged company file"],
      user: QB_USER_BASIC,
      tech: [
        "Note the second number in the error and look it up in Hexplain as well (for example 6000, -77)",
        "Copy the .QBW file to the local desktop and try to open it there. If that works, the problem is the original location or network",
        "Check the folder grants full control to QBDataServiceUserXX",
        QB_TOOL + " Run QuickBooks File Doctor"
      ],
      escalate: QB_SUPPORT
    },
    "6000:77": {
      name: "QuickBooks cannot use the file's location",
      summary: "QuickBooks found the company file but cannot work with it at the path it was given.",
      causes: ["File opened through a mapped drive letter that does not match the server's real folder", "File kept on external, removable or cloud synced storage", "Missing folder permissions"],
      user: QB_USER_BASIC,
      tech: [
        "Open the file through its UNC path (\\\\server\\share\\file.QBW) instead of a mapped drive and test again",
        "Move the file off cloud sync or removable storage onto a local or server disk",
        "Grant QBDataServiceUserXX full control on the folder",
        "On the server, rescan the folder in Database Server Manager"
      ],
      escalate: QB_SUPPORT
    },
    "6000:83": {
      name: "QuickBooks cannot reach files it needs",
      summary: "QuickBooks could not access the company file or one of its helper files, usually because of permissions or a damaged file.",
      causes: ["Folder permissions changed", "Damaged company or helper file (.ND, .TLG)", "File hosted on a computer that is not set up as the host"],
      user: QB_USER_BASIC,
      tech: [
        "Give QBDataServiceUserXX and the users full control on the folder",
        "Copy the file to a local folder and try to open it. If it opens, focus on the network and permissions",
        QB_TOOL + " Run QuickBooks File Doctor",
        "If the file itself is damaged, restore the most recent good backup"
      ],
      escalate: QB_SUPPORT
    },
    "6073:816": {
      name: "File already open somewhere else",
      summary: "The company file is open in single-user mode on another computer, or QuickBooks only has read access to it.",
      causes: ["Another user has the file open in single-user mode", "File or folder is read only", "File stored on a server QuickBooks cannot host from"],
      user: ["Ask coworkers whether anyone has QuickBooks open and have them close it", "Try again after they close it", "If nobody has it open, send the ticket note to IT"],
      tech: [
        "Check which computers have the file open (Computer Management, Shared Folders, Open Files on the server)",
        "Make sure the file and folder are not marked read only",
        "Restart the QuickBooksDBXX service on the server to release a stuck session"
      ],
      escalate: QB_SUPPORT
    },
    "6123:0": {
      name: "Connection to the company file was lost",
      summary: "QuickBooks lost its connection to the company file while opening, restoring or upgrading it.",
      causes: ["Network drop between the workstation and server", "Security software scanning the file while it opens", "Company file name too long or containing special characters", "Damaged company file"],
      user: QB_USER_BASIC,
      tech: [
        "Shorten the company file name and remove spaces and special characters, then try again",
        "Test opening a copy of the file from the local desktop",
        "Exclude the company file folder from antivirus scanning",
        QB_TOOL + " Run QuickBooks File Doctor",
        "If the file came from a backup restore, try restoring to a local folder first"
      ],
      escalate: QB_SUPPORT
    },
    "6129:0": {
      name: "Database connection check failed",
      summary: "QuickBooks could not confirm its connection to the company file database, often when creating or opening a file.",
      causes: ["Damaged network data file (.ND)", "Folder permissions", "Database Server Manager not scanned"],
      user: QB_USER_BASIC,
      tech: [
        "Rename the .ND file next to the company file (QuickBooks recreates it), then rescan the folder in Database Server Manager",
        "Check folder permissions for QBDataServiceUserXX",
        "Temporarily pause security software and retry"
      ],
      escalate: QB_SUPPORT
    },
    "6150:1006": {
      name: "Company file damaged or not a QuickBooks file",
      summary: "QuickBooks cannot open or create the file because it looks damaged, has the wrong extension, or was changed by other software.",
      causes: ["Damaged company file", "File renamed with a different extension", "Malware or ransomware changed the file"],
      user: ["Stop and do not try to repair the file yourself", "Contact IT support with the ticket note"],
      tech: [
        "Scan the computer and the file location for malware",
        "Confirm the file really ends in .QBW and has a sensible size",
        "Restore the most recent good backup to a new folder",
        "Try QuickBooks Auto Data Recovery copies if they exist in the QuickBooksAutoDataRecovery folder"
      ],
      escalate: "If no good backup exists, Intuit offers a data recovery service. Contact Intuit support."
    },
    "6177:0": {
      name: "QuickBooks cannot use the path to the file",
      summary: "QuickBooks cannot open the company file from its current path, often on a server or after the file was moved.",
      causes: ["File moved or the path changed", "Permissions on the server folder", "Path too long"],
      user: QB_USER_BASIC,
      tech: [
        "Copy the file to the local desktop and open it to confirm the file is fine",
        "Move it back to the server folder, rescan in Database Server Manager, and open through the UNC path",
        "Shorten deep folder paths"
      ],
      escalate: QB_SUPPORT
    },
    "6189:816": {
      name: "Company file and transaction log do not match",
      summary: "QuickBooks found that the company file and its transaction log do not line up, or another session still holds the file.",
      causes: ["File not closed cleanly, for example after a crash or power loss", "Another user still connected", "Mismatch after restoring or copying files"],
      user: ["Ask all users to close QuickBooks", "Restart your computer and try again", "If it repeats, send the ticket note to IT"],
      tech: [
        "Have every user close QuickBooks, then restart the QuickBooksDBXX service on the server",
        QB_TOOL + " Run QuickBooks File Doctor",
        "If it persists, restore the most recent backup or contact Intuit"
      ],
      escalate: QB_SUPPORT
    },
    "3371": {
      name: "License data could not be loaded",
      summary: "QuickBooks could not read the local file that holds its license and registration details, so it will not start normally.",
      causes: ["Damaged or missing license data file", "Windows components QuickBooks needs are missing or out of date", "Security software blocking the file"],
      user: ["Do not reinstall yet. Find your license and product number first (on the purchase email or box)", "Send the ticket note to IT"],
      tech: [
        "Collect the license and product numbers before changing anything",
        QB_TOOL + " Use the installation tools section",
        "Install pending Windows updates and restart",
        "If needed, rename the license data file so QuickBooks recreates it, then register again"
      ],
      escalate: QB_SUPPORT
    },
    "15106": {
      name: "Update program could not start",
      summary: "The QuickBooks update or payroll update could not run, usually because of permissions or security software.",
      causes: ["QuickBooks not run as administrator", "Security software blocking the updater", "Damaged update download"],
      user: ["Close QuickBooks, right click its icon and choose Run as administrator, then try the update again", "If you are not allowed to do that, send the ticket note to IT"],
      tech: ["Run the update from an administrator account", "Add exclusions for the QuickBooks program and update folders in security software", "Delete the downloaded update files and download again"],
      escalate: QB_SUPPORT
    },
    "15215": {
      name: "Update could not verify the server",
      summary: "QuickBooks could not complete a secure check with Intuit's update server.",
      causes: ["Another program using the connection at the same time", "Wrong system date or time", "Firewall, proxy or SSL inspection interfering"],
      user: ["Check the computer's date and time are correct", "Close other programs and run the update again as administrator"],
      tech: ["Confirm date, time and time zone", "Check proxy or SSL inspection rules for Intuit update domains", "Retry as administrator after a restart"],
      escalate: QB_SUPPORT
    },
    "15222": {
      name: "Update blocked by certificate or security settings",
      summary: "The update download was stopped, usually because the digital signature could not be trusted or security software blocked it.",
      causes: ["Security software blocking the download", "Certificate checks failing", "Internet options in Windows misconfigured"],
      user: ["Run the update again as administrator", "If it repeats, send the ticket note to IT"],
      tech: ["Add security software exclusions for QuickBooks update folders", "Check Windows Internet Options security and TLS settings", "Confirm the computer trusts current root certificates (Windows Update)"],
      escalate: QB_SUPPORT
    },
    "15241": {
      name: "Payroll update needs the File Copy Service",
      summary: "The payroll update failed because the QuickBooks file copy service on this computer is turned off.",
      causes: ["Intuit QuickBooks FCS service disabled"],
      user: ["Send the ticket note to IT. This needs a Windows service setting changed"],
      tech: ["Open Services, find Intuit QuickBooks FCS, set Startup type to Manual and start it", "Run the payroll update again"],
      escalate: QB_SUPPORT
    },
    "15270": {
      name: "Update did not finish downloading",
      summary: "QuickBooks is missing part of an update, so the payroll update cannot finish.",
      causes: ["Update interrupted", "Security software removed part of the download"],
      user: ["Close QuickBooks, open it again as administrator, and run Update QuickBooks Desktop"],
      tech: ["Run a full Update QuickBooks Desktop with the reset option", "Restart and run the payroll update"],
      escalate: QB_SUPPORT
    },
    "12000": {
      name: "Update could not reach Intuit (12000 series)",
      summary: "Codes such as 12007, 12029 and 12157 mean QuickBooks could not connect to Intuit's servers to download an update.",
      causes: ["No internet or a slow connection that times out", "Proxy or firewall blocking QuickBooks", "Outdated TLS or Internet Options settings"],
      user: ["Check that websites load in your browser", "Try again later", "Send the ticket note to IT if it keeps failing"],
      tech: ["Allow QuickBooks programs through the firewall and proxy", "Check Internet Options, Advanced, that current TLS versions are enabled", "Retry from a different network to rule out the office firewall"],
      escalate: QB_SUPPORT
    },
    "1328": {
      name: "Install or update could not change a file",
      summary: "The QuickBooks installer or update failed while replacing one of its own files.",
      causes: ["Damaged install", "File locked by another process", "Leftover files from an earlier update"],
      user: ["Restart the computer and try again", "Send the ticket note to IT if it repeats"],
      tech: ["Repair QuickBooks from Programs and Features", QB_TOOL + " Use Quick Fix my Program", "Clean install if repair fails"],
      escalate: QB_SUPPORT
    },
    "INSTALL": {
      name: "QuickBooks install failed (Windows Installer)",
      summary: "Windows Installer stopped the QuickBooks setup. This usually means a Windows component QuickBooks depends on is broken or missing.",
      causes: ["Damaged .NET Framework, MSXML or Visual C++ runtimes", "Pending Windows updates or restart", "Security software blocking setup"],
      user: ["Restart and try the install again", "Send the ticket note to IT"],
      tech: [QB_TOOL + " Run the QuickBooks Install Diagnostic Tool", "Install pending Windows updates and restart", "Repair or reinstall .NET Framework and Visual C++ runtimes", "Collect the MSI log if it still fails"],
      escalate: QB_SUPPORT
    },
    "80029C4A": {
      name: "QuickBooks could not load a program library",
      summary: "QuickBooks could not load one of its own program files, so it cannot start or finish a task.",
      causes: ["Security software quarantined a QuickBooks file", "Damaged installation"],
      user: ["Restart the computer", "Send the ticket note to IT"],
      tech: ["Check the security software quarantine for QuickBooks files and restore them", "Add exclusions for the QuickBooks folders", QB_TOOL + " Run Quick Fix my Program, then repair the install"],
      escalate: QB_SUPPORT
    },
    "PS038": {
      name: "Paychecks stuck and not sent",
      summary: "Paychecks or payroll data are waiting to be sent to Intuit and the send keeps failing.",
      causes: ["Payroll tax table not current", "Data issue with the stuck paychecks", "Subscription or connection problem"],
      user: ["Do not recreate or void paychecks yourself", "Send the ticket note to whoever runs payroll"],
      tech: ["Update QuickBooks and the payroll tax table", "Run Verify Data and Rebuild Data on a backup copy first", "Send payroll data again"],
      escalate: "Payroll problems can affect taxes. If a send still fails, contact Intuit payroll support."
    },
    OL: {
      name: "Bank feed connection error (OL)",
      summary: "QuickBooks Desktop could not download transactions from the bank. OL codes usually mean the bank connection needs attention.",
      causes: ["Bank sign-in changed or needs an extra security step", "Bank site down or changed its connection", "Outdated QuickBooks version"],
      user: ["Sign in to the bank's own website to check it works and has no messages waiting", "Try the download again later"],
      tech: ["Update QuickBooks to the latest release", "Check Internet Options and TLS settings", "Deactivate and reconnect the bank feed if errors continue, noting the last downloaded date first"],
      escalate: "If the bank site works but the download fails for several days, contact the bank or Intuit support."
    },
    UNRECOVERABLE: {
      name: "QuickBooks unrecoverable error",
      summary: "QuickBooks hit an internal problem it could not recover from and had to stop the task.",
      causes: ["Damaged company file data", "Damaged installation", "Windows components out of date"],
      user: ["Write down what you clicked just before it happened", "Restart QuickBooks", "Send the ticket note to IT with the numbers shown"],
      tech: ["Install the latest QuickBooks release", "Open a sample company file to see if the problem follows the file or the program", "Run Verify Data, then Rebuild Data on a backup", QB_TOOL + " Run Quick Fix my Program"],
      escalate: QB_SUPPORT
    }
  };
  qbDesktop.H303 = Object.assign({}, qbDesktop.H101, { name: "Multi-user hosting problem" });
  qbDesktop.OLSU = Object.assign({}, qbDesktop.OL, { name: "Bank feed setup error (OLSU)", summary: "QuickBooks Desktop could not finish setting up a bank feed connection." });

  const qbOnline = {
    "102": {
      name: "Bank site not responding",
      summary: "QuickBooks Online could not reach the bank's site. This is usually on the bank's side and temporary.",
      causes: ["Bank maintenance or outage"],
      user: ["Wait a day and update the bank feed again", "Check the bank's own website for notices"],
      tech: ["If it lasts more than 2 to 3 days, check the bank's connection status in QuickBooks Online banking"],
      escalate: "If it lasts more than a few days, contact Intuit support."
    },
    "103": {
      name: "Bank sign-in rejected",
      summary: "The bank did not accept the sign-in details QuickBooks Online has saved.",
      causes: ["Password changed at the bank", "Bank account locked"],
      user: ["Sign in to the bank's website directly", "In QuickBooks Online banking, update the saved sign-in for that bank"],
      tech: ["Confirm the account is not locked at the bank", "Update the bank connection in QuickBooks Online"],
      escalate: "If the bank sign-in works on the bank's site but not in QuickBooks, contact Intuit support."
    },
    "185": {
      name: "Bank needs an extra security step",
      summary: "The bank wants a security answer or code before it will share transactions.",
      causes: ["Multi factor sign-in required by the bank"],
      user: ["Update the bank connection in QuickBooks Online and complete the security step it shows"],
      tech: ["Make sure the person updating has access to the bank's security code method"],
      escalate: "If the prompt never appears, contact Intuit support."
    },
    "9999": {
      name: "General bank connection error",
      summary: "QuickBooks Online hit an unspecified problem talking to the bank.",
      causes: ["Temporary connection problem", "Browser cache or extensions"],
      user: ["Sign out and back in, then update the bank feed again", "Try a private browser window"],
      tech: ["Clear the browser cache or test another browser", "Wait 24 hours before disconnecting the account"],
      escalate: "If it lasts more than a day, contact Intuit support."
    }
  };

  // Windows Event Log: key is "Provider:ID". Provider names are the event source as Event Viewer shows it.
  const ev = (name, summary, causes, user, tech, escalate) => ({ name, summary, causes, user, tech, escalate: escalate || "" });
  const winEvents = {
    "Microsoft-Windows-Kernel-Power:41": ev("Unexpected restart or power loss", "Windows restarted without shutting down cleanly first.", ["Power loss or holding the power button", "Blue screen", "Overheating or failing power supply"], ["Note whether the computer froze, went black or showed a blue screen", "Make sure vents are clear and the charger is plugged in"], ["Look for a BugCheck 1001 event at the same time for a stop code", "Check temperatures and power supply", "Update BIOS, chipset and graphics drivers"]),
    "EventLog:6008": ev("Previous shutdown was unexpected", "Windows noticed that the last shutdown did not finish normally.", ["Crash, freeze or power loss"], ["Tell IT what happened just before the computer turned off"], ["Match the time with Kernel-Power 41 and BugCheck 1001 events"]),
    "Microsoft-Windows-WER-SystemErrorReporting:1001": ev("Blue screen recorded", "Windows recorded a blue screen crash. The event text includes the stop code.", ["Driver or hardware problem"], ["Note anything new installed recently", "Send the ticket note to IT"], ["Decode the stop code shown in the event (Hexplain highlights it)", "Check C:\\Windows\\Minidump with WinDbg"]),
    "BugCheck:1001": null,
    "Application Error:1000": ev("Application crashed", "A program closed unexpectedly. The event names the program, the module that failed and an exception code.", ["Bug in the app or an add-in", "Damaged install", "Security software injecting into the app"], ["Restart the app", "Install updates for the app", "If it keeps crashing, send the ticket note to IT"], ["Decode the exception code (for example 0xc0000005) shown in the event", "If the faulting module is a third party DLL, update or remove that add-in", "Repair or reinstall the app"]),
    "Application Hang:1002": ev("Application stopped responding", "A program froze and was closed.", ["Waiting on a slow network share or disk", "Add-in or plugin problem", "Low memory"], ["Give the app a minute before closing it next time", "Restart the computer if things feel slow"], ["Check disk and network latency at that time", "Test the app with add-ins disabled"]),
    ".NET Runtime:1026": ev(".NET program crashed", "A program built on .NET stopped because of an unhandled error. The event shows the exception type and call stack.", ["Bug in the app", "Missing or damaged .NET components", "Bad configuration file"], ["Restart the app and send the ticket note to IT if it repeats"], ["Read the exception type and the first app frame in the stack", "Repair the .NET Framework or runtime version the app needs"]),
    "Service Control Manager:7000": ev("Service failed to start", "A Windows service could not start.", ["Service account password changed", "Missing program files", "Dependency not running"], ["Restart the computer", "Send the ticket note to IT"], ["Check the service's Log On account and password", "Start dependencies first", "Reinstall the program that owns the service"]),
    "Service Control Manager:7001": ev("Service dependency failed", "A service could not start because a service it needs did not start.", ["The dependency service failed or is disabled"], ["Restart the computer"], ["Find and fix the dependency service named in the event first"]),
    "Service Control Manager:7009": ev("Service start timed out", "A service took too long to start.", ["Slow disk or heavy startup load", "Service waiting on network"], ["Restart the computer"], ["Set the service to Automatic (Delayed Start) if it is not critical", "Check disk health"]),
    "Service Control Manager:7023": ev("Service stopped with an error", "A service ended and reported an error code.", ["Depends on the service"], ["Restart the computer"], ["Decode the error code in the event text", "Check the service's own logs"]),
    "Service Control Manager:7031": ev("Service crashed and was restarted", "A service stopped unexpectedly. Windows may have restarted it automatically.", ["Bug or damaged files in the program that owns the service"], ["If something stopped working, restart the computer"], ["Look for an Application Error 1000 at the same time", "Update or repair the owning program"]),
    "Service Control Manager:7034": ev("Service crashed", "A service stopped unexpectedly and was not restarted.", ["Bug or damaged files in the program that owns the service"], ["Restart the computer"], ["Set recovery actions on the service", "Update or repair the owning program"]),
    "disk:7": ev("Bad block on disk", "The disk reported a damaged area.", ["Failing drive", "Bad cable on desktop PCs"], ["Back up your files now", "Send the ticket note to IT soon"], ["Check SMART status", "Plan a drive replacement", "Run chkdsk /r during a maintenance window"], "Treat repeated bad block events as a failing disk."),
    "disk:11": ev("Disk controller error", "Windows had trouble talking to a disk.", ["Loose or bad cable", "Failing drive or USB enclosure", "Controller driver issue"], ["Back up your files"], ["Reseat or replace cables", "Update storage controller drivers", "Check SMART status"]),
    "disk:51": ev("Error during paging", "Windows hit an error writing memory to disk.", ["Failing disk", "Loose connection to external disk"], ["Back up your files"], ["Check SMART status and cables", "Check which disk is named in the event"]),
    "disk:153": ev("Disk operation retried", "Windows had to retry reads or writes to a disk.", ["Slow or failing disk", "Storage driver or firmware issue"], ["Tell IT if the computer feels slow or freezes"], ["Update storage firmware and drivers", "Check SMART status"]),
    "Ntfs:55": ev("File system damage found", "Windows found damage in the file system structure on a drive.", ["Unexpected shutdowns", "Failing disk"], ["Back up your files", "Send the ticket note to IT"], ["Run chkdsk /f on the volume", "Check the disk's health"]),
    "Ntfs:98": ev("Volume needs a check", "A drive was marked as needing a file system check.", ["Unclean shutdown or disk errors"], ["Restart so Windows can check the drive"], ["Run chkdsk on the volume named in the event"]),
    "Display:4101": ev("Graphics driver stopped and recovered", "The graphics driver froze and Windows restarted it. The screen may have flickered or gone black briefly.", ["Graphics driver bug", "Overheating", "Unstable overclock"], ["Install updates", "Restart the computer"], ["Clean install the latest graphics driver from the vendor", "Check temperatures"]),
    "Microsoft-Windows-WHEA-Logger:17": ev("Corrected hardware error (PCIe)", "Hardware reported an error that it fixed by itself.", ["PCIe power saving with some devices", "Marginal hardware"], ["No action needed unless the computer is unstable"], ["Update BIOS and chipset drivers", "If frequent, test PCIe devices"]),
    "Microsoft-Windows-WHEA-Logger:18": ev("Fatal hardware error", "The processor or other hardware reported a fatal error.", ["CPU, memory or motherboard fault", "Overheating or unstable overclock"], ["Back up your files", "Send the ticket note to IT"], ["Remove overclocks", "Update BIOS", "Run hardware diagnostics"], "Repeated fatal hardware errors usually need a hardware repair."),
    "Microsoft-Windows-WHEA-Logger:19": ev("Corrected hardware error (CPU)", "The processor corrected an internal error.", ["Marginal CPU or memory", "Overclock"], ["No action unless it repeats a lot"], ["Update BIOS", "Run memory and CPU diagnostics if frequent"]),
    "Microsoft-Windows-DNS-Client:1014": ev("DNS lookup timed out", "No DNS server answered for a name in time.", ["Network drop", "DNS server down or unreachable", "VPN changes"], ["Check your network connection"], ["Check the DNS servers set on the adapter", "Test with nslookup against each DNS server"]),
    "DistributedCOM:10016": ev("DCOM permission warning", "A system component asked for DCOM permissions it does not have. On most PCs this is normal noise and can be ignored.", ["Default Windows permissions"], ["No action needed"], ["Ignore unless a specific app is failing at the same time"]),
    "NETLOGON:5719": ev("Could not reach a domain controller", "The computer could not set up a secure session with a domain controller.", ["Network not ready at startup", "Domain controller unreachable", "DNS pointing to the wrong servers"], ["If sign-in or network drives fail, restart the computer"], ["Confirm DNS points to domain DNS servers", "Test with nltest /sc_query:<domain>"]),
    "Microsoft-Windows-GroupPolicy:1129": ev("Group Policy could not reach the domain", "Group Policy processing failed because there was no network connection to a domain controller.", ["Network not ready", "VPN not connected", "DNS issue"], ["Connect to the office network or VPN and restart"], ["Run gpupdate /force once connected", "Check DNS and domain controller reachability"]),
    "Microsoft-Windows-User Profile Service:1511": ev("Signed in with a temporary profile", "Windows could not load the user's normal profile and used a temporary one. Files saved there can be lost.", ["Damaged profile", "Profile registry entry problem"], ["Do not save work to the desktop until IT fixes this", "Send the ticket note to IT"], ["Check the ProfileList registry key for a .bak entry", "Repair or recreate the profile after backing up data"]),
    "MsiInstaller:11708": ev("Install failed", "A Windows Installer setup did not complete.", ["Missing prerequisite", "Permissions", "Files in use"], ["Restart and try again"], ["Rerun with verbose logging (msiexec /l*v)", "Check the product named in the event"]),
    "Microsoft-Windows-WindowsUpdateClient:20": ev("Windows update failed to install", "An update did not install. The event includes an error code.", ["Not enough disk space", "Damaged update components"], ["Restart and let Windows try again", "Free some disk space"], ["Decode the 0x code in the event", "Run DISM /Online /Cleanup-Image /RestoreHealth and sfc /scannow"]),
    "Schannel:36871": ev("Secure connection setup failed", "Windows could not set up a TLS connection.", ["Old TLS versions disabled on one side", "Certificate private key access"], ["No action unless an app is failing"], ["Check which app made the connection", "Align TLS versions and cipher settings"]),
    "Schannel:36874": ev("No common TLS version", "A connection was refused because the client and server share no TLS version.", ["Old client or server"], ["No action unless an app is failing"], ["Update the older side or enable the needed TLS version"]),
    "Schannel:36887": ev("Remote side ended TLS with an alert", "The other end refused the secure connection.", ["Certificate not trusted", "TLS settings mismatch"], ["No action unless an app is failing"], ["The alert number in the event narrows down the reason"]),
    "Microsoft-Windows-Time-Service:129": ev("Time sync source unreachable", "Windows could not reach its time server.", ["Network or firewall blocking NTP"], ["Check the clock is correct"], ["Check UDP 123 to the time source", "w32tm /resync"]),
    "volsnap:25": ev("Shadow copies deleted", "Older restore points or shadow copies were removed.", ["Not enough space for shadow copies"], ["No action needed"], ["Increase shadow storage if backups rely on them"]),
    // Security log (needs Hexplain to run as administrator)
    "Microsoft-Windows-Security-Auditing:4625": ev("Failed sign-in", "Someone tried to sign in to this computer and failed. The Status and Sub Status codes in the event say why (Hexplain decodes them).", ["Wrong or old password", "Saved credentials in an app, mapped drive or service", "Password guessing attack"], ["If you just mistyped your password, no action needed", "If you did not try to sign in, tell IT support"], ["Check the account name, logon type and source address in the event", "Decode the Sub Status code (for example 0xC000006A wrong password)", "Many failures from one address can mean an attack. Block or investigate it"]),
    "Microsoft-Windows-Security-Auditing:4740": ev("Account locked out", "An account was locked after too many failed sign-ins.", ["Old password saved on a phone, mapped drive or service", "Password guessing"], ["Contact IT support to unlock the account", "Update the password on your phone and other devices after a password change"], ["The event names the caller computer. Look there for old saved credentials", "Use the account lockout tools to find the source"]),
    "Microsoft-Windows-Security-Auditing:4771": ev("Kerberos pre-authentication failed", "A domain sign-in failed before a Kerberos ticket was issued. Seen on domain controllers.", ["Wrong password", "Clock difference between computer and domain controller"], ["Contact IT support"], ["Check the failure code in the event (0x18 is a bad password, 0x25 is clock skew)", "Check time sync"]),
    "Microsoft-Windows-Security-Auditing:4776": ev("Credential check (NTLM)", "The computer checked a user's password with NTLM. A non zero error code means it failed.", ["Wrong password", "Disabled or expired account"], ["Contact IT support if you cannot sign in"], ["Decode the error code in the event (for example 0xC000006A)"]),
    "Microsoft-Windows-Security-Auditing:4719": ev("Audit policy changed", "The security auditing settings on this computer were changed.", ["Group Policy update", "Someone changed auditing by hand"], ["Tell IT support if you did not expect this"], ["Confirm the change came from approved policy"], "Unexpected audit changes can be a sign of tampering."),
    "Microsoft-Windows-Eventlog:1102": ev("Security log was cleared", "Someone cleared the Security event log.", ["Admin maintenance", "Someone hiding activity"], ["Tell IT support if you did not do this"], ["Find who cleared it (account in the event) and confirm it was approved"], "Treat an unexpected cleared Security log as a security incident.")
  };
  winEvents["BugCheck:1001"] = winEvents["Microsoft-Windows-WER-SystemErrorReporting:1001"];

  // Crash signals and exception types seen in macOS and Linux crash reports.
  const crash = {
    SIGSEGV: ev("Crash: invalid memory access", "The program tried to use memory it does not own.", ["Bug in the app or a plugin", "Damaged install"], ["Restart the app and install updates"], ["Reinstall the app", "Look at the crashed thread in the report"]),
    EXC_BAD_ACCESS: null,
    SIGABRT: ev("Crash: program stopped itself", "The program found a problem it could not continue from and shut itself down.", ["Failed internal check", "Missing file or resource"], ["Restart the app and install updates"], ["Read the last lines of the crashed thread and any 'abort' message in the report"]),
    EXC_CRASH: null,
    SIGILL: ev("Crash: invalid instruction", "The program ran an instruction the processor does not accept.", ["App built for a different processor", "Damaged program file"], ["Reinstall the app"], ["Check the app supports this processor (Apple Silicon or Intel)"]),
    EXC_BAD_INSTRUCTION: null,
    SIGBUS: ev("Crash: bus error", "The program accessed memory in a way the hardware does not allow, often a file that changed while in use.", ["File on a network or removable drive went away", "Bug in the app"], ["Restart the app"], ["Check if the app was reading from a disconnected drive"]),
    SIGKILL: ev("Program was killed", "The system ended the program, often because it ran out of memory or stopped responding.", ["Out of memory", "Watchdog timeout", "Code signing problem on macOS"], ["Close other programs and try again"], ["Check memory pressure at the time", "On macOS, look for 'Code Signature Invalid' in the report"]),
    SIGTRAP: ev("Crash: internal check failed", "The program stopped at a built in safety check.", ["Bug in the app"], ["Install app updates"], ["Report the crash to the app's vendor with the report"]),
    EXC_BREAKPOINT: null,
    EXC_RESOURCE: ev("Program used too many resources", "The system flagged the program for using too much CPU, memory or disk.", ["Heavy task or a runaway loop"], ["Restart the app"], ["Check the resource named in the report"]),
    EXC_GUARD: ev("Program misused a protected resource", "The program broke a rule about a protected file or port.", ["Bug in the app"], ["Install app updates"], ["Send the report to the vendor"]),
    OOM: ev("Out of memory, program killed", "Linux ran out of memory and stopped a process to protect the system.", ["Too many programs open", "Memory leak"], ["Close programs you are not using"], ["Check which process grew with journalctl and top", "Add swap or memory, or limit the process"])
  };
  crash.EXC_BAD_ACCESS = crash.SIGSEGV;
  crash.EXC_CRASH = crash.SIGABRT;
  crash.EXC_BAD_INSTRUCTION = crash.SIGILL;
  crash.EXC_BREAKPOINT = crash.SIGTRAP;


  // Outlook (classic, new and web), Microsoft 365 apps and OneDrive. Keys are hex codes or short ids.
  const OL_USER = [
    "Close Outlook completely (check the system tray too) and open it again",
    "Check that other websites load, so you know the internet is working",
    "Try Outlook on the web in a browser. If mail works there, the problem is on this computer",
    "Send the ticket note to IT support"
  ];
  const M365_ESC = "If the steps do not help, IT support can open a case with Microsoft 365 support from the admin center.";
  const outlook = {
    "0x800CCC0F": ev("Connection to the mail server was interrupted", "Outlook lost its connection to the mail server during send and receive.", ["Unstable network", "Antivirus scanning email traffic", "A very large message stuck in the Outbox"], OL_USER.concat(["Check the Outbox for a large stuck message and delete or resend it smaller"]), ["Disable email scanning in security software as a test", "Confirm server names, ports and encryption settings", "Test the ports with Test-NetConnection"], M365_ESC),
    "0x800CCC90": ev("Incoming mail server rejected the request", "The POP incoming mail server refused the request, usually during sign-in.", ["Wrong password", "Several devices checking the same POP mailbox at once", "Server needs a secure connection"], OL_USER, ["Check the account password and the incoming server security setting (SSL/TLS)", "Increase the check interval on other devices", "Move the account to IMAP or Exchange if possible"], M365_ESC),
    "0x800CCC92": ev("Mail server rejected the sign-in", "The incoming mail server did not accept the user name or password.", ["Password changed", "App password needed because MFA is on", "Account locked at the provider"], ["Sign in to webmail with the same password to confirm it works", "Update the password in Outlook account settings"], ["If MFA is on and the account uses POP or IMAP, use an app password or move to modern authentication"], M365_ESC),
    "0x80040600": ev("Outlook data file problem", "Outlook hit an unknown error that usually points to a damaged data file (.pst or .ost).", ["Damaged PST or OST", "Outlook closed during a write"], ["Close Outlook and let IT check your mail data file"], ["Run the Inbox Repair Tool (SCANPST.EXE) on the PST", "For an OST, rename it and let Outlook rebuild it from the server"], M365_ESC),
    "0x8004060C": ev("Outlook data file is full", "The Outlook data file reached its size limit, so new mail cannot be stored.", ["Very large PST or OST", "Old ANSI format PST with a 2 GB limit"], ["Delete or archive old mail and empty Deleted Items", "Send the ticket note to IT"], ["Compact the data file in Account Settings, Data Files", "Archive older items to a new PST", "Convert old ANSI PST files to the Unicode format"]),
    "0x80070021": ev("Outlook data file is locked", "Another process has part of the Outlook data file locked.", ["Backup or sync software touching the PST", "Outlook still running in the background", "PST stored on a network share or OneDrive"], ["Close Outlook, wait a minute and open it again", "Restart the computer"], ["Move PST files off network shares and OneDrive synced folders", "Exclude Outlook data files from backup during work hours"]),
    "0x800CCC13": ev("Outlook cannot connect to the network", "Outlook cannot reach the network, often after a Windows upgrade damaged system files.", ["Damaged Windows system files", "Network adapter changes"], OL_USER, ["Run sfc /scannow from an elevated prompt", "Run DISM /Online /Cleanup-Image /RestoreHealth if sfc finds problems"]),
    "0x80042108": ev("Cannot reach the incoming mail server", "Outlook could not connect to the incoming (POP) mail server.", ["Network down", "Firewall or antivirus blocking Outlook", "Wrong server name"], OL_USER, ["Check the incoming server name and port", "Allow Outlook through the firewall", "Test the port from the computer"]),
    "0x800CCC1A": ev("Encryption setting does not match the port", "Outlook and the mail server do not agree on how to secure the connection.", ["SSL/TLS turned on for a port that does not use it, or the reverse"], ["Send the ticket note to IT"], ["Match the encryption setting to the port the provider documents (for example 993 for IMAP over SSL, 587 with STARTTLS for SMTP)"]),
    "0x8004011D": ev("Exchange server unavailable", "Outlook could not reach the Exchange or Microsoft 365 mailbox server.", ["Network or VPN issue", "Service outage", "Profile problem"], OL_USER, ["Check the Microsoft 365 service health page", "Confirm Cached Exchange Mode is on", "Create a new Outlook profile if only one computer is affected"], M365_ESC),
    "0x80040115": ev("Connection to Exchange is unavailable", "Outlook lost its connection to the mailbox server.", ["Network drop or VPN", "Proxy blocking Microsoft 365 endpoints"], OL_USER, ["Test Outlook connectivity (hold Ctrl, right click the Outlook tray icon, Connection Status)", "Check proxy and firewall rules for Microsoft 365 endpoints"], M365_ESC),
    "0x8004210A": ev("Mail server did not answer in time", "Outlook waited too long for the mail server and gave up.", ["Slow or unstable network", "Server busy", "Security software slowing mail traffic"], OL_USER, ["Raise the server timeout in the account's advanced settings", "Test with email scanning turned off"]),
    "0x800CCC67": ev("Outgoing mail server error", "The outgoing (SMTP) server reported an unexpected problem.", ["Port 25 blocked by the internet provider", "Authentication not turned on for outgoing mail"], ["Send the ticket note to IT"], ["Use port 587 with STARTTLS", "Turn on My outgoing server requires authentication"]),
    "0x80072EE2": ev("Connection timed out", "A Microsoft app could not get an answer from a server in time. Seen in Outlook, Office, Teams and Windows Update.", ["Network down or slow", "Proxy or firewall dropping traffic"], OL_USER, ["Check proxy settings (netsh winhttp show proxy)", "Allow Microsoft 365 endpoints through the firewall"]),
    "0x4004F00C": ev("Office running without activation", "Office is in its grace period and has not been activated yet.", ["Not signed in with a licensed account", "Activation could not reach Microsoft"], ["Open any Office app and sign in with your work account under File, Account"], ["Confirm the user has a Microsoft 365 Apps license", "Check activation status with the Office activation script (ospp.vbs /dstatus) or the Microsoft 365 admin center"]),
    "0x8004DE40": ev("OneDrive cannot connect", "OneDrive could not connect to the cloud.", ["Network or proxy problem", "Old TLS settings"], ["Check that websites load", "Restart OneDrive from the Start menu"], ["Check Internet Options, Advanced, that TLS 1.2 is enabled", "Check proxy settings"]),
    "0x8004DE90": ev("OneDrive is not fully set up", "OneDrive sign-in or setup was not completed.", ["Setup interrupted"], ["Open OneDrive from the Start menu and finish signing in"], ["Reset OneDrive (onedrive.exe /reset) if setup keeps failing"]),
    "0x80070194": ev("Cloud file provider stopped", "Windows could not open a OneDrive file because the OneDrive app stopped or is not running.", ["OneDrive closed or crashed", "Files On-Demand problem"], ["Start OneDrive from the Start menu, wait for it to sync, then open the file again"], ["Reset OneDrive", "Check the disk for errors"]),
    CAA: ev("Microsoft 365 sign-in failed (CAA code)", "Codes that start with CAA come from the Windows sign-in broker used by Office, Outlook and Teams. The app could not get a sign-in token.", ["Network, proxy or TLS problem", "Wrong computer clock", "Damaged cached sign-in", "Conditional Access blocked the device"], ["Check the computer's date and time are correct", "Sign out of the app and sign in again", "Restart the computer", "Send the ticket note to IT"], ["Check Settings, Accounts, Access work or school for the account state", "Run dsregcmd /status and check device join state", "Check the sign-in logs in Entra ID for the user at that time (they show the real reason)", "Check proxy and TLS settings"], M365_ESC),
    "Cannot start Microsoft Outlook": ev("Outlook will not start", "Outlook could not open its window or mailbox folders, usually because of the profile or data file.", ["Damaged Outlook profile", "Damaged navigation pane settings", "Add-in crashing at start"], ["Restart the computer and try again", "Send the ticket note to IT"], ["Start Outlook in safe mode (outlook.exe /safe) to rule out add-ins", "Reset the navigation pane (outlook.exe /resetnavpane)", "Create a new Outlook profile in Control Panel, Mail"]),
    "Need password": ev("Outlook keeps asking for a password", "Outlook cannot use the saved sign-in and keeps asking for credentials.", ["Password changed", "Old saved credentials in Credential Manager", "Modern authentication blocked or turned off"], ["Sign in to Outlook on the web to check your password", "Restart Outlook and sign in when asked"], ["Clear Outlook and Office entries in Credential Manager", "Check the account under Settings, Accounts, Access work or school", "Check Entra sign-in logs for the user"]),
    "Mailbox full": ev("Mailbox is full", "The mailbox has reached its storage limit, so it may stop sending or receiving mail.", ["Large attachments", "Deleted Items and Sent Items never cleaned out"], ["Empty Deleted Items and Junk", "Delete or archive large old messages"], ["Check the mailbox size in the Exchange admin center", "Turn on archiving or raise the quota if the license allows"]),
    "Something went wrong": ev("Microsoft 365 web app error", "A Microsoft 365 web app (Outlook on the web, Teams, SharePoint) hit an error. The details link usually shows a correlation ID that identifies the request.", ["Temporary service problem", "Browser cache or extension interfering", "Sign-in session expired"], ["Refresh the page", "Try a private browser window", "Sign out and back in"], ["Copy the correlation ID and time from the error details", "Check Microsoft 365 service health", "Clear site data for the Microsoft 365 domains"], M365_ESC)
  };

  // Browser and web app error names.
  const BR_USER = ["Refresh the page", "Check that other websites load", "Try a private window or another browser", "Send the ticket note to IT if it keeps happening"];
  const browser = {
    ERR_NAME_NOT_RESOLVED: ev("Website name not found", "The browser could not turn the website name into an address (DNS).", ["Typo in the address", "DNS server problem", "Site is down or the name expired"], BR_USER, ["Test with nslookup", "Flush the DNS cache (ipconfig /flushdns)", "Check DNS and VPN settings"]),
    ERR_CONNECTION_REFUSED: ev("Website refused the connection", "The server answered but refused the connection.", ["Service not running on the server", "Wrong port", "Firewall rejecting"], BR_USER, ["Check the service on the server and the port", "Check proxy settings in the browser"]),
    ERR_CONNECTION_TIMED_OUT: ev("Website did not answer", "The browser waited for the server and got no answer.", ["Server down", "Firewall silently dropping traffic", "Network problem"], BR_USER, ["Test the port with Test-NetConnection", "Check firewall and proxy rules"]),
    ERR_CONNECTION_RESET: ev("Connection was reset", "The connection was cut off in the middle.", ["Firewall or security software resetting traffic", "Unstable network", "VPN"], BR_USER, ["Test with security software paused", "Test off VPN"]),
    ERR_INTERNET_DISCONNECTED: ev("No internet connection", "The computer is not connected to a network.", ["Wi-Fi or cable disconnected"], ["Check Wi-Fi or the network cable", "Restart the router if others are affected too"], ["Check the adapter and IP settings"]),
    ERR_PROXY_CONNECTION_FAILED: ev("Proxy server not reachable", "The browser is set to use a proxy server that is not answering.", ["Proxy server down", "Old proxy setting left behind"], ["Send the ticket note to IT"], ["Check proxy settings in Windows and the browser", "Check PAC or WPAD configuration"]),
    ERR_TOO_MANY_REDIRECTS: ev("Redirect loop", "The site kept sending the browser back and forth between addresses.", ["Bad cookies for the site", "Site misconfiguration"], ["Clear cookies for that site and try again"], ["Check redirect rules and sign-in configuration for the app"]),
    ERR_SSL_PROTOCOL_ERROR: ev("Secure connection failed", "The browser and the server could not set up a secure connection.", ["Server TLS misconfiguration", "Security software inspecting HTTPS", "Wrong date and time"], ["Check the computer's date and time"], ["Test the site with an SSL checker", "Check HTTPS inspection on the firewall"]),
    ERR_CERT_AUTHORITY_INVALID: ev("Certificate not trusted", "The site's certificate was issued by an authority this computer does not trust.", ["Self signed or internal certificate", "HTTPS inspection without the root certificate deployed", "A real security problem"], ["Do not click through the warning on sites that handle passwords or money", "Send the ticket note to IT"], ["Deploy the internal root certificate by policy", "Replace the server certificate with a trusted one"], "Treat unexpected certificate warnings on public sites as a possible security issue."),
    ERR_CERT_DATE_INVALID: ev("Certificate expired or clock wrong", "The certificate is outside its valid dates, or this computer's clock is wrong.", ["Expired certificate", "Wrong date or time on the computer"], ["Check the computer's date and time"], ["Renew the certificate on the server"]),
    ERR_CERT_COMMON_NAME_INVALID: ev("Certificate is for another name", "The certificate does not match the address you typed.", ["Certificate missing this host name", "Reaching the site by IP or an alias"], ["Check the address is correct"], ["Add the host name to the certificate's SAN list"]),
    ERR_BLOCKED_BY_CLIENT: ev("Blocked by the browser or an extension", "Something inside the browser, usually an ad blocker, stopped the request.", ["Ad or content blocking extension"], ["Turn off ad blockers for this site and refresh"], ["Check browser extension policies"]),
    ERR_NETWORK_CHANGED: ev("Network changed during loading", "The network connection changed while the page loaded.", ["Switching Wi-Fi networks", "VPN connecting or disconnecting"], ["Refresh the page"], ["Look for flapping adapters or VPN reconnects"]),
    SEC_ERROR_UNKNOWN_ISSUER: null,
    SEC_ERROR_EXPIRED_CERTIFICATE: null,
    SSL_ERROR_NO_CYPHER_OVERLAP: ev("No shared encryption method", "Firefox and the server could not agree on how to encrypt the connection.", ["Server only supports old TLS versions"], ["Send the ticket note to IT"], ["Update the server's TLS configuration"])
  };
  browser.SEC_ERROR_UNKNOWN_ISSUER = browser.ERR_CERT_AUTHORITY_INVALID;
  browser.SEC_ERROR_EXPIRED_CERTIFICATE = browser.ERR_CERT_DATE_INVALID;

  const D = { qbDesktop, qbOnline, winEvents, crash, outlook, browser };
  root.HX_APPS = D;
  if (typeof module === "object" && module.exports) module.exports = D;
})(typeof globalThis !== "undefined" ? globalThis : this);
