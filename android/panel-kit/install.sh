#!/bin/bash
# Installs the Diwan Delta app on a door panel plugged in by USB, and locks the panel to it.
# Run from this folder:   ./install.sh
# Do this on a panel that has just been factory reset, with no account added and USB debugging on.
set -u
cd "$(dirname "$0")"
APK="diwan-delta.apk"
PKG="om.diwan.delta"

ADB="$(command -v adb || true)"
for p in /opt/homebrew/share/android-commandlinetools/platform-tools/adb "$HOME/Library/Android/sdk/platform-tools/adb"; do
  [ -z "$ADB" ] && [ -x "$p" ] && ADB="$p"
done
[ -z "$ADB" ] && { echo "adb was not found. Install Android platform-tools, then run this again."; exit 1; }
[ -f "$APK" ] || { echo "$APK is missing from this folder."; exit 1; }

echo "Waiting for the panel. Plug it in by USB and accept the 'Allow USB debugging' question on its screen."
"$ADB" wait-for-device
COUNT=$("$ADB" devices | grep -c "device$")
[ "$COUNT" -eq 1 ] || { echo "Found $COUNT devices. Plug in one panel at a time."; exit 1; }
echo "Panel: $("$ADB" shell getprop ro.product.model | tr -d '\r'), Android $("$ADB" shell getprop ro.build.version.release | tr -d '\r')"
SDK=$("$ADB" shell getprop ro.build.version.sdk | tr -d '\r')
[ "$SDK" -ge 23 ] || { echo "This panel runs Android API $SDK. The app needs Android 6 (API 23) or later."; exit 1; }
[ "$SDK" -lt 30 ] && [ -f diwan-delta-android6.apk ] && APK="diwan-delta-android6.apk"

echo "Installing the app..."
"$ADB" install -r "$APK" || { echo "Install failed."; exit 1; }

echo "Making the app the device owner, so it can lock the panel..."
OUT=$("$ADB" shell dpm set-device-owner "$PKG/.DeltaAdminReceiver" 2>&1)
echo "$OUT"
if echo "$OUT" | grep -q "Success"; then
  echo "Device owner: yes."
elif "$ADB" shell dpm list-owners 2>/dev/null | grep -q "$PKG"; then
  echo "Device owner: yes (it was already set)."
else
  echo "Device owner was NOT set. The app will run but cannot lock the panel."
  echo "Remove every account from the panel, or factory reset it, and run this again."
fi

echo "Starting the app..."
"$ADB" shell monkey -p "$PKG" -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1
echo
echo "Now, on the panel's setup screen, enter: server address, room id, panel token and a setup PIN."
echo "Press Test connection, then Save. Turn USB debugging off afterwards."
