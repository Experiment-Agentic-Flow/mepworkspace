# PowerShell script to serve fabui, wait for it to be ready, then start Chrome with remote debugging
# Kills all Chrome instances before starting

$ErrorActionPreference = 'SilentlyContinue'

# Kill all Chrome processes
Write-Host "Stopping all Chrome instances..."
Stop-Process -Name chrome -Force

# Start fabui serve process
Write-Host "Starting fabui (npx nx serve fabui)..."
$serveProcess = Start-Process -FilePath npx -ArgumentList 'nx', 'serve', 'fabui' -NoNewWindow -PassThru -RedirectStandardOutput serve-output.log -RedirectStandardError serve-error.log

# Wait for the dev server to be ready (poll http://localhost:4200)
Write-Host "Waiting for fabui to be ready on http://localhost:4200..."
$maxAttempts = 60
$attempt = 0
while ($attempt -lt $maxAttempts) {
    try {
        $response = Invoke-WebRequest -Uri 'http://localhost:4200' -UseBasicParsing -TimeoutSec 2
        if ($response.StatusCode -eq 200) {
            Write-Host "fabui is ready!"
            break
        }
    } catch {}
    Start-Sleep -Seconds 2
    $attempt++
}
if ($attempt -eq $maxAttempts) {
    Write-Host "fabui did not start in time. Exiting."
    Stop-Process -Id $serveProcess.Id -Force
    exit 1
}

# Start Chrome with remote debugging
Write-Host "Starting Chrome with remote debugging..."
Start-Process chrome.exe -ArgumentList '--remote-debugging-port=9222', 'http://localhost:4200'

# Wait for the serve process to exit (keep script running)
Wait-Process -Id $serveProcess.Id
