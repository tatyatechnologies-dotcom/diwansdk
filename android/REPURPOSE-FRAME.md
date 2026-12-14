# Diwan Delta on an Android 6 photo frame

A cheap 10.1 inch photo frame (1280 x 800, Rockchip, Android 6.0.1, Chrome 44 WebView) now runs the
Diwan Delta app as a door panel. These notes say what was needed and what the limits are.

## What makes it work

- **The app** installs on Android 6 (API 23) and later. Build it with `./gradlew assembleDebug`.
- **The panel page** for old WebViews is `diwan/templates/panel_legacy.html` with the files in
  `diwan/static/legacy/`. The server sends it by itself to any Chrome older than 80; `?legacy=1` forces
  it and `?legacy=0` turns it off. The two files are built from the normal panel script by
  `scripts/legacy/` (`npm install`, then `npm run build`). Build again after changing `core.js`,
  `panel.js` or anything in that folder, and restart the server so panels pick up the new files.
- **The look** is the same as the main panel: host, walk-in through the door, meeting card, sheets and
  Arabic. There is no blur, and the door scene is a little shorter, because of the old chip.

## Putting it on a frame

1. On the frame turn on ADB access (in its own settings, under About) and plug it into the Mac with a
   USB cable that carries data.
2. `cd android/panel-kit && ./install.sh`. The script installs the app and makes it device owner.
3. On the setup screen enter the server address, the room id, the panel token and a setup PIN. Tick
   "Allow http" for a plain http server and "Use Wi-Fi" when the frame is on Wi-Fi.

Two more switches on the setup screen:

- **Screen saver: show the host** in place of the photographs.
- **Demo: swipe with two fingers** left or right to show the panel in burgundy, green and gold. It
  changes the look only and goes back after 30 seconds. Leave it off at a real door.

To open setup later, tap the top left corner five times and enter the setup PIN.

## Standalone demo, with no server

Tick "Standalone demo" on the setup screen and the panel needs no server and no Wi-Fi. The page, its
fonts and pictures are inside the app, and a sample day (a meeting every two hours in one room) is kept
on the panel itself. Walk-in, check-in, extend and end early all work; nothing is sent anywhere, and
the QR code is left out because there is no server to check in against. Untick it to attach the panel
to a real server again.

The files come from `scripts/legacy/build.mjs`, which writes them to
`android/app/src/main/assets/standalone/` (not kept in git). Run that build before building the app.

A frame with no battery clock starts at 1970 when it has no network. The standalone panel then carries
on from the last time it knew, so its clock is close but not exact until the frame sees a network.

## Limits found on this frame

- **The device owner lock does not survive a restart.** The frame's firmware rewrites its list of
  device admins at every start and drops the app. The app then holds the screen itself: it is the home
  screen, it closes the system panels, and it comes back to the front when something covers it. That
  is weaker than Android's lock task.
- **Other apps cannot be switched off** from the USB link; the firmware refuses.
- **No card reader and no light ring**, so those parts of the app do nothing here.
- **The clock** comes from the network after each start; the frame has no battery clock.

## The server

Panels need the server reachable all the time. On a Mac, `scripts/mac-server/install.sh` keeps Diwan
running on port 8791, restarts it if it stops, starts it at login and holds the Mac awake.
`scripts/mac-server/uninstall.sh` removes it.

When the server cannot be reached the panel keeps the last known state, says the connection is lost,
and carries on by itself when the server is back.

Give the server a fixed address on the network (a reservation on the router). Android 6 cannot look up
`.local` names, so the frame is set up with the server's number address.
