$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root
docker compose down
Write-Host "ClinicSlot stopped (volume clinicslot_pgdata kept)."
