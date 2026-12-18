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
if (-not (Test-Path (Join-Path $VenvBin "fastapi.exe"))) {
    Write-Host ">> Instaliram backend ovisnosti..."
    & (Join-Path $VenvBin "python.exe") -m pip install -q --upgrade pip
    & (Join-Path $VenvBin "python.exe") -m pip install -q -r (Join-Path $Backend "requirements-dev.txt")
}
if (-not (Test-Path (Join-Path $Backend ".env"))) {
    Copy-Item (Join-Path $Backend ".env.example") (Join-Path $Backend ".env")
    Write-Host ">> Stvorena backend/.env (popuni Supabase podatke)"
}

# --- Frontend priprema ---
if (-not (Test-Path (Join-Path $Frontend "node_modules"))) {
    Write-Host ">> Instaliram frontend ovisnosti..."
    Push-Location $Frontend
    try { npm install } finally { Pop-Location }
}
if (-not (Test-Path (Join-Path $Frontend ".env.local"))) {
    Copy-Item (Join-Path $Frontend ".env.example") (Join-Path $Frontend ".env.local")
    Write-Host ">> Stvorena frontend/.env.local (popuni Supabase podatke)"
}

# --- Pokretanje ---
$backendProc = Start-Process -FilePath (Join-Path $VenvBin "fastapi.exe") `
    -ArgumentList "dev", "app/main.py", "--port", $BackendPort `
    -WorkingDirectory $Backend -NoNewWindow -PassThru
$frontendProc = Start-Process -FilePath "npx.cmd" `
    -ArgumentList "next", "dev", "-p", $FrontendPort `
    -WorkingDirectory $Frontend -NoNewWindow -PassThru

Write-Host ""
Write-Host "============================================"
Write-Host " Backend:  http://localhost:$BackendPort  (docs: /docs)"
Write-Host " Frontend: http://localhost:$FrontendPort"
Write-Host " Ctrl+C za zaustavljanje"
Write-Host "============================================"
Write-Host ""

try {
    while (-not $backendProc.HasExited -and -not $frontendProc.HasExited) {
        Start-Sleep -Seconds 1
    }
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
