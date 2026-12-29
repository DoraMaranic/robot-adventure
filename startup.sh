#!/usr/bin/env bash
# Pokreće backend (FastAPI) i frontend (Next.js) za lokalni razvoj.
# Prvo pokretanje automatski postavlja .venv, node_modules i .env datoteke.
# Zaustavljanje: Ctrl+C (gasi oba servera).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND="$ROOT/backend"
FRONTEND="$ROOT/frontend"
BACKEND_PORT="${BACKEND_PORT:-8000}"
FRONTEND_PORT="${FRONTEND_PORT:-3000}"

# --- Backend priprema ---
cd "$BACKEND"
if [ ! -d .venv ]; then
  echo ">> Stvaram Python virtualno okruženje..."
  if command -v python3 >/dev/null 2>&1; then python3 -m venv .venv; else python -m venv .venv; fi
fi
if [ -f .venv/Scripts/python.exe ]; then VENV_BIN=".venv/Scripts"; else VENV_BIN=".venv/bin"; fi
echo ">> Provjeravam backend ovisnosti..."
"$VENV_BIN/python" -m pip install -q --disable-pip-version-check -r requirements-dev.txt
[ -f .env ] || { cp .env.example .env; echo ">> Stvorena backend/.env"; }

# --- Baza ---
# Ako .env koristi lokalni Postgres iz docker-compose.yml, podigni ga.
# Bez Dockera backend za ovo pokretanje koristi SQLite.
if grep -q "^DATABASE_URL=.*@localhost:5440/" .env; then
  echo ">> Podižem lokalnu bazu (Docker)..."
  if docker compose -f "$ROOT/docker-compose.yml" up -d --wait db; then
    echo ">> Baza radi na localhost:5440"
  else
    echo "!! Docker nije dostupan (je li Docker Desktop pokrenut?). Koristim SQLite."
    export DATABASE_URL="sqlite:///./robopathfinder.db"
  fi
fi

# --- Frontend priprema ---
cd "$FRONTEND"
# npm nakon instalacije zapiše node_modules/.package-lock.json. Ako je package.json ili
# package-lock.json noviji (npr. nakon git pulla s novim paketom), instaliraj ponovno.
if [ ! -f node_modules/.package-lock.json ] \
  || [ package.json -nt node_modules/.package-lock.json ] \
  || [ package-lock.json -nt node_modules/.package-lock.json ]; then
  echo ">> Instaliram frontend ovisnosti..."
  npm install
fi
[ -f .env.local ] || { cp .env.example .env.local; echo ">> Stvorena frontend/.env.local (popuni Supabase podatke)"; }

# --- Pokretanje ---
cleanup() {
  trap - EXIT INT TERM
  echo
  echo ">> Gasim servere..."
  for pid in ${BACKEND_PID:-} ${FRONTEND_PID:-}; do
    if command -v taskkill >/dev/null 2>&1; then
      # Windows (Git Bash): ubij cijelo stablo procesa
      taskkill //F //T //PID "$(cat /proc/$pid/winpid 2>/dev/null || echo $pid)" >/dev/null 2>&1 || true
    else
      pkill -P "$pid" 2>/dev/null || true
      kill "$pid" 2>/dev/null || true
    fi
  done
}
trap cleanup EXIT INT TERM

cd "$BACKEND"
"$VENV_BIN/fastapi" dev app/main.py --port "$BACKEND_PORT" &
BACKEND_PID=$!

cd "$FRONTEND"
npx next dev -p "$FRONTEND_PORT" &
FRONTEND_PID=$!

echo
echo "============================================"
echo " Backend:  http://localhost:$BACKEND_PORT  (docs: /docs)"
echo " Frontend: http://localhost:$FRONTEND_PORT"
echo " Ctrl+C za zaustavljanje"
echo "============================================"
echo

wait
