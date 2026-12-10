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
if [ ! -x "$VENV_BIN/fastapi" ] && [ ! -f "$VENV_BIN/fastapi.exe" ]; then
  echo ">> Instaliram backend ovisnosti..."
  "$VENV_BIN/python" -m pip install -q --upgrade pip
  "$VENV_BIN/python" -m pip install -q -r requirements-dev.txt
fi
[ -f .env ] || { cp .env.example .env; echo ">> Stvorena backend/.env (popuni Supabase podatke)"; }

# --- Frontend priprema ---
cd "$FRONTEND"
if [ ! -d node_modules ]; then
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
