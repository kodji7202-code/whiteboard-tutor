$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot -Parent
$toolRoot = Join-Path $env:USERPROFILE 'tools'
New-Item -ItemType Directory -Force $toolRoot | Out-Null
if (-not $env:JAVA_HOME -or -not (Test-Path "$env:JAVA_HOME\bin\java.exe")) {
    $jdkRoot = Join-Path $toolRoot 'jdk'
    $installed = Get-ChildItem $jdkRoot -Directory -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $installed) {
        curl.exe --fail -L --output "$toolRoot\jdk.zip" 'https://api.adoptium.net/v3/binary/latest/17/ga/windows/x64/jdk/hotspot/normal/eclipse'
        if ($LASTEXITCODE -ne 0) { throw 'JDK download failed' }
        Expand-Archive "$toolRoot\jdk.zip" $jdkRoot -Force
        $installed = Get-ChildItem $jdkRoot -Directory | Select-Object -First 1
    }
    $env:JAVA_HOME = $installed.FullName
}
if (-not $env:ANDROID_HOME) { $env:ANDROID_HOME = Join-Path $toolRoot 'android-sdk' }
$sdkManager = Join-Path $env:ANDROID_HOME 'cmdline-tools\latest\bin\sdkmanager.bat'
if (-not (Test-Path $sdkManager)) {
    New-Item -ItemType Directory -Force "$env:ANDROID_HOME\cmdline-tools" | Out-Null
    curl.exe --fail -L --output "$toolRoot\android-cli.zip" 'https://dl.google.com/android/repository/commandlinetools-win-11076708_latest.zip'
    if ($LASTEXITCODE -ne 0) { throw 'Android command line tools download failed' }
    Expand-Archive "$toolRoot\android-cli.zip" "$env:ANDROID_HOME\cmdline-tools" -Force
    Rename-Item "$env:ANDROID_HOME\cmdline-tools\cmdline-tools" latest
}
1..100 | ForEach-Object { 'y' } | & $sdkManager "--sdk_root=$env:ANDROID_HOME" --licenses | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'Android SDK license acceptance failed' }
& $sdkManager "--sdk_root=$env:ANDROID_HOME" 'platforms;android-35' 'build-tools;35.0.0' 'platform-tools'
if ($LASTEXITCODE -ne 0) { throw 'Android SDK installation failed' }
$env:Path = "$env:JAVA_HOME\bin;$env:ANDROID_HOME\platform-tools;$env:Path"
Push-Location $projectRoot
try {
    & .\gradlew.bat :app:assembleDebug --console=plain
    if ($LASTEXITCODE -ne 0) { throw 'Android build failed' }
} finally { Pop-Location }
Write-Host 'Chalk built. JAVA_HOME and ANDROID_HOME are available in this PowerShell session.'
