/*
 * Error code database. All explanations are original writing for this project.
 * Code numbers and symbolic names are public facts; we link to official docs for the full reference.
 * Entry format: [name, summary, causes[], fixes[]]
 */
(function (root) {
  "use strict";

  const win32 = {
    1: ["ERROR_INVALID_FUNCTION", "The program asked Windows to do something that this object or driver does not support.", ["Wrong API call for the device or file type", "Driver or filter that does not support the operation"], ["Check which component made the call in the app or event log", "Update the driver or app involved"]],
    2: ["ERROR_FILE_NOT_FOUND", "A file the program expected is not there.", ["File was moved, renamed, or deleted", "Typo in a path or a missing install component", "Antivirus quarantined the file"], ["Confirm the exact path exists", "Repair or reinstall the app", "Check the antivirus quarantine"]],
    3: ["ERROR_PATH_NOT_FOUND", "A folder in the path does not exist.", ["Wrong or stale folder path", "Drive letter or network share not mapped", "Path built from a missing environment variable"], ["Open the path manually to confirm it exists", "Check mapped drives and environment variables"]],
    5: ["ERROR_ACCESS_DENIED", "Windows refused the request because the account lacks permission.", ["Missing NTFS or share permissions", "Process is not elevated (UAC)", "File or key is locked down by policy or antivirus"], ["Check effective permissions on the object", "Retry from an elevated prompt", "Look for GPO, Intune, or AV rules that block the path"]],
    6: ["ERROR_INVALID_HANDLE", "The program used a handle that is closed or was never valid.", ["Bug in the app", "Resource closed early by another component"], ["Update or reinstall the app", "Check the app's own logs for the failing step"]],
    8: ["ERROR_NOT_ENOUGH_MEMORY", "Windows could not give the program the memory it asked for.", ["Low RAM or page file", "Memory leak in a long running process", "Desktop heap exhaustion on busy servers"], ["Check memory use in Task Manager or Performance Monitor", "Restart the leaking process", "Review page file size"]],
    13: ["ERROR_INVALID_DATA", "The data passed in was not in the expected format.", ["Corrupt input file or registry value", "Version mismatch between components"], ["Recreate or replace the input data", "Update the components to matching versions"]],
    32: ["ERROR_SHARING_VIOLATION", "Another process has the file open and is not sharing it.", ["App, backup, or antivirus scan holding the file", "Stuck process from a previous run"], ["Find the lock with Resource Monitor or handle.exe", "Close the locking app or retry later"]],
    50: ["ERROR_NOT_SUPPORTED", "The request is not supported by this device, driver, or Windows edition.", ["Feature missing from this edition or version", "Old driver or network device"], ["Check edition and version requirements", "Update the driver or firmware"]],
    53: ["ERROR_BAD_NETPATH", "The network path could not be found.", ["Server name does not resolve in DNS", "Server is offline or blocked by firewall", "SMB client or file sharing turned off"], ["Ping the server by name and IP", "Test port 445", "Check DNS records and firewall rules"]],
    64: ["ERROR_NETNAME_DELETED", "The network connection was dropped while in use.", ["Unstable network or Wi-Fi", "Server restarted or SMB session timed out", "Antivirus or firewall resetting connections"], ["Check network stability", "Look at server event logs around the time", "Test with security software paused"]],
    67: ["ERROR_BAD_NET_NAME", "The share name was not found on the server.", ["Typo in the share name", "Share was removed or renamed", "DFS namespace target is down"], ["List shares on the server (net view)", "Check DFS targets"]],
    86: ["ERROR_INVALID_PASSWORD", "The password given for a network resource is wrong.", ["Old cached credentials", "Password was changed recently"], ["Clear stored credentials in Credential Manager", "Reconnect with the current password"]],
    87: ["ERROR_INVALID_PARAMETER", "One of the values passed to Windows was not valid.", ["Bad command line switch or config value", "Unsupported option for this Windows version"], ["Double check switches and config values", "Compare with the vendor's documented syntax"]],
    112: ["ERROR_DISK_FULL", "There is not enough free space on the disk.", ["Disk or quota is full", "Temp or log folders have grown"], ["Free up space (Disk Cleanup, clear temp and logs)", "Check user quota on the volume"]],
    183: ["ERROR_ALREADY_EXISTS", "The program tried to create something that already exists.", ["Leftover file or registry key from an earlier install", "Duplicate object name"], ["Remove or rename the existing item", "Clean up after a failed install"]],
    1053: ["ERROR_SERVICE_REQUEST_TIMEOUT", "The service did not respond to the start or control request in time.", ["Service is slow to start or hangs", "Missing dependency or bad service account", ".NET or runtime problem in the service"], ["Check the Application and System logs", "Verify the service account and its rights", "Try starting the executable manually to see errors"]],
    1058: ["ERROR_SERVICE_DISABLED", "The service cannot start because it is set to Disabled.", ["Startup type set to Disabled by a person, policy, or cleanup tool"], ["Set the startup type to Manual or Automatic", "Check GPO or Intune settings that disable it"]],
    1060: ["ERROR_SERVICE_DOES_NOT_EXIST", "No service with that name is installed.", ["Wrong service name", "App was uninstalled or only partly installed"], ["List services with sc query", "Reinstall the app that provides the service"]],
    1068: ["ERROR_SERVICE_DEPENDENCY_FAIL", "A service this one depends on did not start.", ["Dependency is disabled or failing"], ["Check the Dependencies tab of the service", "Start the dependency and read its errors"]],
    1117: ["ERROR_IO_DEVICE", "A hardware level read or write error happened.", ["Failing disk, cable, or USB device", "Storage driver problem"], ["Check SMART status and the System log for disk errors", "Try another port or cable", "Update storage drivers"]],
    1219: ["ERROR_SESSION_CREDENTIAL_CONFLICT", "You are already connected to that server with a different account.", ["Two mapped drives to the same server using different credentials"], ["Disconnect existing connections (net use * /delete)", "Reconnect using one account, or use the server's IP for the second account"]],
    1223: ["ERROR_CANCELLED", "The user or the system cancelled the operation.", ["Someone clicked Cancel on a prompt such as UAC", "Operation timed out and was cancelled"], ["Retry and accept the prompt", "Run silently where prompts are not possible"]],
    1231: ["ERROR_NETWORK_UNREACHABLE", "Windows has no route to the destination network.", ["No network connection or wrong gateway", "VPN not connected", "Firewall blocking the traffic"], ["Check IP config and default gateway", "Connect the VPN", "Trace the route to the target"]],
    1311: ["ERROR_NO_LOGON_SERVERS", "No domain controller was available to handle the sign-in.", ["Device cannot reach a domain controller (off network, no VPN)", "DNS pointing to the wrong servers"], ["Check that DNS points to domain DNS servers", "Test with nltest /dsgetdc:yourdomain", "Connect the VPN"]],
    1326: ["ERROR_LOGON_FAILURE", "The username or password is incorrect.", ["Wrong or expired password", "Stale saved credentials", "Wrong domain prefix"], ["Retype credentials with the right domain", "Clear saved credentials", "Check the account in AD"]],
    1327: ["ERROR_ACCOUNT_RESTRICTION", "The account has a restriction that blocks this sign-in.", ["Blank password not allowed for network sign-in", "Logon hours or workstation limits"], ["Set a password on the account", "Review logon hours and allowed workstations in AD"]],
    1330: ["ERROR_PASSWORD_EXPIRED", "The account's password has expired.", ["Password age passed the domain policy limit"], ["Have the user change the password", "Check the password policy"]],
    1331: ["ERROR_ACCOUNT_DISABLED", "The account is disabled.", ["Disabled by an admin or an offboarding process"], ["Enable the account if it should be active"]],
    1355: ["ERROR_NO_SUCH_DOMAIN", "The domain could not be found or contacted.", ["DNS does not resolve the domain", "Wrong domain name", "No route to a domain controller"], ["Check DNS settings", "Verify the domain name", "Test domain controller reachability"]],
    1385: ["ERROR_LOGON_TYPE_NOT_GRANTED", "The account is not allowed to sign in this way on this machine.", ["User rights assignment (for example Deny log on locally or Log on as a service) blocks it"], ["Review User Rights Assignment in local policy or GPO", "Add the account to the right group"]],
    1392: ["ERROR_FILE_CORRUPT", "The file or folder is corrupt and cannot be read.", ["File system damage", "Bad sectors"], ["Run chkdsk on the volume", "Restore the file from backup"]],
    1460: ["ERROR_TIMEOUT", "The operation did not finish in the allowed time.", ["Slow or unreachable server", "Overloaded system"], ["Check connectivity and load on the target", "Retry, or raise the timeout if configurable"]],
    1603: ["ERROR_INSTALL_FAILURE", "A fatal error happened during an MSI install.", ["Missing prerequisite", "Files in use or pending reboot", "Permissions on install folders", "A custom action in the installer failed"], ["Run with verbose logging (msiexec /l*v log.txt) and search the log for 'value 3'", "Reboot and retry", "Install prerequisites first"]],
    1618: ["ERROR_INSTALL_ALREADY_RUNNING", "Another installation is already running.", ["Windows Update or another MSI is in progress", "A stuck msiexec process"], ["Wait and retry", "End stuck msiexec.exe processes", "Reboot if it persists"]],
    1619: ["ERROR_INSTALL_PACKAGE_OPEN_FAILED", "The installer package could not be opened.", ["Wrong path to the MSI", "Package is blocked, corrupt, or on an unreachable share"], ["Verify the path and file", "Copy the package locally and retry"]],
    1638: ["ERROR_PRODUCT_VERSION", "Another version of this product is already installed.", ["Upgrade path not supported by the installer"], ["Uninstall the existing version first", "Use the vendor's upgrade package"]],
    1641: ["ERROR_SUCCESS_REBOOT_INITIATED", "The install worked and the installer started a reboot.", [], ["No fix needed. Plan for the reboot"]],
    1722: ["RPC_S_SERVER_UNAVAILABLE", "The RPC server is unavailable.", ["Target machine is off or unreachable", "Firewall blocking port 135 or dynamic RPC ports", "Name resolves to the wrong IP"], ["Ping and check DNS for the target", "Allow RPC through the firewall", "Check that the needed service is running on the target"]],
    1726: ["RPC_S_CALL_FAILED", "The remote procedure call failed during processing.", ["Remote service crashed or restarted", "Network interruption"], ["Check the remote machine's event logs", "Retry after the service is stable"]],
    1753: ["EPT_S_NOT_REGISTERED", "The RPC endpoint mapper has no endpoint for the requested service.", ["Service on the target is stopped", "Firewall blocks the dynamic RPC port range"], ["Start the needed service on the target", "Open dynamic RPC ports between the machines"]],
    1789: ["ERROR_TRUSTED_RELATIONSHIP_FAILURE", "The computer's trust with the domain is broken.", ["Machine account password out of sync", "Device restored from an old snapshot", "Computer object was reset or deleted"], ["Repair with Test-ComputerSecureChannel -Repair", "Or rejoin the device to the domain"]],
    1907: ["ERROR_PASSWORD_MUST_CHANGE", "The user must change the password before signing in.", ["'User must change password at next logon' is set"], ["Have the user change the password interactively"]],
    1909: ["ERROR_ACCOUNT_LOCKED_OUT", "The account is locked out.", ["Too many bad passwords, often from an old saved password on a phone or mapped drive"], ["Unlock the account", "Find the lockout source in DC security logs (event 4740)"]],
    3010: ["ERROR_SUCCESS_REBOOT_REQUIRED", "The install worked but needs a reboot to finish.", [], ["Reboot the device. Treat this as success in deployment tools"]],
    8453: ["ERROR_DS_DRA_ACCESS_DENIED", "Directory replication was denied.", ["Account lacks replication rights", "Secure channel or Kerberos problem between DCs"], ["Check the account's rights on the naming context", "Run repadmin /showrepl and dcdiag"]],
    12002: ["ERROR_INTERNET_TIMEOUT", "A web request timed out.", ["Slow or blocked connection", "Proxy or firewall dropping traffic"], ["Test the URL from the device", "Check proxy settings and firewall logs"]],
    12007: ["ERROR_INTERNET_NAME_NOT_RESOLVED", "The server name could not be resolved.", ["DNS failure", "Wrong proxy settings", "No internet connection"], ["Test with nslookup", "Check DNS and proxy configuration"]],
    12029: ["ERROR_INTERNET_CANNOT_CONNECT", "A connection to the server could not be made.", ["Firewall or proxy blocking the port", "Server down"], ["Test the port with Test-NetConnection", "Check firewall and proxy rules"]],
    12175: ["ERROR_WINHTTP_SECURE_FAILURE", "An SSL or TLS error happened on a secure connection.", ["Certificate not trusted or expired", "TLS inspection by a firewall", "Old TLS versions disabled on one side"], ["Check the certificate chain from the device", "Exclude the URL from TLS inspection", "Confirm TLS 1.2 is enabled"]],
    14098: ["ERROR_SXS_COMPONENT_STORE_CORRUPT", "The Windows component store is corrupt.", ["Interrupted updates", "Disk problems"], ["Run DISM /Online /Cleanup-Image /RestoreHealth", "Then run sfc /scannow"]]
  };

  const hresult = {
    "0x80004001": ["E_NOTIMPL", "The feature called is not implemented.", ["Component version does not support the call"], ["Update the component or app"]],
    "0x80004002": ["E_NOINTERFACE", "The requested COM interface is not supported.", ["Broken COM registration", "Version mismatch between components"], ["Repair or reinstall the app", "Re-register the related DLLs"]],
    "0x80004005": ["E_FAIL", "An unspecified failure. Windows did not give a specific reason.", ["Too general to say. Context matters most"], ["Look at the app's logs right before the error", "Search this code together with the product name"]],
    "0x8000FFFF": ["E_UNEXPECTED", "A catastrophic or unexpected failure inside a component.", ["Corrupt state or a bug"], ["Restart the app or service", "Repair or update it"]],
    "0x8004010F": ["MAPI_E_NOT_FOUND", "Outlook could not find an object it needed, often during send and receive.", ["Offline Address Book download problem", "Corrupt Outlook profile"], ["Download the address book again", "Create a new Outlook profile"]],
    "0x80040154": ["REGDB_E_CLASSNOTREG", "The COM class is not registered.", ["App or component not installed or not registered", "32 bit and 64 bit mismatch"], ["Reinstall the component", "Make sure 32 bit apps use 32 bit components"]],
    "0x800401F3": ["CO_E_CLASSSTRING", "The COM class name is invalid or not registered.", ["Misspelled ProgID", "Component missing"], ["Check the ProgID", "Install the component that provides it"]],
    "0x80041003": ["WBEM_E_ACCESS_DENIED", "WMI denied access to the request.", ["Account lacks WMI namespace or DCOM rights"], ["Grant rights in WMI Control (wmimgmt.msc)", "Run as an admin"]],
    "0x80041010": ["WBEM_E_INVALID_CLASS", "The WMI class does not exist.", ["Typo in the class", "Provider not installed", "WMI repository damage"], ["Check the class name", "Verify the WMI repository (winmgmt /verifyrepository)"]],
    "0x8007000E": ["E_OUTOFMEMORY", "The component ran out of memory.", ["Low memory", "Leak in a long running process"], ["Check memory use", "Restart the process"]],
    "0x80070057": ["E_INVALIDARG", "One or more arguments are not valid.", ["Bad input or config value", "Corrupt profile or settings"], ["Check the inputs", "Reset the app's settings or profile"]],
    "0x80090016": ["NTE_BAD_KEYSET", "The key container does not exist. Often seen in Microsoft 365 and Teams sign-in.", ["Corrupt or missing token keys in the user profile", "TPM state changed"], ["Sign out of work accounts and sign back in", "Clear the AAD broker plugin folder for the user", "Check TPM health in tpm.msc"]],
    "0x80090030": ["NTE_DEVICE_NOT_READY", "The cryptographic device (often the TPM) is not ready.", ["TPM disabled, not owned, or in a bad state", "Firmware update pending"], ["Check tpm.msc", "Update TPM firmware and BIOS", "Clear the TPM only if your process allows it"]],
    "0x800CCC0E": ["IXP_E_FAILED_TO_CONNECT", "Outlook could not connect to the mail server.", ["Wrong server name or port", "Firewall or antivirus blocking mail ports"], ["Verify server settings and ports", "Test the port from the device"]],
    "0x800F081F": ["CBS_E_SOURCE_MISSING", "Windows could not find the source files for a feature or repair.", ["Installing .NET 3.5 or features without Windows Update access", "WSUS blocks optional content"], ["Point DISM to install media with /Source and /LimitAccess", "Allow optional component downloads from Windows Update by policy"]],
    "0x800F0922": ["CBS_E_INSTALLERS_FAILED", "An update could not finish installing.", ["System Reserved or recovery partition is too small", "VPN or proxy blocks update servers", ".NET or servicing stack problems"], ["Check free space on the System Reserved partition", "Disconnect VPN and retry", "Install the latest servicing stack update"]],
    "0x80240034": ["WU_E_DOWNLOAD_FAILED", "Windows Update could not download the update.", ["Network or proxy problem", "Corrupt update cache"], ["Reset the SoftwareDistribution folder", "Check proxy and firewall access to update servers"]],
    "0x8024402C": ["WU_E_PT_WINHTTP_NAME_NOT_RESOLVED", "Windows Update could not resolve the update server's name.", ["DNS or proxy problem", "Wrong WSUS server name in policy"], ["Check DNS and proxy", "Verify the WSUS URL in policy"]],
    "0x80244022": ["WU_E_PT_HTTP_STATUS_SERVICE_UNAVAIL", "The update server returned HTTP 503.", ["WSUS app pool stopped or overloaded"], ["Restart the WsusPool app pool in IIS", "Raise its memory limit"]],
    "0x80131500": ["COR_E_EXCEPTION", "A general .NET exception.", ["App bug or bad configuration"], ["Check the app's logs for the inner exception"]],
    "0x80180014": ["MENROLL_E_DEVICENOTSUPPORTED", "MDM enrollment was blocked for this device.", ["Enrollment restrictions block this platform or personally owned devices", "Device was previously removed and blocked in Intune"], ["Review enrollment restrictions in Intune", "Remove the old device record and retry"]],
    "0x80180018": ["MENROLL_E_USERLICENSE", "The user does not have a license that allows MDM enrollment.", ["No Intune license assigned", "License assigned but service plan turned off"], ["Assign an Intune license", "Check the Intune service plan is enabled for the user"]],
    "0x87D1041C": ["Intune app not detected", "The Win32 app installed, but Intune's detection rule did not find it afterward.", ["Detection rule points to the wrong path, version, or registry key", "App installs per user but detection checks per machine"], ["Test the detection rule on a device by hand", "Match the install context to the detection context"]],
    "0x87D1FDE8": ["Intune remediation failed", "An Intune policy or app setting could not be applied.", ["Setting not supported on this OS edition or version", "Conflicting policies"], ["Check the per-setting status in the Intune portal", "Look for conflicts with other profiles"]],
    "0xC1900101": ["Upgrade rolled back (driver)", "A Windows feature update failed and rolled back, usually because of a driver.", ["Incompatible or old drivers (storage, network, antivirus filter)", "Low disk space"], ["Update all drivers and BIOS", "Remove third party antivirus before upgrading", "Check setupact.log and setuperr.log in $WINDOWS.~BT"]],
    "0xC1900208": ["Upgrade blocked by app", "An installed app is incompatible with the Windows upgrade.", ["Old security or system software"], ["Find the blocking app in the compatibility report", "Update or uninstall it and retry"]]
  };

  const ntstatus = {
    "0xC0000005": ["STATUS_ACCESS_VIOLATION", "A program tried to read or write memory it does not own and crashed.", ["App bug", "Bad plugin or add-in", "Faulty RAM, less often"], ["Update the app and its add-ins", "Run a memory test if many apps crash"]],
    "0xC0000017": ["STATUS_NO_MEMORY", "Not enough memory or page file to finish the operation.", ["Low RAM or page file"], ["Free memory", "Check page file size"]],
    "0xC0000022": ["STATUS_ACCESS_DENIED", "A process was denied access, often when an app starts.", ["Antivirus or app control blocking the file", "Missing permissions on app files"], ["Check antivirus and app control logs", "Repair the app's folder permissions"]],
    "0xC000005E": ["STATUS_NO_LOGON_SERVERS", "No domain controller was available for the sign-in.", ["Device off network", "DNS problems"], ["Connect to the network or VPN", "Check DNS settings"]],
    "0xC0000064": ["STATUS_NO_SUCH_USER", "The username does not exist. Common sub status in event 4625.", ["Typo in the username", "Old saved credentials for a removed account", "Password spray attempt"], ["Check the source IP and workstation in the event", "Remove stale credentials"]],
    "0xC000006A": ["STATUS_WRONG_PASSWORD", "The username is right but the password is wrong. Common sub status in event 4625.", ["User typo", "Saved old password on another device or service"], ["Find the source in the event details", "Update saved credentials"]],
    "0xC000006D": ["STATUS_LOGON_FAILURE", "The sign-in failed. Check the sub status code for the exact reason.", ["Bad username or password"], ["Look at the Sub Status field in event 4625"]],
    "0xC000006F": ["STATUS_INVALID_LOGON_HOURS", "The account tried to sign in outside its allowed hours.", ["Logon hours set on the AD account"], ["Review logon hours in AD"]],
    "0xC0000070": ["STATUS_INVALID_WORKSTATION", "The account is not allowed to sign in from this computer.", ["'Log On To' workstation list set in AD"], ["Update the allowed workstations list"]],
    "0xC0000071": ["STATUS_PASSWORD_EXPIRED", "The password has expired.", ["Password age limit reached"], ["Have the user change the password"]],
    "0xC0000072": ["STATUS_ACCOUNT_DISABLED", "The account is disabled.", ["Disabled by an admin or offboarding"], ["Enable the account if it should be active"]],
    "0xC000007B": ["STATUS_INVALID_IMAGE_FORMAT", "The app could not start because a file is the wrong type, often a 32 bit and 64 bit mix.", ["Wrong bitness DLL", "Corrupt or missing Visual C++ runtime"], ["Reinstall the Visual C++ runtimes (x86 and x64)", "Reinstall the app"]],
    "0xC000009A": ["STATUS_INSUFFICIENT_RESOURCES", "The system ran out of a resource such as memory or pool.", ["Driver leak", "Overloaded server"], ["Check pool usage with Performance Monitor", "Update drivers"]],
    "0xC00000FD": ["STATUS_STACK_OVERFLOW", "A program crashed from a stack overflow.", ["App bug, often runaway recursion"], ["Update the app", "Report the crash to the vendor"]],
    "0xC0000133": ["STATUS_TIME_DIFFERENCE_AT_DC", "The clock on the device is too far from the domain controller's time.", ["Time sync broken", "Wrong time zone or a dead CMOS battery"], ["Resync time (w32tm /resync)", "Check the time source hierarchy"]],
    "0xC0000135": ["STATUS_DLL_NOT_FOUND", "A required DLL is missing, so the app could not start.", ["Missing runtime such as Visual C++ or .NET", "Broken install"], ["Install the needed runtimes", "Reinstall the app"]],
    "0xC0000142": ["STATUS_DLL_INIT_FAILED", "A DLL failed to start, so the app could not launch.", ["Desktop heap exhaustion on busy terminal servers", "Conflicting software hooks"], ["Restart the session or server", "Check for injected third party DLLs"]],
    "0xC000015B": ["STATUS_LOGON_TYPE_NOT_GRANTED", "The user is not allowed this type of sign-in on this computer.", ["User rights assignment blocks it, for example remote desktop sign-in"], ["Check User Rights Assignment and Remote Desktop Users membership"]],
    "0xC000018D": ["STATUS_TRUSTED_RELATIONSHIP_FAILURE", "The trust between this computer and the domain failed.", ["Machine account password out of sync"], ["Repair the secure channel or rejoin the domain"]],
    "0xC0000193": ["STATUS_ACCOUNT_EXPIRED", "The account has passed its expiry date.", ["Account expiry date set in AD"], ["Extend the expiry date if the user is still active"]],
    "0xC0000224": ["STATUS_PASSWORD_MUST_CHANGE", "The user must change the password before signing in.", ["'User must change password at next logon' is set"], ["Have the user change it interactively"]],
    "0xC0000234": ["STATUS_ACCOUNT_LOCKED_OUT", "The account is locked out.", ["Too many bad passwords"], ["Unlock the account", "Find the source in DC event 4740"]],
    "0xC0000374": ["STATUS_HEAP_CORRUPTION", "The app corrupted its own memory and crashed.", ["App bug", "Bad add-in"], ["Update the app", "Start it without add-ins to test"]],
    "0xC0000409": ["STATUS_STACK_BUFFER_OVERRUN", "The app stopped itself on purpose after detecting a serious internal error.", ["App bug", "Incompatible add-in or injected DLL", "Graphics driver issues in some apps"], ["Update the app and graphics driver", "Test without add-ins"]]
  };

  const stop = {
    "0x0000000A": ["IRQL_NOT_LESS_OR_EQUAL", "A driver touched memory it should not have at a high priority level.", ["Faulty or outdated driver", "Bad RAM"], ["Update drivers, especially network and storage", "Run a memory test", "Analyze the minidump with WinDbg"]],
    "0x00000019": ["BAD_POOL_HEADER", "Kernel memory pool got corrupted.", ["Faulty driver, often antivirus or disk drivers"], ["Update or remove recently added drivers and security software"]],
    "0x0000001A": ["MEMORY_MANAGEMENT", "Windows found a serious memory management error.", ["Faulty RAM", "Driver bug", "Disk errors"], ["Run a memory test", "Update drivers", "Run chkdsk"]],
    "0x0000001E": ["KMODE_EXCEPTION_NOT_HANDLED", "Kernel code hit an error it did not handle.", ["Faulty driver", "Hardware problem"], ["Check the minidump for the driver name", "Update or roll back that driver"]],
    "0x0000003B": ["SYSTEM_SERVICE_EXCEPTION", "An error happened while running a system service routine.", ["Graphics, antivirus, or other drivers", "Corrupt system files"], ["Update graphics drivers", "Run sfc /scannow and DISM"]],
    "0x00000050": ["PAGE_FAULT_IN_NONPAGED_AREA", "The system referred to memory that was not valid.", ["Faulty driver or service", "Bad RAM", "Antivirus filter drivers"], ["Check the minidump for the driver", "Run a memory test"]],
    "0x0000007B": ["INACCESSIBLE_BOOT_DEVICE", "Windows could not read the boot drive during startup.", ["Storage mode changed in BIOS (AHCI, RAID, VMD)", "Missing storage driver after an image or update", "Damaged boot volume"], ["Revert the BIOS storage mode", "Load the right storage driver", "Use WinRE to repair the boot files"]],
    "0x0000007E": ["SYSTEM_THREAD_EXCEPTION_NOT_HANDLED", "A system thread raised an error that was not handled.", ["Driver bug, often graphics"], ["Find the driver in the minidump", "Update or roll it back"]],
    "0x0000007F": ["UNEXPECTED_KERNEL_MODE_TRAP", "The CPU raised a trap the kernel could not handle.", ["Hardware failure", "Overclocking", "Driver bug"], ["Remove overclocking", "Test RAM and CPU", "Update drivers and BIOS"]],
    "0x0000009C": ["MACHINE_CHECK_EXCEPTION", "The CPU reported a hardware error.", ["Overheating", "Failing CPU, RAM, or motherboard", "Power problems"], ["Check temperatures and cooling", "Update BIOS", "Run hardware diagnostics"]],
    "0x0000009F": ["DRIVER_POWER_STATE_FAILURE", "A driver did not handle a power change such as sleep or wake.", ["Network, USB, or graphics driver", "Docking station firmware"], ["Update drivers and dock firmware", "Test with fast startup turned off"]],
    "0x000000C2": ["BAD_POOL_CALLER", "A driver made a bad kernel memory request.", ["Faulty driver"], ["Find and update the driver named in the dump"]],
    "0x000000D1": ["DRIVER_IRQL_NOT_LESS_OR_EQUAL", "A driver accessed paged memory at a high priority level.", ["Faulty driver, very often network adapters"], ["Update or roll back the driver in the dump"]],
    "0x000000ED": ["UNMOUNTABLE_BOOT_VOLUME", "Windows could not mount the boot volume.", ["File system corruption", "Failing disk"], ["Run chkdsk /f from WinRE", "Check disk health"]],
    "0x000000EF": ["CRITICAL_PROCESS_DIED", "A process Windows needs to run stopped unexpectedly.", ["Corrupt system files", "Failing disk", "Bad update"], ["Run sfc and DISM from WinRE", "Check disk health", "Uninstall the latest update"]],
    "0x000000F4": ["CRITICAL_OBJECT_TERMINATION", "A critical process or thread ended unexpectedly.", ["Failing storage", "Corrupt system files"], ["Check disk health and cables", "Run sfc and DISM"]],
    "0x00000101": ["CLOCK_WATCHDOG_TIMEOUT", "A CPU core stopped responding.", ["Overclocking", "CPU or BIOS problem"], ["Remove overclocking", "Update BIOS"]],
    "0x00000116": ["VIDEO_TDR_FAILURE", "The graphics driver stopped responding and could not recover.", ["Graphics driver bug", "Overheating or failing GPU"], ["Clean install the graphics driver", "Check GPU temperatures"]],
    "0x00000124": ["WHEA_UNCORRECTABLE_ERROR", "The hardware reported an error it could not fix.", ["CPU, RAM, or power instability", "Overclocking", "Overheating"], ["Remove overclocking", "Update BIOS", "Run hardware diagnostics"]],
    "0x00000133": ["DPC_WATCHDOG_VIOLATION", "A driver took too long to respond.", ["Storage driver or SSD firmware", "Old network or audio drivers"], ["Update storage drivers and SSD firmware", "Update other drivers"]],
    "0x00000139": ["KERNEL_SECURITY_CHECK_FAILURE", "The kernel found corrupted data and stopped to protect itself.", ["Incompatible driver", "Bad RAM"], ["Update drivers", "Run a memory test"]],
    "0x00000154": ["UNEXPECTED_STORE_EXCEPTION", "The memory store component hit an unexpected error.", ["Failing disk", "Antivirus conflicts"], ["Check disk health", "Update or remove third party antivirus"]]
  };

  const aadsts = {
    50011: ["Reply URL mismatch", "The redirect URL the app sent does not match one registered for the app.", ["App registration is missing the redirect URI", "http and https or trailing slash mismatch"], ["Add the exact redirect URI to the app registration"]],
    50020: ["User account from another tenant not allowed", "The account is not from this tenant and the app does not accept it.", ["Guest was not invited", "App set to single tenant", "Personal Microsoft account used by mistake"], ["Invite the user as a guest", "Check the app's supported account types"]],
    50034: ["User account not found", "The account does not exist in this directory.", ["Typo in the username", "User signing in to the wrong tenant", "Account deleted"], ["Check the UPN", "Confirm the tenant the user should sign in to"]],
    50053: ["Account locked or sign-in blocked", "The account is locked, often by smart lockout after too many bad attempts, or the IP looks malicious.", ["Wrong password repeated, often from an old device", "Password spray from an outside IP"], ["Check sign-in logs for the source", "Wait out the lockout or reset the password"]],
    50055: ["Password expired", "The user's password has expired.", ["Password expiry policy"], ["Have the user reset the password"]],
    50056: ["Invalid or missing password", "The password is wrong or there is no password stored for the user.", ["Federated or passwordless user trying password sign-in", "Hash sync issue"], ["Check the user's authentication methods", "Check password hash sync"]],
    50057: ["User account disabled", "The account is disabled in Entra ID.", ["Blocked from sign-in by an admin or offboarding"], ["Unblock sign-in if the user should be active"]],
    50058: ["Silent sign-in failed", "The app tried to sign in silently but the user has no active session.", ["Cookies blocked", "Session expired"], ["Usually harmless. Sign in interactively", "Allow third party cookies for login.microsoftonline.com if needed"]],
    50074: ["MFA required", "Strong authentication is required and the user must complete MFA.", ["Conditional Access or per-user MFA requires it"], ["Have the user complete the MFA prompt"]],
    50076: ["MFA required (new location or setting)", "Because of a policy or a change such as a new location, the user must use MFA.", ["Conditional Access requires MFA for this sign-in"], ["Usually expected. Have the user complete MFA", "Check the Conditional Access policy that applied"]],
    50079: ["MFA registration required", "The user must register for MFA before signing in.", ["Security defaults or a registration policy require it"], ["Walk the user through MFA registration"]],
    50097: ["Device authentication required", "The sign-in needs the device to prove its identity.", ["Policy requires a registered or joined device"], ["Check the device's join state (dsregcmd /status)"]],
    50105: ["User not assigned to the app", "The app requires assignment and this user is not assigned.", ["'Assignment required' is on for the enterprise app"], ["Assign the user or a group to the app"]],
    50126: ["Invalid username or password", "The credentials are wrong.", ["Typo", "Old saved password"], ["Have the user retype or reset the password", "Check the sign-in logs for the source app"]],
    50128: ["Invalid domain name", "No tenant was found for the domain in the username.", ["Typo in the domain", "Domain not verified in any tenant"], ["Check the username's domain", "Verify the domain in Entra ID"]],
    50131: ["Conditional Access failed", "The sign-in failed a Conditional Access check.", ["A policy grant control was not met"], ["Open the sign-in log and review the Conditional Access tab"]],
    50140: ["Stay signed in prompt", "The user is being asked whether to stay signed in. This is an interrupt, not a failure.", [], ["No fix needed"]],
    50158: ["External security challenge not met", "A third party MFA or external provider check was not completed.", ["External authentication provider failed or timed out"], ["Check the external MFA provider's logs"]],
    50173: ["Token invalidated by password change", "The saved sign-in is no longer valid, usually after a password change or reset.", ["Password changed", "Admin revoked sessions"], ["Sign out and sign back in on the affected app or device"]],
    50199: ["User confirmation needed", "Entra asked the user to confirm the sign-in for security. This is an interrupt, not a failure.", [], ["Have the user continue the sign-in"]],
    53000: ["Device not compliant or not managed", "Conditional Access requires a compliant or managed device and this one is not.", ["Device not enrolled in Intune", "Device is noncompliant", "Browser not sending the device identity"], ["Check compliance in Intune", "Use a supported browser or the Company Portal"]],
    53001: ["Device not domain joined", "Conditional Access requires a hybrid joined device.", ["Device not hybrid joined or not synced"], ["Check join state with dsregcmd /status", "Confirm the device is synced to Entra ID"]],
    53003: ["Blocked by Conditional Access", "A Conditional Access policy blocked this sign-in.", ["Location, app, platform, or risk based block policy"], ["Find the blocking policy in the sign-in log's Conditional Access tab"]],
    53004: ["MFA registration blocked", "The user cannot complete MFA registration right now, often because of suspicious activity.", ["Risk detected during registration"], ["Review the user's risk in Identity Protection", "Retry after the risk is cleared"]],
    65001: ["Consent not granted", "The user or an admin has not consented to the app's permissions.", ["Users cannot consent by tenant policy", "New permissions added to the app"], ["Have an admin grant consent for the app"]],
    70008: ["Authorization code expired or reused", "The sign-in code was used already or is too old.", ["App bug or slow redirect", "Clock skew"], ["Retry the sign-in", "Check the app's auth flow"]],
    70011: ["Invalid scope", "The app asked for a permission scope that is not valid.", ["Typo in the scope", "Wrong resource identifier"], ["Fix the scope requested by the app"]],
    81010: ["Seamless SSO Kerberos ticket invalid", "Seamless single sign-on failed because the Kerberos ticket was expired or not valid.", ["Stale Kerberos tickets", "AZUREADSSOACC computer account key needs rollover"], ["Run klist purge and retry", "Roll over the Seamless SSO key"]],
    90072: ["Guest account not in tenant", "The user's account from another identity provider does not exist in this tenant.", ["User was never invited as a guest"], ["Invite the user as a guest", "Have the user sign in with the invited account"]],
    90094: ["Admin consent required", "The app needs permissions that only an admin can approve.", ["App requests admin-only permissions"], ["Have a Global or Application Admin grant consent"]],
    135011: ["Device disabled", "The device used to sign in is disabled in Entra ID.", ["Device disabled by an admin or cleanup"], ["Enable the device object, or re-register the device"]],
    500011: ["Resource not found in tenant", "The app or API being accessed is not set up in this tenant.", ["Service principal missing", "Wrong resource URI"], ["Have an admin consent to or add the app", "Check the resource URI"]],
    530003: ["Device must be managed", "Your organization requires a managed device for this resource.", ["Conditional Access requires a managed or compliant device"], ["Enroll the device in Intune", "Use the Company Portal or a supported browser"]],
    700016: ["App not found in directory", "The app ID is not registered in the tenant.", ["Wrong client ID", "App not consented in this tenant", "Signing in to the wrong tenant"], ["Check the client ID and tenant", "Have an admin consent to the app"]],
    7000215: ["Invalid client secret", "The app sent a client secret that is wrong.", ["Secret ID used instead of the secret value", "Typo or old secret"], ["Copy the secret value (not the ID) into the app config"]],
    7000222: ["Client secret expired", "The app's client secret has expired.", ["Secret passed its expiry date"], ["Create a new secret in the app registration and update the app"]]
  };

  const smtp = {
    "4.2.2": ["Mailbox full (temporary)", "The recipient's mailbox is full. The server will keep retrying.", ["Recipient over quota"], ["Ask the recipient to free space", "No action needed if it clears"]],
    "4.4.1": ["No answer from host", "The receiving server did not respond. Delivery will be retried.", ["Recipient server down or firewall blocking port 25"], ["Wait for retries", "Check the recipient's MX and connectivity"]],
    "4.4.7": ["Message delayed or expired", "The message could not be delivered before the retry time ran out.", ["Recipient server unreachable for a long time", "DNS problems for the recipient domain"], ["Check the recipient domain's MX records", "Contact the recipient's IT"]],
    "4.7.0": ["Temporary security or policy failure", "The server temporarily refused the message for a security or policy reason.", ["Greylisting", "Temporary reputation block", "TLS negotiation problem"], ["Let the server retry", "Check the sending IP's reputation"]],
    "5.0.0": ["General permanent failure", "The server rejected the message without a specific reason.", ["Many possible causes"], ["Read the full text after the code in the bounce"]],
    "5.1.1": ["Recipient does not exist", "The recipient's address was not found on the receiving server.", ["Typo in the address", "Mailbox deleted", "Stale autocomplete entry"], ["Check the address", "Remove the bad autocomplete entry in Outlook"]],
    "5.1.2": ["Recipient domain not found", "The domain in the address does not exist or has no mail server.", ["Typo in the domain", "Domain expired or MX records missing"], ["Check the domain spelling", "Look up the domain's MX records"]],
    "5.1.8": ["Sender blocked for outbound spam", "The sending account is blocked from sending, often after being flagged for spam.", ["Compromised account sending spam", "Bulk sending over limits"], ["Secure the account (reset password, check rules and sessions)", "Release the user from Restricted entities in Microsoft Defender"]],
    "5.1.10": ["Recipient not found (Exchange Online)", "Exchange Online could not find the recipient.", ["Typo", "Deleted mailbox or contact", "Stale autocomplete entry"], ["Check the address", "Clear the autocomplete entry"]],
    "5.2.2": ["Mailbox full", "The recipient's mailbox is full and will not take new mail.", ["Recipient over quota"], ["Ask the recipient to free space or archive"]],
    "5.2.3": ["Message too large", "The message is larger than the recipient allows.", ["Big attachments"], ["Send a sharing link instead of attachments"]],
    "5.3.4": ["Message too big for the system", "The message is larger than a server or connector limit.", ["Size limit on a connector or organization"], ["Reduce the size or use a file link", "Check size limits on connectors"]],
    "5.4.1": ["Recipient address rejected: access denied", "The receiving tenant rejected the address, often because it does not exist there.", ["Directory based edge blocking", "Domain not set up correctly in the receiving tenant"], ["Confirm the address exists", "Check accepted domain settings"]],
    "5.4.6": ["Routing loop", "The message was bounced in a loop between servers.", ["Forwarding or connector misconfiguration"], ["Check forwarding rules and connectors on both sides"]],
    "5.4.14": ["Hop count exceeded", "The message passed through too many servers, usually a loop.", ["Mail routing or forwarding loop"], ["Check forwarding, connectors, and MX records"]],
    "5.7.1": ["Not authorized", "The sender is not allowed to send to this recipient or through this server.", ["Recipient restricts who can send to them", "Relay not allowed", "Sender blocked by policy"], ["Read the text after the code for the exact reason", "Check delivery restrictions on the recipient"]],
    "5.7.3": ["Authentication or TLS required", "The server required authentication or TLS and did not get it.", ["Device or app not using TLS", "SMTP auth not set up"], ["Turn on TLS and authentication on the sending device"]],
    "5.7.23": ["SPF failed", "The message was rejected because of an SPF failure.", ["Sending server not listed in the domain's SPF record"], ["Add the sending service to the SPF record"]],
    "5.7.26": ["Unauthenticated email", "The message failed sender authentication checks (SPF, DKIM, or DMARC).", ["Missing or broken SPF or DKIM", "DMARC policy rejects failing mail"], ["Set up SPF and DKIM for the sending service", "Check alignment for DMARC"]],
    "5.7.57": ["Client not authenticated", "The device tried to send without signing in to the server.", ["Printer or app not set up for SMTP auth", "SMTP auth disabled for the mailbox"], ["Set credentials on the device", "Use a connector or direct send instead"]],
    "5.7.60": ["No permission to send as this sender", "The account is not allowed to send as the From address.", ["Missing Send As permission"], ["Grant Send As, or send from the account's own address"]],
    "5.7.64": ["Relay access denied (tenant attribution)", "Exchange Online could not tie the message to your organization's connector.", ["Inbound connector misconfigured", "Certificate or IP mismatch on the connector"], ["Check the inbound connector's IP or certificate settings"]],
    "5.7.124": ["Sender not allowed for group", "The sender is not on the group's list of allowed senders.", ["Group delivery restrictions"], ["Add the sender to allowed senders, or remove the restriction"]],
    "5.7.133": ["Group requires authenticated senders", "The group only accepts mail from senders inside the organization.", ["External sender writing to an internal-only group"], ["Allow external senders on the group if appropriate"]],
    "5.7.509": ["Rejected by DMARC", "The sending domain failed DMARC and its policy says reject.", ["Spoofed sender", "Legit service not aligned with SPF or DKIM"], ["Set up DKIM and SPF alignment for the sending service"]],
    "5.7.606": ["Banned sending IP", "The sending IP is blocked by the receiving service.", ["Poor IP reputation"], ["Use the provider's delisting portal for the IP"]],
    "5.7.708": ["Traffic not accepted from this IP", "The service refuses mail from this IP, common for new tenants.", ["Low reputation IP", "New tenant with sending limits"], ["Contact Microsoft support", "Send through a reputable relay"]],
    "5.7.750": ["Unregistered domain", "The tenant tried to send from a domain that is not verified or is blocked.", ["Sending domain not added and verified in the tenant"], ["Add and verify the domain in the tenant"]]
  };

  const http = {
    400: ["Bad Request", "The server could not understand the request.", ["Malformed request or bad parameters", "Too large cookies or headers"], ["Check the request", "Clear site cookies"]],
    401: ["Unauthorized", "The request needs valid authentication.", ["Not signed in", "Expired or invalid token"], ["Sign in again", "Check the token or API key"]],
    403: ["Forbidden", "The server understood the request but refuses it.", ["Signed in but lacking permission", "IP or WAF block"], ["Check the account's permissions", "Check firewall or WAF rules"]],
    404: ["Not Found", "The server could not find the resource.", ["Wrong URL", "Resource deleted"], ["Check the URL and resource ID"]],
    405: ["Method Not Allowed", "The HTTP method is not allowed here.", ["GET instead of POST or similar"], ["Use the method the endpoint expects"]],
    408: ["Request Timeout", "The server gave up waiting for the request.", ["Slow network"], ["Retry", "Check network latency"]],
    409: ["Conflict", "The request conflicts with the current state of the resource.", ["Duplicate create", "Concurrent edit"], ["Refresh and retry"]],
    413: ["Payload Too Large", "The request body is larger than the server allows.", ["Upload over the size limit"], ["Reduce the size or raise the limit"]],
    429: ["Too Many Requests", "The client is being rate limited.", ["Too many calls in a short time"], ["Back off and retry, honoring Retry-After"]],
    500: ["Internal Server Error", "The server hit an error it did not handle.", ["Server side bug or outage"], ["Check the server logs", "Check the service status page"]],
    502: ["Bad Gateway", "A proxy or gateway got a bad response from the upstream server.", ["Upstream down", "Proxy misconfiguration"], ["Check the upstream service and proxy"]],
    503: ["Service Unavailable", "The server is overloaded or down for maintenance.", ["Outage or maintenance", "App pool stopped"], ["Check the status page", "Restart the service or app pool"]],
    504: ["Gateway Timeout", "A proxy did not get a response from the upstream server in time.", ["Slow upstream", "Network issue between proxy and server"], ["Check upstream performance and timeouts"]]
  };


  // ---- Expansion pack 1 ----
  Object.assign(win32, {
    4: ["ERROR_TOO_MANY_OPEN_FILES", "The process has too many files open at once.", ["Handle leak in an app or service"], ["Restart the process", "Check handle counts in Task Manager"]],
    21: ["ERROR_NOT_READY", "The device is not ready, such as a disconnected or sleeping drive.", ["Removable or network drive not attached", "Disk spun down or failing"], ["Reconnect the drive", "Check disk health"]],
    31: ["ERROR_GEN_FAILURE", "A device attached to the system is not working.", ["Driver problem", "Hardware fault, often USB or network adapters"], ["Update or reinstall the driver", "Try another port or device"]],
    33: ["ERROR_LOCK_VIOLATION", "Another process has locked part of the file.", ["Database or app holding a byte range lock"], ["Close the other app", "Retry after the lock is released"]],
    59: ["ERROR_UNEXP_NET_ERR", "An unexpected network error happened.", ["Unstable link or SMB problem", "Security software interfering"], ["Check network stability", "Look at SMB client and server logs"]],
    740: ["ERROR_ELEVATION_REQUIRED", "The operation needs administrator rights.", ["App not started as admin"], ["Run elevated", "Deploy through a tool that runs as SYSTEM"]],
    1203: ["ERROR_NO_NET_OR_BAD_PATH", "No network provider accepted the path.", ["Typo in a UNC path", "Network discovery or SMB client problem"], ["Check the UNC path", "Make sure the Workstation service is running"]],
    1232: ["ERROR_HOST_UNREACHABLE", "The remote host could not be reached.", ["Host offline", "Routing or firewall problem"], ["Ping and trace the route to the host"]],
    1314: ["ERROR_PRIVILEGE_NOT_HELD", "The account does not hold a privilege the operation needs.", ["Missing user right such as backup, restore, or create symbolic links"], ["Grant the user right in local policy or GPO", "Run elevated"]],
    1332: ["ERROR_NONE_MAPPED", "Windows could not match an account name to a security ID.", ["Account deleted or renamed", "Domain trust or DNS problem"], ["Check the account still exists", "Remove orphaned SIDs from permissions"]],
    1396: ["ERROR_WRONG_TARGET_NAME", "Kerberos sign-in failed because the target name is wrong.", ["Duplicate or missing SPN", "Connecting by an alias with no SPN"], ["Check SPNs with setspn -X and setspn -L", "Connect by the server's real name"]],
    1450: ["ERROR_NO_SYSTEM_RESOURCES", "Windows ran out of a system resource to finish the request.", ["Paged or nonpaged pool exhaustion", "Driver leak"], ["Check pool usage", "Update drivers", "Restart the server"]],
    1612: ["ERROR_INSTALL_SOURCE_ABSENT", "The installer cannot find the original install files.", ["Install source moved or deleted", "Cached MSI missing"], ["Point the installer to the original MSI", "Repair with the vendor's cleanup tool"]],
    1620: ["ERROR_INSTALL_PACKAGE_INVALID", "The installer package is not valid.", ["Corrupt or incomplete download"], ["Download the package again", "Check its hash"]],
    1625: ["ERROR_INSTALL_PACKAGE_REJECTED", "Policy does not allow this install.", ["Software restriction, AppLocker, or MSI policy blocks it"], ["Check AppLocker and installer policies", "Install as an admin"]],
    1639: ["ERROR_INVALID_COMMAND_LINE", "The installer command line is not valid.", ["Typo in msiexec switches or properties", "Unquoted paths with spaces"], ["Check the switches", "Quote paths and property values"]],
    1727: ["RPC_S_CALL_FAILED_DNE", "The remote call failed and did not run.", ["Firewall or network drop", "Remote service not ready"], ["Check RPC connectivity and the remote service"]],
    1792: ["ERROR_NETLOGON_NOT_STARTED", "Sign-in failed because the Netlogon service is not running.", ["Netlogon stopped or failing on the machine or DC"], ["Start Netlogon and check the System log"]],
    2250: ["ERROR_NOT_CONNECTED", "The network connection does not exist.", ["Trying to remove or use a mapping that is gone"], ["List connections with net use", "Remap the drive"]],
    9003: ["DNS_ERROR_RCODE_NAME_ERROR", "The DNS name does not exist.", ["Typo", "Missing DNS record such as the KMS SRV record"], ["Check the record with nslookup", "Create the missing record"]],
    10054: ["WSAECONNRESET", "The remote side forcibly closed the connection.", ["Server or firewall reset the session", "TLS mismatch"], ["Check firewall and server logs", "Confirm TLS settings match"]],
    10060: ["WSAETIMEDOUT", "The connection attempt timed out.", ["Firewall silently dropping traffic", "Host down"], ["Test the port with Test-NetConnection", "Check firewall rules"]],
    10061: ["WSAECONNREFUSED", "The target actively refused the connection.", ["Nothing listening on that port", "Service stopped"], ["Start the service", "Check the port number"]],
    11001: ["WSAHOST_NOT_FOUND", "The host name could not be found.", ["DNS cannot resolve the name"], ["Check DNS with nslookup", "Verify the name"]],
    15603: ["ERROR_INSTALL_RESOLVE_DEPENDENCY_FAILED", "An app package could not install because a dependency is missing.", ["Store app framework package missing or blocked", "Store access blocked by policy"], ["Install the required framework package", "Check Microsoft Store and update policies"]]
  });
  Object.assign(hresult, {
    "0x8024001E": ["WU_E_SERVICE_STOP", "Windows Update stopped because the service or system was shutting down.", ["Reboot or shutdown during an update"], ["Retry the update after a restart"]],
    "0x80244018": ["WU_E_PT_HTTP_STATUS_FORBIDDEN", "The update server or a proxy returned HTTP 403.", ["Proxy or firewall blocking update URLs"], ["Allow Windows Update URLs on the proxy and firewall"]],
    "0x80244019": ["WU_E_PT_HTTP_STATUS_NOT_FOUND", "The update server returned HTTP 404.", ["WSUS content missing", "Proxy rewriting requests"], ["Check WSUS content and its IIS virtual directories"]],
    "0x8024200D": ["WU_E_UH_NEEDANOTHERDOWNLOAD", "The update needs another download to finish.", ["Partially downloaded update"], ["Run Windows Update again"]],
    "0xC004C003": ["Activation key blocked", "The activation server says this product key is blocked.", ["Key reused too many times or revoked"], ["Use a valid key from your licensing portal"]],
    "0xC004F050": ["Invalid product key", "The product key is not valid for this edition.", ["Typo or wrong edition key"], ["Check the key and the Windows edition"]],
    "0xC004F074": ["KMS unavailable", "Windows could not activate because no Key Management Service host answered.", ["KMS host down or unreachable on port 1688", "Missing _vlmcs SRV record in DNS"], ["Check the _vlmcs._tcp SRV record", "Test port 1688 to the KMS host", "Set the host with slmgr /skms"]]
  });
  Object.assign(ntstatus, {
    "0xC0000192": ["STATUS_NETLOGON_NOT_STARTED", "The Netlogon service is not running, so sign-in failed.", ["Netlogon stopped on the machine"], ["Start Netlogon and check why it stopped"]],
    "0xC000021A": ["STATUS_SYSTEM_PROCESS_TERMINATED", "A core Windows process ended, which stops the system.", ["Corrupt system files", "Bad update or driver"], ["Boot into WinRE and run sfc and DISM", "Uninstall the latest update"]],
    "0xC0000225": ["STATUS_NOT_FOUND", "Often seen at boot: Windows could not find the boot configuration or a required file.", ["Damaged boot configuration data (BCD)", "Disk or partition changes"], ["Boot WinRE and rebuild the BCD (bootrec /rebuildbcd or bcdboot)"]],
    "0xC0000413": ["STATUS_AUTHENTICATION_FIREWALL_FAILED", "The sign-in was blocked by selective authentication on a trust.", ["Account lacks 'Allowed to authenticate' on the target computer"], ["Grant 'Allowed to authenticate' on the computer object"]]
  });
  Object.assign(stop, {
    "0x0000004E": ["PFN_LIST_CORRUPT", "The memory page tracking list is corrupt.", ["Faulty RAM", "Driver bug"], ["Run a memory test", "Update drivers"]],
    "0x00000077": ["KERNEL_STACK_INPAGE_ERROR", "Windows could not read kernel data back from the page file.", ["Disk errors", "Failing storage controller or cable"], ["Check disk health", "Run chkdsk"]],
    "0x0000007A": ["KERNEL_DATA_INPAGE_ERROR", "Windows could not read needed kernel data from disk.", ["Bad sectors", "Failing disk or cable", "Bad RAM"], ["Check disk health and cables", "Run a memory test"]],
    "0x000000BE": ["ATTEMPTED_WRITE_TO_READONLY_MEMORY", "A driver tried to write to read-only memory.", ["Faulty driver"], ["Find the driver in the dump and update it"]],
    "0x000000C5": ["DRIVER_CORRUPTED_EXPOOL", "A driver corrupted kernel memory pool.", ["Faulty driver"], ["Update or remove the driver in the dump"]],
    "0x000000FC": ["ATTEMPTED_EXECUTE_OF_NOEXECUTE_MEMORY", "Code tried to run from memory marked non-executable.", ["Faulty driver", "Malware, less often"], ["Update drivers", "Run a malware scan"]],
    "0x00000109": ["CRITICAL_STRUCTURE_CORRUPTION", "Windows detected that critical kernel code or data was changed.", ["Driver patching the kernel", "Bad RAM"], ["Remove old low level tools and drivers", "Run a memory test"]],
    "0x00000117": ["VIDEO_TDR_TIMEOUT_DETECTED", "The graphics driver stopped responding in time.", ["Graphics driver bug", "Overheating GPU"], ["Update the graphics driver", "Check GPU temperatures"]],
    "0x00000119": ["VIDEO_SCHEDULER_INTERNAL_ERROR", "The graphics scheduler hit a fatal error.", ["Graphics driver problem"], ["Clean install the graphics driver"]],
    "0x0000012B": ["FAULTY_HARDWARE_CORRUPTED_PAGE", "Windows found memory corruption caused by hardware.", ["Bad RAM"], ["Run a memory test and replace failing modules"]],
    "0x0000013A": ["KERNEL_MODE_HEAP_CORRUPTION", "The kernel heap was corrupted.", ["Faulty driver"], ["Update drivers, starting with graphics and network"]],
    "0x00000144": ["BUGCODE_USB3_DRIVER", "The USB 3 driver stack hit a fatal error.", ["USB controller or device driver problem", "Faulty dock or hub"], ["Update chipset and USB drivers", "Test without the dock or hub"]]
  });
  Object.assign(aadsts, {
    50072: ["MFA enrollment required", "The user must set up a second sign-in method before continuing.", ["MFA registration policy"], ["Have the user complete MFA setup"]],
    50089: ["Flow token expired", "The sign-in took too long and the session expired.", ["User left the sign-in page open too long"], ["Start the sign-in again"]],
    50133: ["Session invalid after password change", "The saved session is no longer valid because the password expired or changed.", ["Recent password change"], ["Sign in again with the new password"]],
    50144: ["On-premises password expired", "The user's Active Directory password has expired.", ["Password expiry in on-premises AD"], ["Have the user change the password"]],
    50155: ["Device authentication failed", "The device could not prove its identity.", ["Device certificate problem", "Device deleted or disabled in Entra ID"], ["Check dsregcmd /status", "Re-register or rejoin the device"]],
    51004: ["User not in directory", "The user account does not exist in this directory.", ["Wrong tenant or deleted user"], ["Check the UPN and the tenant"]],
    700003: ["Device object not found", "The device used for sign-in no longer exists in the tenant.", ["Device deleted from Entra ID"], ["Rejoin or re-register the device"]],
    700082: ["Refresh token expired", "The saved sign-in expired because it was not used for a long time.", ["Inactivity past the token lifetime"], ["Sign in again"]]
  });
  Object.assign(smtp, {
    "5.1.7": ["Invalid sender address", "The sender's address is malformed or missing.", ["App or device sending with a bad From address"], ["Fix the From address on the sending app or device"]],
    "5.4.4": ["Unable to route", "The server could not find where to send the message.", ["Missing MX record", "Hybrid routing misconfigured"], ["Check MX records", "Review connectors and remote domains"]],
    "5.4.310": ["Recipient domain does not exist", "DNS says the recipient's domain does not exist.", ["Typo in the domain", "Expired domain"], ["Check the domain spelling and its DNS"]],
    "5.7.25": ["Missing reverse DNS", "The receiving server rejected the message because the sending IP has no matching PTR record.", ["No PTR record for the sending IP"], ["Ask the IP owner to add a PTR record that matches the sending server name"]]
  });

  function expand(table) {
    const out = {};
    for (const k of Object.keys(table)) {
      const v = table[k];
      out[k] = { name: v[0], summary: v[1], causes: v[2], fixes: v[3] };
    }
    return out;
  }

  const D = {
    win32: expand(win32),
    hresult: expand(hresult),
    ntstatus: expand(ntstatus),
    stop: expand(stop),
    aadsts: expand(aadsts),
    smtp: expand(smtp),
    http: expand(http)
  };

  D.stopByName = {};
  for (const code of Object.keys(D.stop)) D.stopByName[D.stop[code].name] = code;

  // Lookup by symbolic name, used by the popup search.
  D.byName = {};
  const add = (tableName, kind, labelFn) => {
    for (const k of Object.keys(D[tableName])) {
      const e = D[tableName][k];
      if (!/^[A-Z0-9_]+$/.test(e.name)) continue;
      D.byName[e.name] = () => ({ kind: kind, code: labelFn(k), name: e.name, summary: e.summary, causes: e.causes, fixes: e.fixes });
    }
  };
  add("win32", "win32", (k) => "Error " + k);
  add("hresult", "hresult", (k) => k);
  add("ntstatus", "ntstatus", (k) => k);

  root.ECD_DATA = D;
  if (typeof module === "object" && module.exports) module.exports = D;
})(typeof globalThis !== "undefined" ? globalThis : this);
