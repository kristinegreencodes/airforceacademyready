# Air Force Academy Ready ✈️

An Android app that turns the road to the **U.S. Air Force Academy** into a
step-by-step checklist, from **6th grade to Basic Cadet Training**.

Check off a target and the app leads you straight to the **next target**.

## What's inside

- **Mission** (home): the big **Next Target** card with a *Mark Complete*
  button, overall progress, the current grade's progress, what's up next, and
  the key dates (application opens, graduation, Basic Cadet Training) worked
  out from your son's grade.
- **Roadmap**: all 123 targets, grade by grade (6th–12th). Checking off the
  current target scrolls to the next one, highlights it, and opens its
  details. Finishing a whole grade shows a *Phase Complete* celebration.
- **Categories**: the same targets sorted into seven areas, each with its own
  checklist and "next target":

  | Category | What it covers |
  | --- | --- |
  | 📚 Academics | Grades, the math path to Calculus, lab sciences, language, SAT/ACT |
  | 💪 Physical Fitness | Team sports, swimming, and the six-event Candidate Fitness Assessment |
  | 🎖️ Leadership & Activities | Scouts, Civil Air Patrol, JROTC, clubs, jobs, Boys State |
  | 🛡️ Character & Honor | Core Values, Honor Code, volunteering, a clean record |
  | ✈️ Aviation & STEM | Flight, rockets, robotics, coding, Young Eagles flights |
  | 🩺 Health & Medical | Checkups, vision, sleep, nutrition, DoDMERB records |
  | 📝 Admissions Steps | Research, nominations, Summer Seminar, application, appointment |

- **Library**: 63 videos, books, free courses, practice tests, and websites
  for teaching at home, filterable by type, by category, and "for parents".
  Each target on the roadmap also links to the materials for it.
- **Settings**: your son's name and grade. The grade moves up automatically
  every August.

Progress is saved on the phone and included in Android's automatic backup.

## Install on an Android phone

1. Get **AirForceAcademyReady-release.apk** onto the phone, either:
   - from the repository's [Releases](../../releases) page, opened on the phone
     (see "Publishing a release" below), or
   - from the latest [Build APK run](../../actions/workflows/build-apk.yml)
     under **Artifacts** (sign in to GitHub; it downloads as a .zip to unzip).
2. Open the downloaded file. If Android asks, allow your browser or Files app
   to **install unknown apps**, then tap **Install**.
3. Open **Air Force Academy Ready**, tap ⚙, and enter your son's name and grade.

To update later, install the newer APK over the old one. Your checkmarks stay.

## Build it yourself

Requires JDK 17+ and the Android SDK (API 35).

```bash
./gradlew assembleRelease
```

The APK is written to `app/build/outputs/apk/release/AirForceAcademyReady-release.apk`.
Run the tests with `./gradlew testDebugUnitTest`.

Every push to `main` also builds the APK with GitHub Actions.

### Publishing a release

On GitHub, open **Releases → Draft a new release**, type a new tag such as
`v1.0.0`, and click **Publish release**. The *Build APK* workflow then builds
the app and attaches `AirForceAcademyReady-release.apk` to that release in a
few minutes, so it can be downloaded straight from a phone. For an update,
raise `versionCode` and `versionName` in `app/build.gradle.kts` first.

### About signing

The APK is signed with `keystore/debug.keystore`, a shared debug-style key
whose password is public (`android`). It lets an APK built anywhere install as
an update without losing progress. That is fine for installing on your own
phones, but if you ever publish to Google Play, create a private upload key
instead.

## Math Lift-Off: 6th grade math for Windows and Android

The [`windows-math-app`](windows-math-app/) folder holds **Math Lift-Off**, a
Windows app with 79 hands-on 6th grade math lessons (whole numbers through
fractions, decimals, algebra, probability, data, geometry and measurement).
Download the installer from the latest
[Build Windows math app run](../../actions/workflows/build-windows-app.yml)
under **Artifacts**, or from a release. See its
[README](windows-math-app/README.md) for details.

The same lessons come as an Android app in
[`android-math-app`](android-math-app/): download the APK from the latest
[Build Android math app run](../../actions/workflows/build-math-apk.yml)
under **Artifacts**, or from a release. Its
[README](android-math-app/README.md) explains how to install it.

## Disclaimer

This is an independent family planning tool. It is not affiliated with or
endorsed by the U.S. Air Force Academy or the Department of the Air Force.
Requirements and dates change, so always confirm at
[academyadmissions.com](https://www.academyadmissions.com) and with your
Admissions Liaison Officer. Fitness goals in the app are suggestions, not
official standards.
