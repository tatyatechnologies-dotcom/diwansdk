# Vendor SDK drop-in

The light ring round the panel edge is driven by the panel maker's SDK. That SDK is not in this
repository yet, so the app ships with `LogLightRing`, which only writes ring changes to the log.
The app builds and runs without the SDK.

## What to do when the SDK arrives

1. Copy the SDK file (for example `ledsdk.aar`) into `android/app/libs/`. The app module already
   picks up every `.aar` and `.jar` in that folder. Nothing is downloaded.

2. Open `app/src/main/java/om/diwan/delta/hw/VendorLightRing.kt` and replace each
   `TODO(vendor-sdk)` with the SDK call:
   - `init`: open or bind the LED service.
   - `steady(rgb)`: set every ring LED to the colour. `rgb` is `0xRRGGBB`.
   - `pulse(rgb, periodMs)`: start the SDK breathing effect. If the SDK has none, step the
     brightness from a `Handler` every 50 ms with `RingColors.dim(rgb, percent)`.
   - `off()`: switch the LEDs off.
   - `release()`: close or unbind the service.

   Call the SDK classes directly. Do not use reflection.

3. Turn the flag on, either in `android/gradle.properties`:

   ```
   deltaVendorSdk=true
   ```

   or for one build:

   ```
   ./gradlew assembleRelease -PdeltaVendorSdk=true
   ```

   This sets `BuildConfig.USE_VENDOR_SDK`, and `KioskActivity.createLightRing()` then uses
   `VendorLightRing` instead of `LogLightRing`.

4. If the release build fails at the shrink step, add a keep rule for the SDK package to
   `app/proguard-rules.pro` (there is a commented example).

5. If the SDK needs extra permissions or a `<uses-library>` entry, add them to
   `app/src/main/AndroidManifest.xml`. Do not add camera or microphone permissions.

## Card readers

The 13.56 MHz reader works through standard Android NFC (`AndroidNfcReader`) and the 125 kHz reader
through keyboard input (`KeyboardWedgeRfidReader`), so neither needs the SDK. If the 125 kHz reader
on the shipped panels turns out to need an SDK call instead of keyboard input, write a new class that
implements `hw/CardReader` and start it in `KioskActivity` next to the other two.

## Do not

- Do not commit the SDK file if its licence does not allow it. `app/libs/` can be filled at build time.
- Do not name the panel maker in code, comments or documentation. The product is Diwan Delta.
