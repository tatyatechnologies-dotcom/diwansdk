# The page calls these through window.DiwanDevice; keep them and their names.
-keepattributes *Annotation*
-keepclassmembers class om.diwan.delta.PanelBridge {
    @android.webkit.JavascriptInterface <methods>;
}

# EncryptedSharedPreferences uses Tink, which refers to annotation classes that are not shipped.
-dontwarn com.google.errorprone.annotations.**
-dontwarn javax.annotation.**
-dontwarn com.google.api.client.**
-dontwarn org.joda.time.**

# Vendor SDK classes, once the .aar is added. Adjust to the package the vendor gives you.
# -keep class vendor.sdk.package.** { *; }
