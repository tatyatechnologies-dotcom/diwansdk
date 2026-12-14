#!/bin/bash
# Stops the Diwan server agent and removes it. The data and the code are left alone.
LABEL="om.diwan.server"
launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
rm -f "$HOME/Library/LaunchAgents/$LABEL.plist"
echo "The Diwan server agent is removed."
