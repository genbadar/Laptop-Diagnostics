# Laptop Diagnostics Tool

A lightweight Windows laptop diagnostics CLI built with **Node.js + TypeScript**.

The tool collects hardware and operating-system information using Windows PowerShell and CIM (`Get-CimInstance`), then generates a readable text report.

## Features

Collects information about:

- Laptop manufacturer and model
- System identity and UUID
- Processor / CPU
- Physical RAM modules
- RAM usage summary
- Motherboard
- BIOS
- Graphics / display adapters
- Windows version and architecture
- Physical disks
- Storage partitions and free space
- Battery
- Network adapters
- System architecture and environment

The generated report is saved as:

```text
laptop_diagnostics.txt
```

## Requirements

- Windows 10 or Windows 11
- Node.js
- npm
- PowerShell
- TypeScript / `tsx`

The application uses Windows CIM commands, so this version is **Windows-only**.

## Installation

Clone the repository:

```bash
git clone https://github.com/genbadar/Laptop-Diagnostics.git
cd laptop-diagnostics
```

Install dependencies:

```bash
npm install
```

## Run

Run the TypeScript application directly with `tsx`:

```bash
npx tsx laptop-diagnostics.ts
```

You should see:

```text
============================================
       LAPTOP DIAGNOSTICS TOOL
============================================
Collecting hardware and system information...
Please wait...
```

After collection completes:

```text
Diagnostics completed!
Report saved: laptop_diagnostics.txt
```

Open `laptop_diagnostics.txt` to view the diagnostic information.

## How It Works

The application is written in TypeScript, but Windows hardware information is retrieved through PowerShell.

```text
Node.js / TypeScript
        |
        v
child_process
        |
        v
PowerShell
        |
        v
Get-CimInstance
        |
        v
Windows CIM / WMI
        |
        v
Hardware information
        |
        v
laptop_diagnostics.txt
```

The TypeScript application launches:

```powershell
powershell.exe
```

and executes CIM queries such as:

```powershell
Get-CimInstance Win32_Processor
```

```powershell
Get-CimInstance Win32_PhysicalMemory
```

```powershell
Get-CimInstance Win32_BIOS
```

```powershell
Get-CimInstance Win32_VideoController
```

```powershell
Get-CimInstance Win32_DiskDrive
```

## Project Structure

```text
laptop-diagnostics/
│
├── laptop-diagnostics.ts
├── package.json
├── package-lock.json
├── .gitignore
├── .gitattributes
└── README.md
```

The generated diagnostic report is intentionally excluded from Git:

```text
laptop_diagnostics.txt
```

## Security / Privacy

The tool reads local system information and writes it to a local text file.

The report may contain identifying information such as:

- Computer name
- System UUID
- BIOS serial number
- Disk serial number
- Network adapter MAC address

**Do not publish `laptop_diagnostics.txt` publicly without reviewing and removing sensitive information.**

## Limitations

This version is Windows-specific because it relies on Windows CIM classes.

It does not currently provide:

- Linux hardware detection
- macOS hardware detection
- JSON output
- CSV output
- GUI
- Remote computer diagnostics
- Continuous hardware monitoring

## Future Improvements

Possible future versions could add:

- JSON output
- CSV export
- HTML reports
- Command-line options
- Hardware health checks
- CPU and RAM usage monitoring
- Disk health information
- Temperature monitoring
- Battery health analysis
- Cross-platform support
- Interactive CLI
- Automatic report timestamps
- Structured diagnostic data

## License

MIT