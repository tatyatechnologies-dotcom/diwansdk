#!/usr/bin/env bash
# Start Diwan on http://localhost:8000 . Pass --reset to reseed the demo data.
# The first run finds a Python 3.11 or newer, makes .venv and installs what Diwan needs.
set -euo pipefail
cd "$(dirname "$0")"

if [[ ! -x .venv/bin/python ]]; then
  PY=""
  for c in python3.15 python3.14 python3.13 python3.12 python3.11 python3; do
    if command -v "$c" >/dev/null 2>&1 && "$c" -c 'import sys; sys.exit(sys.version_info < (3, 11))' 2>/dev/null; then
      PY="$c"; break
    fi
  done
  if [[ -z "$PY" ]]; then
    echo "Diwan needs Python 3.11 or newer. Install it from python.org, then run ./run.sh again." >&2
    exit 1
  fi
  echo "Setting up with $($PY --version)..."
  "$PY" -m venv .venv
fi

# install or update the libraries when requirements.txt changes
if [[ ! -f .venv/.installed ]] || [[ requirements.txt -nt .venv/.installed ]]; then
  .venv/bin/python -m pip install -q --upgrade pip
  .venv/bin/python -m pip install -q -r requirements.txt
  touch .venv/.installed
fi

PORT="${PORT:-8000}"
while lsof -nP -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; do PORT=$((PORT + 1)); done

if [[ "${1:-}" == "--reset" ]]; then .venv/bin/python -m diwan.db; fi
echo "Diwan is starting on http://localhost:$PORT"
exec .venv/bin/python -m uvicorn diwan.main:app --host "${HOST:-0.0.0.0}" --port "$PORT"
