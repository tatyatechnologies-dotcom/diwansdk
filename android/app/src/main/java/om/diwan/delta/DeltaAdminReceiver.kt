package om.diwan.delta

import android.app.admin.DeviceAdminReceiver

/** Device admin component. Made device owner with:
 *  adb shell dpm set-device-owner om.diwan.delta/.DeltaAdminReceiver */
class DeltaAdminReceiver : DeviceAdminReceiver()
