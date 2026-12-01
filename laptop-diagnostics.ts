import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const powershellScript = `
$ErrorActionPreference = "Stop"

function Show-Section($Title, $Query) {
    Write-Output ""
    Write-Output "=================================================="
    Write-Output $Title
    Write-Output "=================================================="

    try {
        $Result = & $Query

        if ($null -eq $Result) {
            Write-Output "Information unavailable."
        }
        else {
            $Result | Format-List | Out-String -Width 200 |
                Write-Output
        }
    }
    catch {
        Write-Output "Could not retrieve information: $($_.Exception.Message)"
    }
}

Show-Section "LAPTOP MANUFACTURER AND MODEL" {
    Get-CimInstance Win32_ComputerSystem |
    Select-Object Manufacturer, Model, Name, SystemType,
        SystemFamily, SystemSKUNumber, PCSystemType,
        NumberOfProcessors, NumberOfLogicalProcessors,
        TotalPhysicalMemory
}

Show-Section "SYSTEM IDENTITY" {
    Get-CimInstance Win32_ComputerSystemProduct |
    Select-Object Vendor, Name, Version, IdentifyingNumber,
        UUID
}

Show-Section "PROCESSOR INFORMATION" {
    Get-CimInstance Win32_Processor |
    Select-Object Name, Manufacturer, ProcessorId,
        NumberOfCores, NumberOfLogicalProcessors,
        MaxClockSpeed, CurrentClockSpeed, L2CacheSize,
        L3CacheSize, AddressWidth, DataWidth
}

Show-Section "INSTALLED PHYSICAL MEMORY MODULES" {
    Get-CimInstance Win32_PhysicalMemory |
    Select-Object DeviceLocator, BankLabel,
        Manufacturer, PartNumber, Capacity,
        Speed, ConfiguredClockSpeed, MemoryType,
        SMBIOSMemoryType, FormFactor
}

Show-Section "MEMORY SUMMARY" {
    $OS = Get-CimInstance Win32_OperatingSystem
    $CS = Get-CimInstance Win32_ComputerSystem

    [PSCustomObject]@{
        InstalledRAM_GB = [math]::Round(
            $CS.TotalPhysicalMemory / 1GB, 2
        )
        TotalVisibleRAM_GB = [math]::Round(
            $OS.TotalVisibleMemorySize / 1MB, 2
        )
        AvailableRAM_GB = [math]::Round(
            $OS.FreePhysicalMemory / 1MB, 2
        )
        UsedRAM_GB = [math]::Round(
            ($OS.TotalVisibleMemorySize -
            $OS.FreePhysicalMemory) / 1MB, 2
        )
    }
}

Show-Section "MOTHERBOARD INFORMATION" {
    Get-CimInstance Win32_BaseBoard |
    Select-Object Manufacturer, Product,
        Version, SerialNumber
}

Show-Section "BIOS INFORMATION" {
    Get-CimInstance Win32_BIOS |
    Select-Object Manufacturer, Name,
        SMBIOSBIOSVersion, Version, ReleaseDate,
        SerialNumber
}

Show-Section "GRAPHICS AND DISPLAY ADAPTERS" {
    Get-CimInstance Win32_VideoController |
    Select-Object Name, VideoProcessor,
        DriverVersion, VideoModeDescription,
        CurrentHorizontalResolution,
        CurrentVerticalResolution,
        CurrentRefreshRate, AdapterRAM
}

Show-Section "WINDOWS INFORMATION" {
    Get-CimInstance Win32_OperatingSystem |
    Select-Object Caption, Version, BuildNumber,
        OSArchitecture, InstallDate, LastBootUpTime,
        WindowsDirectory, SystemDrive
}

Show-Section "PHYSICAL DISKS" {
    Get-CimInstance Win32_DiskDrive |
    Select-Object Model, Manufacturer, InterfaceType,
        MediaType, Size, SerialNumber, Status
}

Show-Section "STORAGE PARTITIONS AND FREE SPACE" {
    Get-CimInstance Win32_LogicalDisk -Filter "DriveType=3" |
    Select-Object DeviceID, VolumeName, FileSystem,
        @{N="TotalGB";E={[math]::Round($_.Size / 1GB, 2)}},
        @{N="FreeGB";E={[math]::Round($_.FreeSpace / 1GB, 2)}}
}

Show-Section "BATTERY INFORMATION" {
    Get-CimInstance Win32_Battery |
    Select-Object Name, Manufacturer,
        BatteryStatus, EstimatedChargeRemaining,
        DesignVoltage, Status
}

Show-Section "NETWORK ADAPTERS" {
    Get-CimInstance Win32_NetworkAdapter |
    Where-Object {$_.PhysicalAdapter -eq $true} |
    Select-Object Name, Manufacturer,
        MACAddress, Speed, NetEnabled
}

Show-Section "SYSTEM ARCHITECTURE AND ENVIRONMENT" {
    [PSCustomObject]@{
        ComputerName = $env:COMPUTERNAME
        ProcessorArchitecture = $env:PROCESSOR_ARCHITECTURE
        ProcessorIdentifier = $env:PROCESSOR_IDENTIFIER
        NumberOfProcessors = $env:NUMBER_OF_PROCESSORS
        PowerShellVersion = $PSVersionTable.PSVersion.ToString()
    }
}
`;

function main(): void {
    console.log("============================================");
    console.log("       LAPTOP DIAGNOSTICS TOOL");
    console.log("============================================");
    console.log("Collecting hardware and system information...");
    console.log("Please wait...\n");

    if (process.platform !== "win32") {
        console.log("This version requires Windows.");
        return;
    }

    let output = "";

    try {
        output = execFileSync(
            "powershell.exe",
            [
                "-NoProfile",
                "-NonInteractive",
                "-ExecutionPolicy",
                "Bypass",
                "-Command",
                powershellScript,
            ],
            {
                encoding: "utf8",
                windowsHide: true,
            }
        );
    } catch (error: any) {
        console.log("PowerShell execution returned an error:");

        if (error.stdout) {
            output += error.stdout.toString();
        }

        if (error.stderr) {
            console.log(error.stderr.toString());
        }

        console.log(error.message);
    }

    const timestamp = new Date()
        .toLocaleString("sv-SE")
        .replace("T", " ");

    const report = `LAPTOP HARDWARE AND SYSTEM DIAGNOSTICS
Generated: ${timestamp}

${output.trim()}

============================================
END OF DIAGNOSTICS REPORT
`;

    try {
        writeFileSync(
            "laptop_diagnostics.txt",
            report,
            "utf8"
        );
    } catch (error) {
        console.error("Unable to save report:", error);
        return;
    }

    console.log("Diagnostics completed!");
    console.log("Report saved: laptop_diagnostics.txt");
    console.log("\nOpen the text file to view your laptop details.");
}

main();