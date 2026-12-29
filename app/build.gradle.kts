plugins { id("com.android.application"); id("org.jetbrains.kotlin.android") }
android {
    namespace = "app.unecho"
    compileSdk = 36
    defaultConfig { applicationId = "app.unecho"; minSdk = 29; targetSdk = 36; versionCode = 1; versionName = "1.7.0" }
    val store = System.getenv("KEYSTORE_FILE")
    if (store != null) signingConfigs.create("release") {
        storeFile = file(store); storePassword = System.getenv("KEYSTORE_PASSWORD")
        keyAlias = "unecho"; keyPassword = System.getenv("KEYSTORE_PASSWORD")
    }
    buildTypes.getByName("release") {
        isMinifyEnabled = true; isShrinkResources = true
        proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"))
        signingConfig = signingConfigs.getByName(if (store != null) "release" else "debug")
    }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
}
kotlin { jvmToolchain(17) }
dependencies { implementation("androidx.webkit:webkit:1.14.0") }
