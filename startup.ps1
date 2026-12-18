# Pokreće backend (FastAPI) i frontend (Next.js) za lokalni razvoj.
# Prvo pokretanje automatski postavlja .venv, node_modules i .env datoteke.
# Zaustavljanje: Ctrl+C (gasi oba servera).
param(
    [int]$BackendPort = 8000,
    [int]$FrontendPort = 3000
)
$ErrorActionPreference = "Stop"

$Root = $PSScriptRoot
$Backend = Join-Path $Root "backend"
$Frontend = Join-Path $Root "frontend"
$VenvBin = Join-Path $Backend ".venv\Scripts"

# --- Backend priprema ---
if (-not (Test-Path (Join-Path $Backend ".venv"))) {
    Write-Host ">> Stvaram Python virtualno okruženje..."
    python3 -m venv (Join-Path $Backend ".venv")
}
Write-Host ">> Provjeravam backend ovisnosti..."
& (Join-Path $VenvBin "python.exe") -m pip install -q --disable-pip-version-check -r (Join-Path $Backend "requirements-dev.txt")
$EnvFile = Join-Path $Backend ".env"
if (-not (Test-Path $EnvFile)) {
    Copy-Item (Join-Path $Backend ".env.example") $EnvFile
    Write-Host ">> Stvorena backend/.env"
}

# --- Baza ---
# Ako .env koristi lokalni Postgres iz docker-compose.yml, podigni ga.
# Bez Dockera backend za ovo pokretanje koristi SQLite.
if (Select-String -Path $EnvFile -Pattern "^DATABASE_URL=.*@localhost:5440/" -Quiet) {
    Write-Host ">> Podižem lokalnu bazu (Docker)..."
    $dbOk = $false
    if (Get-Command docker -ErrorAction SilentlyContinue) {
        $ErrorActionPreference = "Continue"
        docker compose -f (Join-Path $Root "docker-compose.yml") up -d --wait db
        $dbOk = ($LASTEXITCODE -eq 0)
        $ErrorActionPreference = "Stop"
    }
    if ($dbOk) {
        Write-Host ">> Baza radi na localhost:5440"
    } else {
        Write-Host "!! Docker nije dostupan (je li Docker Desktop pokrenut?). Koristim SQLite."
        $env:DATABASE_URL = "sqlite:///./robopathfinder.db"
    }
}

# --- Frontend priprema ---
# npm nakon instalacije zapiše node_modules/.package-lock.json. Ako je package.json ili
# package-lock.json noviji (npr. nakon git pulla s novim paketom), instaliraj ponovno.
$installed = Join-Path $Frontend "node_modules\.package-lock.json"
$needsInstall = -not (Test-Path $installed)
if (-not $needsInstall) {
    $installedAt = (Get-Item $installed).LastWriteTime
    foreach ($f in "package.json", "package-lock.json") {
        if ((Get-Item (Join-Path $Frontend $f)).LastWriteTime -gt $installedAt) { $needsInstall = $true }
    }
}
if ($needsInstall) {
    Write-Host ">> Instaliram frontend ovisnosti..."
    Push-Location $Frontend
    try { npm install } finally { Pop-Location }
}
if (-not (Test-Path (Join-Path $Frontend ".env.local"))) {
    Copy-Item (Join-Path $Frontend ".env.example") (Join-Path $Frontend ".env.local")
    Write-Host ">> Stvorena frontend/.env.local (popuni Supabase podatke)"
}

# --- Pokretanje ---
# Backend radi u svojoj (skrivenoj) konzoli: uvicorn pri reloadu na Windowsu šalje Ctrl+C
# cijeloj konzoli, što bi inače ugasilo i ovu skriptu i frontend. Logove prepisujemo ovdje.
$LogDir = Join-Path $Backend ".logs"
New-Item -ItemType Directory -Force $LogDir | Out-Null
$backendOut = Join-Path $LogDir "backend.out.log"
$backendErr = Join-Path $LogDir "backend.err.log"
$env:PYTHONIOENCODING = "utf-8"
$backendProc = Start-Process -FilePath (Join-Path $VenvBin "fastapi.exe") `
    -ArgumentList "dev", "app/main.py", "--port", $BackendPort `
    -WorkingDirectory $Backend -WindowStyle Hidden -PassThru `
    -RedirectStandardOutput $backendOut -RedirectStandardError $backendErr
$frontendProc = Start-Process -FilePath "npx.cmd" `
    -ArgumentList "next", "dev", "-p", $FrontendPort `
    -WorkingDirectory $Frontend -NoNewWindow -PassThru

# Čita nove retke iz log datoteke (koju backend još piše) od zadnje pozicije.
$logOffsets = @{}
function Show-NewLogLines([string]$Path) {
    if (-not (Test-Path $Path)) { return }
    $stream = [System.IO.File]::Open($Path, "Open", "Read", "ReadWrite")
    try {
        $offset = [long]$logOffsets[$Path]
        if ($stream.Length -lt $offset) { $offset = 0 }
        $stream.Seek($offset, "Begin") | Out-Null
        $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::UTF8)
        $text = $reader.ReadToEnd()
        $logOffsets[$Path] = $stream.Position
        if ($text) { Write-Host -NoNewline $text }
    } finally { $stream.Dispose() }
}

Write-Host ""
Write-Host "============================================"
Write-Host " Backend:  http://localhost:$BackendPort  (docs: /docs)"
Write-Host " Frontend: http://localhost:$FrontendPort"
Write-Host " Ctrl+C za zaustavljanje"
Write-Host "============================================"
Write-Host ""

try {
    while (-not $backendProc.HasExited -and -not $frontendProc.HasExited) {
        Show-NewLogLines $backendOut
        Show-NewLogLines $backendErr
        Start-Sleep -Milliseconds 500
    }
    Show-NewLogLines $backendOut
    Show-NewLogLines $backendErr
    if ($backendProc.HasExited) { Write-Host "!! Backend se ugasio (log: backend/.logs)" }
    if ($frontendProc.HasExited) { Write-Host "!! Frontend se ugasio" }
}
finally {
    Write-Host ""
    Write-Host ">> Gasim servere..."
    foreach ($p in @($backendProc, $frontendProc)) {
        if ($p -and -not $p.HasExited) {
            taskkill /F /T /PID $p.Id *> $null
        }
    }
}
