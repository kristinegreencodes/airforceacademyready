# Math Lift-Off for Android 🚀 (6th grade math)

The Android version of [Math Lift-Off](../windows-math-app/README.md): the
same **15 units and 79 hands-on lessons** as the Windows app, made for phones
and tablets. Tap to answer, drag or tap to sort, and a tab bar at the bottom
switches between **Learn**, **Practice**, **Progress** and **Settings**.

- Works offline: every lesson is inside the app and nothing is sent online.
- Progress is saved on the phone. Installing a newer APK keeps it.
- 🔊 Read aloud uses the phone's own text-to-speech voice.
- The **Back** button closes a pop-up or leaves a lesson (it asks first, so
  answers aren't lost by accident). On the home screen it closes the app.
- Needs Android 8.0 or newer. The APK is well under 1 MB.

## Install on an Android phone or tablet

1. Download **MathLiftOff-release.apk** on the phone, either:
   - from the repository's [Releases](../../../releases) page (when a release
     has been published), or
   - from the latest [Build Android math app run](../../../actions/workflows/build-math-apk.yml)
     under **Artifacts** (sign in to GitHub; it downloads as a .zip, so
     unzip it first, for example with the **Files** app).
2. Open the APK. Android asks whether to allow installs from this source
   (your browser or Files app): turn on **Allow from this source**, go back
   and tap **Install**.
3. If **Google Play Protect** warns about an unknown app, tap
   **More details → Install anyway**. The warning is shown for any app that
   doesn't come from the Play Store.
4. Open **Math Lift-Off** from the home screen or app drawer.

To remove it, press and hold the app icon and tap **Uninstall**.

## Build it yourself

Requires Node.js 22, JDK 17 or newer and the Android SDK (platform 35).

```bash
cd windows-math-app
npm ci
npm run build
cd ..
./gradlew -p android-math-app assembleRelease
```

The APK is written to `android-math-app/app/build/outputs/apk/release/`.
Every push that changes the lessons or this folder also builds the APK on
GitHub Actions, and publishing a release attaches it.

The APK is signed with the repository's shared key (`keystore/`), the same
as the main Air Force Academy Ready app, so a newer build installs over an
older one wherever it was built.

## How it works

The app is a small Kotlin shell (`app/src/main/java/.../MainActivity.kt`)
around a WebView. The lessons are the web app in `../windows-math-app`
(built into its `dist/` folder), packed into the APK's assets and served from
a secure local address, so nothing is downloaded. The shell adds what a web
page can't do on its own: Android's text-to-speech for read-aloud, the Back
button, and keeping the lessons clear of the status bar and camera cut-out.
