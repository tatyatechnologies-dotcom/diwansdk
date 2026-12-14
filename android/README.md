# Diwan Delta door panel app

This is the Android app for Diwan Delta, the 10.1 inch panel beside each meeting room door. It shows
the room's Diwan page full screen, locks the panel so people cannot leave the app, lights the ring
round the edge in the room's colour, and lets people check in with a card.

The app talks only to your own Diwan server. It has no Google Play Services, no analytics and no
third-party network libraries. The WebView's Safe Browsing lookups and usage metrics are switched off.

- Package: `om.diwan.delta`
- Android 6 (API 23) or later, target API 34. On Android 6 to 10 the server sends the panel page built for the old WebView (see `scripts/legacy/`)
- Kotlin, Gradle Kotlin DSL

## Build

You need Android Studio (Koala or later) or a JDK 17 and the Android SDK (platform 34).

The Gradle wrapper jar is not in the repository. Run this once, with Gradle 8.9 installed, to create it:

```
cd android
gradle wrapper --gradle-version 8.9
```

Android Studio does this for you when you open the `android` folder.

Then:

```
./gradlew test             # unit tests
./gradlew assembleDebug    # app/build/outputs/apk/debug/app-debug.apk
./gradlew assembleRelease  # app/build/outputs/apk/release/
```

Versions: Gradle 8.9, Android Gradle Plugin 8.5.2, Kotlin 1.9.24.

### Signing a release

Without a key, `assembleRelease` gives an unsigned APK. To sign it, create `android/keystore.properties`
(it is ignored by git):

```
storeFile=/path/to/diwan-delta.jks
storePassword=...
keyAlias=delta
keyPassword=...
```

Keep the same key for every release. Android will not install an update signed with a different key.

## Provision a panel (device owner)

The app locks the panel through Android's device owner mode. Do this once per panel, on a panel that
has just been factory reset and has no Google or other accounts added.

1. Finish the Android first-run screens without adding an account.
2. Turn on developer options and USB debugging (Settings, About, tap Build number seven times).
3. Install the app and make it device owner:

   ```
   adb install -r app-release.apk
   adb shell dpm set-device-owner om.diwan.delta/.DeltaAdminReceiver
   ```

   The second command must print `Success`. If it says there are accounts on the device, remove them
   or factory reset and try again.

4. Open the app. The setup screen appears.
5. When setup is saved, the app sets itself as the home screen, enters lock task mode, hides the
   status bar and lock screen, and starts after every boot.
6. Turn USB debugging off again when you are done, unless your support process needs it.

Without device owner the app still runs, but it cannot lock the panel. The setup screen says
"Device owner: no" in that case.

## Setup screen

On first start the setup screen asks for:

- **Server**: the Diwan server address, for example `https://diwan.example.om` or
  `https://10.0.0.5:8443`. Only the address, no path.
- **Room**: the room id, the number in `/panel/<id>` on the server.
- **Panel token**: the value of `DIWAN_PANEL_TOKEN` on the server.
- **Setup PIN**: 4 to 12 digits, chosen by the admin. It protects this screen later.
- **Certificate pin** (optional): the SHA-256 pin of the server certificate's public key, in base64.
  Get it on the server with:

  ```
  openssl x509 -in server.crt -pubkey -noout \
    | openssl pkey -pubin -outform der \
    | openssl dgst -sha256 -binary | base64
  ```

  Pin the server's own (leaf) certificate key. When you renew the certificate with a new key,
  update the pin on each panel first.
- **Private CA** (optional): paste your company CA certificate in PEM form. As device owner the app
  installs it in the panel's certificate store. Without device owner, install it in Android settings.
- **Allow http on a closed network**: off by default. Leave it off unless the panels and the server
  are on a network that nobody else can reach. With it off, the app refuses any `http://` address.
- **Use Wi-Fi** and **Use Bluetooth**: off by default; see below.

"Test connection" checks the address, the token and the room before you save.

All of this is kept in Android's encrypted shared preferences, with the key in the Android Keystore.
The setup PIN is stored only as a salted PBKDF2 hash.

To open setup again on a working panel, tap the top-left corner of the screen five times within three
seconds and enter the setup PIN. After five wrong PINs, each further wrong PIN locks the screen for
one more minute.

Setup also has two maintenance buttons when the app is device owner:

- **Leave kiosk until restart**: stops lock task and opens Android settings. A restart locks the
  panel again.
- **Hand back device**: removes the lock and gives up device owner. To lock the panel again, factory
  reset it and provision it again.

## The token

The server only answers `/api/panel/*` requests that carry the header `X-Panel-Token: <token>`.

The app opens `https://<server>/panel/<roomId>#token=<token>`. The part after `#` never leaves the
panel. The page's own script (`core.js`) moves the token into the WebView's local storage, removes it
from the address, and adds the header to every panel request. The app's own requests (card check-in
and the reachability check) add the header themselves.

To change the token, enter the new one in setup. The panel reloads with it.

## What the app allows

- The WebView may load pages and files only from the configured server address (same scheme, host
  and port). Every other address is blocked, for both page changes and files the page asks for.
