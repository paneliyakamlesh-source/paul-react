#requires -Version 5.1
<#
.SYNOPSIS
    Publishes the Mood Tracker app as a single IIS-ready package.

.DESCRIPTION
    1. Builds the React SPA (Vite) and copies the output into the API's wwwroot/.
    2. Runs `dotnet publish` on the API in Release mode, producing an IIS-ready
       folder (with web.config) that can be copied to an IIS site.

.PARAMETER OutputPath
    Folder to publish into. Defaults to ./publish.

.PARAMETER Runtime
    .NET runtime identifier for self-contained publish. Defaults to "" (framework-dependent).
    Use "win-x64" for a self-contained Windows publish that doesn't require the
    ASP.NET Core Hosting Bundle on the server.

.EXAMPLE
    .\publish.ps1
    .\publish.ps1 -OutputPath D:\Deploy\MoodTracker
    .\publish.ps1 -Runtime win-x64
#>
param(
    [string]$OutputPath = (Join-Path $PSScriptRoot 'publish'),
    [string]$Runtime = ''
)

$ErrorActionPreference = 'Stop'

$root      = $PSScriptRoot
$frontend  = Join-Path $root 'frontend'
$apiProj   = Join-Path $root 'backend\MoodTracker.Api\MoodTracker.Api.csproj'
$wwwroot   = Join-Path $root 'backend\MoodTracker.Api\wwwroot'
$distDir   = Join-Path $frontend 'dist'

Write-Host "==> Cleaning previous output" -ForegroundColor Cyan
if (Test-Path $OutputPath) { Remove-Item $OutputPath -Recurse -Force }
if (Test-Path $wwwroot)    { Remove-Item $wwwroot    -Recurse -Force }
if (Test-Path $distDir)    { Remove-Item $distDir    -Recurse -Force }

Write-Host "==> Installing frontend deps" -ForegroundColor Cyan
Push-Location $frontend
try {
    if (-not (Test-Path (Join-Path $frontend 'node_modules'))) {
        npm install --no-fund --no-audit
        if ($LASTEXITCODE -ne 0) { throw "npm install failed ($LASTEXITCODE)" }
    } else {
        Write-Host "    node_modules present, skipping install"
    }

    Write-Host "==> Building SPA (vite build)" -ForegroundColor Cyan
    npm run build
    if ($LASTEXITCODE -ne 0) { throw "vite build failed ($LASTEXITCODE)" }
} finally {
    Pop-Location
}

Write-Host "==> Copying SPA build into API wwwroot" -ForegroundColor Cyan
New-Item -ItemType Directory -Force -Path $wwwroot | Out-Null
Copy-Item -Path (Join-Path $distDir '*') -Destination $wwwroot -Recurse -Force

$mode = if ([string]::IsNullOrEmpty($Runtime)) { 'framework-dependent' } else { "$Runtime self-contained" }
Write-Host "==> Publishing .NET API ($mode)" -ForegroundColor Cyan
$publishArgs = @(
    'publish', $apiProj,
    '-c', 'Release',
    '-o', $OutputPath,
    '/p:UseAppHost=false'
)
if (-not [string]::IsNullOrEmpty($Runtime)) {
    $publishArgs += @('-r', $Runtime, '--self-contained', 'true')
    $publishArgs = $publishArgs | Where-Object { $_ -ne '/p:UseAppHost=false' }
}

& dotnet @publishArgs
if ($LASTEXITCODE -ne 0) { throw "dotnet publish failed ($LASTEXITCODE)" }

Write-Host ""
Write-Host "==> Done." -ForegroundColor Green
Write-Host "Published folder: $OutputPath"
Write-Host ""
Write-Host "Next steps for IIS:"
Write-Host "  1. Install the ASP.NET Core 8 Hosting Bundle on the server (framework-dependent only)."
Write-Host "  2. Copy the contents of '$OutputPath' to your IIS site folder (e.g. C:\inetpub\MoodTracker)."
Write-Host "  3. In IIS Manager, create an Application Pool with .NET CLR version = 'No Managed Code'."
Write-Host "  4. Create a Web Site pointing at the folder; assign the app pool above."
Write-Host "  5. Grant the app pool identity Modify rights on the App_Data\ subfolder (SQLite file)."
