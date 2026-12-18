# Math Lift-Off 🚀 (6th grade math for Windows)

A Windows app that teaches **6th grade math** the hands-on way: one idea at a
time, with pictures, things to drag and click, and instant feedback on every
answer. Practice questions are made fresh each time, so practice never runs out.

There is also an **Android version** with the same lessons: see
[android-math-app](../android-math-app/README.md).

## What's inside

**15 units, 79 lessons**, in the same order as the chapters of the 6th grade
*Catch-Up Math* workbook:

| # | Unit | Lessons |
| --- | --- | --- |
| 1 | Whole Numbers | place value, rounding, millions, comparing, factors, GCF, multiples, LCM, integers, primes |
| 2 | Addition | regrouping, estimating |
| 3 | Subtraction | regrouping, zeros, estimating |
| 4 | Multiplication | area models, the standard algorithm, 2-digit numbers, tens, order of operations |
| 5 | Division | sharing, long division, remainders, the mean |
| 6 | Fractions | equivalent, comparing, improper and mixed, adding and subtracting |
| 7 | Decimals | thousandths, operations, powers of 10, percents |
| 8 | Algebra | equal expressions, variables, the coordinate plane |
| 9 | Probability | chance, outcomes, fair and unfair games |
| 10 | Data | tables, two-way tables, dot plots, line graphs |
| 11 | Length | metric and customary units, reading rulers |
| 12 | Shapes | polygons, quadrilaterals, lines, triangles |
| 13 | Area | square units, rectangles, composite shapes, triangles |
| 14 | Volume | unit cubes, cubic units, l × w × h |
| 15 | Position | coordinate maps, shapes and distance on a grid |

How it works:

- **Lessons** explain one step at a time, then end with practice questions
  and a quick *self check* (got it / need practice / don't get it yet).
- **Hands-on tools**: number lines, fraction bars, area grids, a spinner to
  spin, coordinate planes to click, dot plots to build, cubes to stack, and
  more.
- **Kind feedback**: a wrong answer gets a hint and a second try; the second
  time, the app shows the answer and explains it.
- **Practice tab**: a *Daily Mix* of past lessons and a "good to review" list.
- **Unit challenges**: score 80% to earn the unit's 🏆.
- **Progress tab**: stars, scores and how the student felt about each lesson.
- XP, levels, a daily goal and a day streak keep it fun.
- 🔊 **Read aloud** (uses Windows' built-in voices) and a **large text** option.

Progress is saved on the computer, per Windows user. Nothing is sent online.

Keyboard: **Enter** checks and continues, **1–6** pick an answer, **Esc**
leaves a lesson, **F11** full screen, **Ctrl +/−** zoom.

## Install on Windows

1. Download **MathLiftOff-Setup-1.0.0.exe**, either:
   - from the repository's [Releases](../../../releases) page (when a release
     has been published), or
   - from the latest [Build Windows math app run](../../../actions/workflows/build-windows-app.yml)
     under **Artifacts** (sign in to GitHub; it downloads as a .zip, so
     unzip it first).
2. Double-click the installer. Windows may say **"Windows protected your
   PC"** because the app isn't signed by a paid certificate: click
   **More info → Run anyway**.
3. It installs in a few seconds, no admin password needed, and puts
   **Math Lift-Off** on the desktop and in the Start menu.

To update, run a newer installer; progress is kept. To remove it, use
**Settings → Apps → Installed apps → Math Lift-Off → Uninstall**.

## Build it yourself

Requires Node.js 22.

```bash
npm ci
npm start          # run the app
npm test           # check every lesson and 250 versions of every practice question
npm run dist       # build the installer into release/
```

`npm run dist` works best on Windows. On Linux or macOS it needs
[Wine](https://www.winehq.org/). Every push that changes this folder also
builds the installer on GitHub Actions (on a Windows machine), and
publishing a release attaches the installer to it.

`npm run test:ui` clicks through every lesson, practice set and challenge in
a real browser and fails on any error. It needs Playwright with Chromium.

### Project layout

- `electron/` – the window (`main.js`) and a tiny preload script
- `src/main.js` – starts the app and switches between pages
- `src/ui/` – pages, the lesson player, pictures (`visuals.js`) and
  hands-on tools (`widgets.js`)
- `src/content/` – the lessons, one file per unit. Each lesson has written
  `steps` and `practice` generators that make new questions from a seed.
- `src/lib/` – answer checking, math helpers, saving progress, sounds
- `test/` – content and logic tests

The same `dist/` build is packed into the Android app in
`../android-math-app`, so lessons only need writing once. The pages adapt to
phone screens and touch on their own.

## About the content

The units and topics follow the chapters of *Catch-Up Math, Grade 6*
(Teacher Created Materials). All lesson text, examples, pictures and
practice questions in this app are original; the workbook itself is not
included. The app is not affiliated with or endorsed by its publisher.

The Nunito font is used under the SIL Open Font License (see
`dist/fonts/Nunito-LICENSE.txt` after a build).
