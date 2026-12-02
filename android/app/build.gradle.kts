import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// Switch from the logging light ring to the vendor one: -PdeltaVendorSdk=true or gradle.properties.
val useVendorSdk: Boolean = (project.findProperty("deltaVendorSdk") as String?)?.toBoolean() ?: false

// Optional release signing. Create android/keystore.properties (not committed) with
// storeFile, storePassword, keyAlias, keyPassword. Without it, assembleRelease gives an unsigned APK.
val keystoreFile = rootProject.file("keystore.properties")
val keystoreProps = Properties().apply {
    if (keystoreFile.exists()) keystoreFile.inputStream().use { load(it) }
}

android {
    namespace = "om.diwan.delta"
    compileSdk = 34

    defaultConfig {
        applicationId = "om.diwan.delta"
        minSdk = 30
        targetSdk = 34
        versionCode = 1
        versionName = "1.0.0"
        buildConfigField("boolean", "USE_VENDOR_SDK", useVendorSdk.toString())
    }

    signingConfigs {
        if (keystoreFile.exists()) {
            create("release") {
                storeFile = rootProject.file(keystoreProps.getProperty("storeFile"))
                storePassword = keystoreProps.getProperty("storePassword")
                keyAlias = keystoreProps.getProperty("keyAlias")
                keyPassword = keystoreProps.getProperty("keyPassword")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            if (keystoreFile.exists()) {
                signingConfig = signingConfigs.getByName("release")
            }
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        buildConfig = true
    }

    testOptions {
        unitTests.isReturnDefaultValues = true
    }
}

dependencies {
    // Encrypted storage for the server URL, room, token and setup PIN. AndroidX only, no network use.
    implementation("androidx.security:security-crypto:1.1.0-alpha06")

    // The vendor SDK .aar goes in app/libs/. Nothing is downloaded for it.
    implementation(fileTree(mapOf("dir" to "libs", "include" to listOf("*.aar", "*.jar"))))

    testImplementation("junit:junit:4.13.2")
}
