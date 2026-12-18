plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// The lessons are the same web app the Windows version uses. Build it first:
//   cd ../windows-math-app && npm ci && npm run build
val webAppDir = rootProject.file("../windows-math-app/dist")

android {
    namespace = "com.airforceacademyready.mathliftoff"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.airforceacademyready.mathliftoff"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
    }

    // The same shared signing key as the main Android app (a debug-style key,
    // not a secret), so an APK built anywhere installs as an update over the
    // previous one without losing saved progress.
    signingConfigs {
        create("shared") {
            storeFile = rootProject.file("../keystore/debug.keystore")
            storePassword = "android"
            keyAlias = "androiddebugkey"
            keyPassword = "android"
        }
    }

    buildTypes {
        debug {
            signingConfig = signingConfigs.getByName("shared")
        }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro",
            )
            signingConfig = signingConfigs.getByName("shared")
        }
    }

    sourceSets {
        getByName("main") {
            assets.srcDir(webAppDir)
        }
    }

    androidResources {
        // icon.png is the Windows window icon; the phone uses the launcher icon.
        ignoreAssetsPattern = "!.svn:!.git:!.ds_store:!*.scc:.*:<dir>_*:!CVS:!thumbs.db:!picasa.ini:!*~:!icon.png"
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}

base {
    archivesName.set("MathLiftOff")
}

val checkWebApp by tasks.registering {
    description = "Fails early with a clear message if the lessons have not been built."
    val index = File(webAppDir, "index.html")
    doLast {
        if (!index.exists()) {
            throw GradleException(
                "The lessons are missing. Build them first: cd windows-math-app && npm ci && npm run build",
            )
        }
    }
}
tasks.named("preBuild") { dependsOn(checkWebApp) }

dependencies {
    implementation("androidx.activity:activity-ktx:1.9.3")
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.webkit:webkit:1.12.1")
}
