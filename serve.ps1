<#
    Preview the Chronyx landing page locally.

        .\serve.ps1            # starts on http://localhost:8000
        .\serve.ps1 -Port 3000

    Uses a real HTTP server rather than opening index.html directly, so
    /robots.txt and /sitemap.xml resolve the same way Cloudflare Pages
    will serve them.
#>
param([int]$Port = 8000)

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

function Have($cmd) { $null -ne (Get-Command $cmd -ErrorAction SilentlyContinue) }

Write-Host ""
Write-Host "  Chronyx landing page" -ForegroundColor Cyan
Write-Host "  http://localhost:$Port" -ForegroundColor White
Write-Host "  Ctrl+C to stop" -ForegroundColor DarkGray
Write-Host ""

Start-Process "http://localhost:$Port"

if     (Have python)  { python -m http.server $Port }
elseif (Have python3) { python3 -m http.server $Port }
elseif (Have npx)     { npx --yes serve -l $Port . }
else {
    Write-Host "  No python or npx found." -ForegroundColor Red
    Write-Host "  Install Python, or use the VS Code Live Server extension." -ForegroundColor Yellow
}
