$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "Created .env from .env.example — change passwords for non-demo use."
}

$env:SPRING_PROFILES_ACTIVE = "demo"
if (-not $env:DEMO_PASSWORD) { $env:DEMO_PASSWORD = "DemoPass123!" }
if (-not $env:BOOTSTRAP_ADMIN_PASSWORD) { $env:BOOTSTRAP_ADMIN_PASSWORD = $env:DEMO_PASSWORD }

Write-Host "Starting ClinicSlot (demo)..."
docker compose up --build -d

Write-Host ""
Write-Host "UI:      http://localhost/"
Write-Host "API:     http://localhost:8080/actuator/health"
Write-Host "Demo:    admin / registrar / doctor1 / patient1"
Write-Host "Password: $env:DEMO_PASSWORD"
Write-Host "Stop:    .\scripts\stop.ps1"
