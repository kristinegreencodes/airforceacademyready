// Walks through every lesson, practice set, unit challenge and the daily mix in a
// real browser, answering each question with the built-in test hook, and fails if
// any step errors or a correct answer is marked wrong.
//
// Needs Playwright with Chromium (npm i -D playwright && npx playwright install chromium).
// Usage: npm run test:ui            (optional: SHOTS=folder to save a screenshot of each lesson)
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const shots = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null;
if (shots) fs.mkdirSync(shots, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 820 } });
const problems = [];
page.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
page.on('console', (m) => { if (m.type() === 'error') problems.push(`console error: ${m.text()}`); });

await page.goto(pathToFileURL(path.join(root, 'dist', 'index.html')).href);
await page.fill('.text-input.big', 'Tester');
await page.click('.onboard-card .btn-primary');
await page.waitForSelector('.unit-card');

const state = () => page.evaluate(() => document.querySelector('.player')?.__state());

async function walk(label, start, { shotName } = {}) {
  await page.evaluate(start);
  await page.waitForSelector('.player');
  let shotTaken = false;
  for (let guard = 0; guard < 200; guard++) {
    const st = await state();
    if (!st) { problems.push(`${label}: player disappeared`); return; }
    if (st.phase === 'done') break;
    if (st.phase === 'answer') {
      if (shots && shotName && !shotTaken && st.type !== 'learn' && st.type !== 'selfcheck') {
        await page.waitForTimeout(700); // let the card finish fading in
        await page.screenshot({ path: path.join(shots, shotName + '.png') });
        shotTaken = true;
      }
      await page.evaluate(() => document.querySelector('.player').__solve());
    }
    // the button pauses briefly after feedback appears, so wait for it
    const enabled = await page.waitForFunction(() => !document.querySelector('.btn-main').disabled, null, { timeout: 2000, polling: 30 }).then(() => true, () => false);
    if (!enabled) { problems.push(`${label}: step ${st.idx + 1} (${st.type}) could not be answered`); return; }
    await page.evaluate(() => document.querySelector('.btn-main').click());
    const after = await state();
    if (after.phase === 'feedback-wrong' || after.phase === 'feedback-final') {
      const text = await page.$eval('.stage', (s) => s.innerText.slice(0, 200));
      problems.push(`${label}: step ${st.idx + 1} (${st.type}) correct answer marked wrong: ${text.replace(/\s+/g, ' ')}`);
      return;
    }
  }
  const final = await state();
  if (final.phase !== 'done') problems.push(`${label}: never reached the results screen`);
  await page.evaluate(() => document.querySelector('.res-actions .btn-primary').click());
  await page.waitForSelector('.player', { state: 'detached' });
}

const lessons = await page.evaluate(() => window.__app.UNITS.flatMap((u) => u.lessons.map((l) => ({ unit: u.id, id: l.id }))));
const units = await page.evaluate(() => window.__app.UNITS.map((u) => u.id));
let count = 0;
for (const l of lessons) {
  await walk(`lesson ${l.id}`, `window.__app.ctx.startLesson(${JSON.stringify(l.id)})`, { shotName: l.id }).catch((e) => problems.push(`lesson ${l.id}: ${e.message}`));
  await walk(`practice ${l.id}`, `window.__app.ctx.startPractice(${JSON.stringify(l.id)})`).catch((e) => problems.push(`practice ${l.id}: ${e.message}`));
  count += 2;
}
for (const u of units) {
  await walk(`challenge ${u}`, `window.__app.ctx.startChallenge(${JSON.stringify(u)})`).catch((e) => problems.push(`challenge ${u}: ${e.message}`));
  count++;
}
await walk('daily mix', 'window.__app.ctx.startMix()').catch((e) => problems.push(`daily mix: ${e.message}`));
count++;

// visit every page
for (const route of ['learn', 'practice', 'progress', 'settings']) {
  await page.evaluate((r) => window.__app.go(r), route);
  await page.waitForTimeout(150);
  if (shots) await page.screenshot({ path: path.join(shots, `page-${route}.png`), fullPage: true });
}
for (const u of units) {
  await page.evaluate((id) => window.__app.go('unit', { id }), u);
  await page.waitForTimeout(80);
}

await browser.close();
console.log(`Walked ${count} sessions (${lessons.length} lessons, ${units.length} challenges).`);
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('UI check passed: no errors.');