- Certificate errors are never skipped.
- When a certificate pin is set, the app checks the server with its own pinned connection before it
  loads the page, and checks the page's certificate again after it loads. On a mismatch the page is
  removed and the panel shows a message.
- The page cannot ask for camera, microphone or location. Those requests are refused.

## Light ring

The page tells the app the room state through a small bridge object, `window.DiwanDevice`:

| Method | What it does |
| --- | --- |
| `setState(state)` | Sets the ring: `free`, `soon`, `checkin`, `busy`, `prep`, `closed` or `offline` |
| `version()` | App version, for example `1.0.0` |
| `uptime()` | Seconds since the app started |
| `health()` | JSON with version, build, uptime_s, last_ok_s and ring |

Colours:

| State | Ring |
| --- | --- |
| free | green #0A786B |
| soon | gold #D0B26C |
| checkin | teal #187373 |
| busy | maroon #560F12 |
| prep | gold at 35 % brightness (#493E26) |
| closed | off |
| offline | slow white pulse |

The page calls `window.DiwanDevice && DiwanDevice.setState(d.state)` when it draws the room state.

Until the vendor SDK is added, the ring changes are written to the log only. See
[vendor-sdk/README.md](vendor-sdk/README.md).

## Offline

The page keeps showing the last known state when the server stops answering, and says when it last
heard from it. The app also checks the server every 15 seconds. If 30 seconds pass with no answer,
the ring switches to the slow white pulse until the server answers again.

If the server cannot be reached when the panel starts, the app shows "Waiting for the server" and
tries again every 15 seconds.

If the WebView's page process stops, the app builds a new WebView and loads the page again. If that
happens three times in a minute, or the app itself crashes, the app restarts.

## Card check-in

The panel reads:

- 13.56 MHz cards (ISO 14443 A and B, ISO 15693, MIFARE) through Android NFC. Only the card UID is
  read.
- 125 kHz EM4100 cards from a reader that types the card number like a keyboard followed by Enter.
  The app accepts a burst of hex digits with at most 100 ms between keys, so normal typing is not
  taken as a card. The number is sent as the reader types it (upper case).

On each read the app sends:

```
POST https://<server>/api/panel/<roomId>/card
X-Panel-Token: <token>
Content-Type: application/json; charset=utf-8
Idempotency-Key: <random UUID>

{"card": "04A1B2C3D4E5F6", "tech": "nfc"}
```

`tech` is `nfc` or `rfid`. The timeout is 10 seconds.

- 200: the ring flashes teal and the page refreshes its state (`window.diwanRefresh()` if the page
  has it).
- 404 (card not known for this room), or any other failure: the ring flashes red twice.

The same NFC card held on the reader counts once every 3 seconds. The app never writes a full card
number to the log, only the last four characters.

The server side of this endpoint must be in place on your Diwan server version for check-in by card
to work.

## Off by default

- **Camera**: the app does not request the camera permission, removes it if any library adds it,
  refuses camera requests from the page, and as device owner disables the camera for the whole panel.
- **Microphone**: the same; the permission is never requested and the microphone stays muted by
  device policy.
- **Wi-Fi**: switched off unless "Use Wi-Fi" is ticked in setup. The panel is meant to use PoE
  Ethernet.
- **Bluetooth**: blocked by device policy unless "Use Bluetooth" is ticked in setup.
- **Plain http**: refused unless the admin ticks "allow http on a closed network".

### Face check-in (not built)

A later `faceCheckin` build flavour could use the camera for check-in. It is not implemented and is
not part of the default build. It would need its own build flavour that adds the camera permission,
on-device processing only, a clear sign on the door, and the client's own privacy review before use.

## Remote management

The server already sees each panel through the page's regular requests to `/api/panel/<roomId>`
(the panel's "last seen" time in the admin console). The page can read the app version and uptime
through `DiwanDevice.version()`, `DiwanDevice.uptime()` and `DiwanDevice.health()`.

To update the app, install a new APK signed with the same key, for example with
`adb install -r app-release.apk`. The app starts again by itself after the update.

## Approvals

Radio and telecoms type approval for the panel in Oman (TRA) is the client's step, done for the
hardware as delivered. This app does not change the panel's radio hardware. It switches Wi-Fi and
Bluetooth off by default and uses NFC and 125 kHz reading only.

## Project layout

```
android/
  app/src/main/java/om/diwan/delta/
    KioskActivity.kt        full screen WebView, lock task, readers, offline check
    SetupActivity.kt        first-run and admin setup
    ConfigStore.kt          encrypted settings and setup PIN
    PanelBridge.kt          window.DiwanDevice
    CardCheckin.kt          POST /api/panel/<roomId>/card
    HealthReporter.kt       uptime and last answer from the server
    KioskPolicy.kt          device owner policies
    BootReceiver.kt         start after boot and after updates
    hw/                     light ring and card reader interfaces and implementations
    net/                    origin allow-list, certificate pin, HTTP client
  app/src/test/             unit tests (plain JVM)
  vendor-sdk/README.md      adding the light ring SDK
```
