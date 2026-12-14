#!/bin/bash
# Keeps the Diwan server running on this Mac, so door panels are not left waiting for it.
#   ./scripts/mac-server/install.sh      start now, and again at every login
#   ./scripts/mac-server/uninstall.sh    stop and remove
# What it does: a launchd agent starts the server on port 8791 for the whole network, restarts it if it stops,
# and holds the Mac awake while it runs (the screen may still sleep). Output goes to data/server.log.
# It runs while this user is logged in. After a power cut the Mac must log in again; turn on automatic login
# in System Settings if the Mac should come back by itself.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
PORT="${PORT:-8791}"
LABEL="om.diwan.server"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
[ -x "$ROOT/.venv/bin/python" ] || { echo "Run ./run.sh once first, so the Python environment exists."; exit 1; }
mkdir -p "$HOME/Library/LaunchAgents" "$ROOT/data"
cat > "$PLIST" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>$LABEL</string>
  <key>WorkingDirectory</key><string>$ROOT</string>
  <key>ProgramArguments</key><array>
    <string>/usr/bin/caffeinate</string><string>-is</string>
    <string>$ROOT/.venv/bin/python</string><string>-m</string><string>uvicorn</string><string>diwan.main:app</string>
    <string>--host</string><string>0.0.0.0</string><string>--port</string><string>$PORT</string>
  </array>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>ThrottleInterval</key><integer>5</integer>
  <key>StandardOutPath</key><string>$ROOT/data/server.log</string>
  <key>StandardErrorPath</key><string>$ROOT/data/server.log</string>
</dict></plist>
PLIST
launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
launchctl bootstrap "gui/$(id -u)" "$PLIST"
echo "Diwan now runs on port $PORT and starts again at login. Address for panels: http://$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || echo this-mac):$PORT"
