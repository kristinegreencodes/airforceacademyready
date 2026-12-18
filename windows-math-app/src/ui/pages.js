// The app's pages: Learn (units and lesson paths), Practice, Progress and Settings.
import { h, s, fmt, isTouch } from '../lib/util.js';
import { richHtml } from '../lib/text.js';
import { store, levelInfo } from '../lib/store.js';
import { sfx, voice } from '../lib/sound.js';
import { UNITS, ALL_LESSONS, findLesson } from '../content/index.js';
import { unitIcon, logo } from './icons.js';
import { modal } from './modal.js';

const SELF = { got: ['😀', 'Got it'], help: ['🤔', 'Needs practice'], lost: ['😕', 'Doesn’t get it yet'] };

// ---------------- helpers ----------------
function unitProgress(unit) {
  const s0 = store.get();
  const done = unit.lessons.filter((l) => s0.lessons[l.id]?.done).length;
  return { done, total: unit.lessons.length, pct: done / unit.lessons.length };
}

export function nextLessonId() {
  const s0 = store.get();
  if (s0.lastLesson) {
    const found = ALL_LESSONS.findIndex((l) => l.lesson.id === s0.lastLesson);
    for (let i = found + 1; i < ALL_LESSONS.length; i++) if (!s0.lessons[ALL_LESSONS[i].lesson.id]?.done) return ALL_LESSONS[i].lesson.id;
  }
  const first = ALL_LESSONS.find((l) => !s0.lessons[l.lesson.id]?.done);
  return first ? first.lesson.id : null;
}

function ring(pct, color, size = 64, stroke = 8, inner) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const svg = s('svg', { viewBox: `0 0 ${size} ${size}`, width: size, height: size, class: 'ring' },
    s('circle', { cx: size / 2, cy: size / 2, r, fill: 'none', stroke: '#ECE8DE', 'stroke-width': stroke }),
    pct > 0 ? s('circle', { cx: size / 2, cy: size / 2, r, fill: 'none', stroke: color, 'stroke-width': stroke, 'stroke-linecap': 'round', 'stroke-dasharray': `${c * Math.min(1, pct)} ${c}`, transform: `rotate(-90 ${size / 2} ${size / 2})` }) : null);
  return h('div', { class: 'ring-wrap', style: { width: size + 'px', height: size + 'px' } }, svg, inner ? h('div', { class: 'ring-inner' }, inner) : null);
}

function starsEl(n, total = 3) {
  return h('span', { class: 'stars' }, [...Array(total)].map((_, i) => h('span', { class: i < n ? 'on' : '' }, '★')));
}

function greeting() {
  const hr = new Date().getHours();
  return hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
}

// ---------------- shell ----------------
export function renderShell(app, route, ctx) {
  const s0 = store.get();
  const lv = levelInfo(s0.xp);
  const tab = (name, label) => h('button', { class: 'nav-tab' + (route.name === name || (name === 'learn' && route.name === 'unit') ? ' active' : ''), onClick: () => ctx.go(name) }, label);
  const nav = h('header', { class: 'topnav' },
    h('div', { class: 'brand', onClick: () => ctx.go('learn') }, logo(34), h('span', null, 'Math Lift-Off'), h('span', { class: 'brand-grade' }, 'Grade 6')),
    h('nav', { class: 'nav-tabs' }, tab('learn', 'Learn'), tab('practice', 'Practice'), tab('progress', 'Progress'), tab('settings', 'Settings')),
    h('div', { class: 'nav-stats' },
      h('div', { class: 'nav-stat', title: 'Day streak: do a lesson every day to keep it going' }, h('span', { class: 'flame' + (store.currentStreak() ? ' lit' : '') }, '🔥'), String(store.currentStreak())),
      h('div', { class: 'nav-stat', title: `Level ${lv.level}: ${lv.into}/${lv.need} XP to the next level` }, h('span', null, '⚡'), fmt(s0.xp)),
      h('div', { class: 'nav-level', title: `${lv.need - lv.into} XP to level ${lv.level + 1}` }, `Lv ${lv.level}`)));
  const main = h('main', { class: 'page' });
  app.replaceChildren(h('div', { class: 'shell' }, nav, main));
  const pages = { learn: learnPage, unit: unitPage, practice: practicePage, progress: progressPage, settings: settingsPage };
  (pages[route.name] || learnPage)(main, route, ctx);
}

// ---------------- Learn ----------------
function learnPage(main, route, ctx) {
  const s0 = store.get();
  const goal = s0.settings.dailyGoal;
  const today = store.todayXp();
  const nextId = nextLessonId();
  const next = nextId ? findLesson(nextId) : null;

  const hero = next
    ? h('div', { class: 'hero card', style: { '--accent': next.unit.color } },
        h('div', { class: 'hero-icon' }, unitIcon(next.unit.id, '#fff', 64, next.unit.color)),
        h('div', { class: 'hero-body' },
          h('div', { class: 'hero-kicker' }, Object.keys(s0.lessons).length ? 'Up next' : 'Start here'),
          h('div', { class: 'hero-title' }, next.lesson.title),
          h('div', { class: 'hero-sub' }, `Unit ${next.unit.number} · ${next.unit.title}`),
          h('div', { class: 'hero-blurb', html: richHtml(next.lesson.blurb || '') })),
        h('button', { class: 'btn btn-white btn-lg', onClick: () => ctx.startLesson(nextId) }, Object.keys(s0.lessons).length ? 'Continue' : 'Start learning'))
    : h('div', { class: 'hero card done', style: { '--accent': '#2F9E44' } },
        h('div', { class: 'hero-body' }, h('div', { class: 'hero-title' }, 'You finished every lesson! 🎉'), h('div', { class: 'hero-sub' }, 'Keep your skills sharp with the Daily Mix and unit challenges.')),
        h('button', { class: 'btn btn-white btn-lg', onClick: () => ctx.startMix() }, 'Daily mix'));

  const goalCard = h('div', { class: 'goal card' },
    ring(today / goal, today >= goal ? '#2F9E44' : '#FAB005', 76, 10, h('div', { class: 'goal-num' }, today >= goal ? '✓' : fmt(today))),
    h('div', null, h('div', { class: 'goal-title' }, today >= goal ? 'Daily goal reached!' : 'Daily goal'), h('div', { class: 'goal-sub' }, `${fmt(Math.min(today, goal))} / ${goal} XP today`)));

  const units = h('div', { class: 'unit-grid' }, UNITS.map((u) => {
    const p = unitProgress(u);
    const trophy = s0.challenges[u.id]?.passed;
    return h('button', { class: 'unit-card card', style: { '--accent': u.color }, onClick: () => ctx.go('unit', { id: u.id }) },
      h('div', { class: 'unit-card-top' },
        h('div', { class: 'unit-icon-wrap' }, unitIcon(u.id, u.color, 40)),
        trophy ? h('span', { class: 'trophy', title: 'Unit challenge passed' }, '🏆') : null),
      h('div', { class: 'unit-num' }, `Unit ${u.number}`),
      h('div', { class: 'unit-title' }, u.title),
      h('div', { class: 'unit-desc' }, u.subtitle),
      h('div', { class: 'bar' }, h('span', { style: { width: `${p.pct * 100}%` } })),
      h('div', { class: 'unit-count' }, `${p.done} of ${p.total} lessons`));
  }));

  main.append(
    h('div', { class: 'learn-top' },
      h('div', { class: 'hello' }, h('h1', null, `${greeting()}, ${s0.name}!`), h('p', null, store.currentStreak() ? `You’re on a ${store.currentStreak()}-day streak. Keep it going!` : 'One lesson a day builds a streak. Let’s go!')),
      goalCard),
    hero,
    h('h2', { class: 'section-title' }, 'All units'),
    units);
}

// ---------------- Unit (lesson path) ----------------
function unitPage(main, route, ctx) {
  const unit = UNITS.find((u) => u.id === route.id) || UNITS[0];
  const s0 = store.get();
  const p = unitProgress(unit);
  const firstOpen = unit.lessons.find((l) => !s0.lessons[l.id]?.done);
  const header = h('div', { class: 'unit-head card', style: { '--accent': unit.color } },
    h('button', { class: 'back-btn', onClick: () => ctx.go('learn') }, '← All units'),
    h('div', { class: 'unit-head-row' },
      h('div', { class: 'unit-head-icon' }, unitIcon(unit.id, '#fff', 72, unit.color)),
      h('div', null,
        h('div', { class: 'unit-num light' }, `Unit ${unit.number}`),
        h('h1', null, unit.title),
        h('p', null, unit.description || unit.subtitle))),
    h('div', { class: 'unit-head-progress' }, h('div', { class: 'bar light' }, h('span', { style: { width: `${p.pct * 100}%` } })), h('span', null, `${p.done} of ${p.total} lessons done`)));

  const path = h('div', { class: 'path' });
  const offsets = [0, 70, 110, 70, 0, -70, -110, -70];
  unit.lessons.forEach((l, i) => {
    const rec = s0.lessons[l.id];
    const state = rec?.done ? 'done' : l === firstOpen ? 'current' : 'open';
    const node = h('button', { class: `node node-${state}`, style: { '--accent': unit.color }, onClick: () => lessonSheet(unit, l, i, ctx), 'aria-label': l.title },
      h('span', { class: 'node-circle' }, state === 'done' ? '✓' : String(i + 1)),
      state === 'current' ? h('span', { class: 'node-start' }, 'START') : null);
    const labelEl = h('div', { class: 'node-label' }, h('div', { class: 'node-title' }, l.title), rec?.done ? starsEl(rec.stars) : h('div', { class: 'node-blurb' }, l.short || ''));
    const row = h('div', { class: 'path-row', style: { '--x': `${offsets[i % offsets.length]}px` } }, node, labelEl);
    if (route.justDid === l.id) row.classList.add('just-did');
    path.appendChild(row);
  });
  const ch = s0.challenges[unit.id];
  const allDone = p.done === p.total;
  path.appendChild(h('div', { class: 'path-row challenge-row' },
    h('button', { class: 'node node-challenge' + (ch?.passed ? ' passed' : ''), style: { '--accent': unit.color }, onClick: () => challengeSheet(unit, ctx, allDone) }, h('span', { class: 'node-circle' }, '🏆')),
    h('div', { class: 'node-label' }, h('div', { class: 'node-title' }, 'Unit Challenge'), h('div', { class: 'node-blurb' }, ch ? `Best score: ${Math.round(ch.best * 100)}%` : '10 mixed questions. Score 80% to win the trophy.'))));

  main.append(header, path);
  const justRow = main.querySelector('.just-did');
  if (justRow) setTimeout(() => justRow.scrollIntoView({ block: 'center', behavior: 'smooth' }), 100);
}

function sheet(content) {
  const backdrop = h('div', { class: 'modal-backdrop', onClick: (e) => { if (e.target === backdrop) close(); } });
  const close = () => { backdrop.remove(); document.removeEventListener('keydown', onKey, true); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  backdrop.appendChild(content(close));
  document.body.appendChild(backdrop);
  document.addEventListener('keydown', onKey, true);
  setTimeout(() => backdrop.querySelector('.btn-primary')?.focus(), 30);
}

function lessonSheet(unit, l, i, ctx) {
  const rec = store.lesson(l.id);
  sfx.tap();
  sheet((close) => h('div', { class: 'modal card lesson-sheet', style: { '--accent': unit.color } },
    h('div', { class: 'sheet-kicker' }, `Unit ${unit.number} · Lesson ${i + 1}`),
    h('h3', null, l.title),
    h('p', { html: richHtml(l.blurb || '') }),
    rec?.done ? h('div', { class: 'sheet-stats' }, starsEl(rec.stars), h('span', null, `Best: ${Math.round(rec.best * 100)}%`), rec.selfCheck ? h('span', null, SELF[rec.selfCheck][0] + ' ' + SELF[rec.selfCheck][1]) : null) : null,
    h('div', { class: 'modal-actions' },
      h('button', { class: 'btn btn-ghost', onClick: () => { close(); ctx.startPractice(l.id); } }, 'Practice only'),
      h('button', { class: 'btn btn-primary', onClick: () => { close(); ctx.startLesson(l.id); } }, rec?.done ? 'Do lesson again' : 'Start lesson'))));
}

function challengeSheet(unit, ctx, allDone) {
  const ch = store.get().challenges[unit.id];
  sheet((close) => h('div', { class: 'modal card lesson-sheet', style: { '--accent': unit.color } },
    h('div', { class: 'sheet-kicker' }, `Unit ${unit.number} · Review`),
    h('h3', null, '🏆 Unit Challenge'),
    h('p', null, `Ten mixed questions from every lesson in ${unit.title}. Score 80% or better to earn the trophy.`),
    !allDone ? h('p', { class: 'muted' }, 'Tip: finish the lessons first. But you can try the challenge any time!') : null,
    ch ? h('p', null, `Best score so far: ${Math.round(ch.best * 100)}% ${ch.passed ? '🏆' : ''}`) : null,
    h('div', { class: 'modal-actions' },
      h('button', { class: 'btn btn-ghost', onClick: close }, 'Not now'),
      h('button', { class: 'btn btn-primary', onClick: () => { close(); ctx.startChallenge(unit.id); } }, 'Start challenge'))));
}

// ---------------- Practice ----------------
function needsReview() {
  const s0 = store.get();
  return ALL_LESSONS.filter(({ lesson }) => {
    const r = s0.lessons[lesson.id];
    return r && (r.selfCheck === 'help' || r.selfCheck === 'lost' || (r.last !== undefined && r.last < 0.7));
  });
}

function practicePage(main, route, ctx) {
  const s0 = store.get();
  const doneCount = Object.values(s0.lessons).filter((l) => l.done).length;
  const mix = h('div', { class: 'hero card mix', style: { '--accent': '#4C6EF5' } },
    h('div', { class: 'hero-icon big-emoji' }, '🎲'),
    h('div', { class: 'hero-body' },
      h('div', { class: 'hero-kicker' }, 'Daily mix'),
      h('div', { class: 'hero-title' }, '8 questions from what you’ve learned'),
      h('div', { class: 'hero-sub' }, doneCount ? `Mixed from your ${doneCount} finished lesson${doneCount === 1 ? '' : 's'}. New numbers every time.` : 'Finish a few lessons and the mix will use them. For now it uses the first lessons.')),
    h('button', { class: 'btn btn-white btn-lg', onClick: () => ctx.startMix() }, 'Start mix'));
  const review = needsReview();
  const reviewEl = review.length
    ? h('div', null, h('h2', { class: 'section-title' }, 'Good to review'),
        h('div', { class: 'review-list' }, review.map(({ unit, lesson }) =>
          h('button', { class: 'review-item card', style: { '--accent': unit.color }, onClick: () => ctx.startPractice(lesson.id, 'practice') },
            unitIcon(unit.id, unit.color, 30), h('div', null, h('div', { class: 'ri-title' }, lesson.title), h('div', { class: 'ri-sub' }, `Unit ${unit.number} · ${unit.title}`)), h('span', { class: 'ri-go' }, 'Practice →')))))
    : null;
  const byUnit = h('div', { class: 'practice-units' }, UNITS.map((u) =>
    h('details', { class: 'pu card', style: { '--accent': u.color } },
      h('summary', null, unitIcon(u.id, u.color, 30), h('span', { class: 'pu-title' }, `Unit ${u.number}: ${u.title}`), h('span', { class: 'pu-count' }, `${u.lessons.length} topics`)),
      h('div', { class: 'pu-list' }, u.lessons.map((l) => {
        const r = s0.lessons[l.id];
        return h('div', { class: 'pu-row' },
          h('span', { class: 'pu-name' }, l.title),
          r?.done ? starsEl(r.stars) : h('span', { class: 'muted small' }, 'not started'),
          h('button', { class: 'btn btn-small btn-ghost', onClick: () => ctx.startPractice(l.id, 'practice') }, 'Practice'));
      })))));
  put(main, h('h1', { class: 'page-title' }, 'Practice'), h('p', { class: 'page-sub' }, 'Practice never runs out: every round has new numbers.'), mix, reviewEl, h('h2', { class: 'section-title' }, 'Practice any topic'), byUnit);
}

// ---------------- Progress ----------------
function progressPage(main, route, ctx) {
  const s0 = store.get();
  const recs = Object.values(s0.lessons);
  const done = recs.filter((r) => r.done).length;
  const totalQ = recs.reduce((a, r) => a + r.total, 0);
  const totalC = recs.reduce((a, r) => a + r.correct, 0);
  const lv = levelInfo(s0.xp);
  const trophies = Object.values(s0.challenges).filter((c) => c.passed).length;
  const tile = (v, l, sub) => h('div', { class: 'tile card' }, h('div', { class: 'tile-v' }, v), h('div', { class: 'tile-l' }, l), sub ? h('div', { class: 'tile-sub' }, sub) : null);
  const tiles = h('div', { class: 'tiles' },
    tile(`${done}/${ALL_LESSONS.length}`, 'Lessons finished'),
    tile(`Level ${lv.level}`, `${fmt(s0.xp)} XP total`, `${lv.need - lv.into} XP to level ${lv.level + 1}`),
    tile(`🔥 ${store.currentStreak()}`, 'Day streak', `Best: ${s0.streak.best}`),
    tile(totalQ ? `${Math.round((totalC / totalQ) * 100)}%` : '—', 'Accuracy', 'first-try answers'),
    tile(`🏆 ${trophies}`, 'Unit trophies', `of ${UNITS.length}`));
  const review = needsReview();
  const table = h('div', { class: 'progress-units' }, UNITS.map((u) => {
    const p = unitProgress(u);
    const ch = s0.challenges[u.id];
    return h('details', { class: 'pu card', style: { '--accent': u.color }, open: p.done > 0 && p.done < p.total },
      h('summary', null, unitIcon(u.id, u.color, 30), h('span', { class: 'pu-title' }, `Unit ${u.number}: ${u.title}`),
        ch ? h('span', { class: 'pu-ch' }, `Challenge ${Math.round(ch.best * 100)}% ${ch.passed ? '🏆' : ''}`) : null,
        h('span', { class: 'pu-count' }, `${p.done}/${p.total}`)),
      h('table', { class: 'prog-table' },
        h('tr', null, h('th', null, 'Lesson'), h('th', null, 'Stars'), h('th', null, 'Best score'), h('th', null, 'Feeling'), h('th', null, 'Last practiced')),
        u.lessons.map((l) => {
          const r = s0.lessons[l.id];
          return h('tr', null,
            h('td', null, l.title),
            h('td', null, r?.done ? starsEl(r.stars) : '—'),
            h('td', null, r ? `${Math.round(r.best * 100)}%` : '—'),
            h('td', null, r?.selfCheck ? `${SELF[r.selfCheck][0]} ${SELF[r.selfCheck][1]}` : '—'),
            h('td', null, r?.lastDone || '—'));
        })));
  }));
  put(main,
    h('h1', { class: 'page-title' }, `${s0.name}’s progress`),
    h('p', { class: 'page-sub' }, 'For learners and grown-ups. The “Feeling” column is the self check at the end of each lesson.'),
    tiles,
    review.length ? h('div', { class: 'callout card' }, h('b', null, 'Good to review: '), review.map(({ lesson }) => lesson.title).join(', ')) : null,
    table);
}

// ---------------- Settings ----------------
function settingsPage(main, route, ctx) {
  const s0 = store.get();
  const nameInput = h('input', { class: 'text-input', value: s0.name, maxlength: 24 });
  const toggle = (key, label, sub) => {
    const input = h('input', { type: 'checkbox', checked: !!s0.settings[key], onChange: (e) => { store.setSetting(key, e.target.checked); sfx.tap(); } });
    return h('label', { class: 'set-row' }, h('div', null, h('div', { class: 'set-label' }, label), h('div', { class: 'set-sub' }, sub)), h('span', { class: 'switch' }, input, h('span', { class: 'slider' })));
  };
  const seg = (key, label, options) => h('div', { class: 'set-row' }, h('div', { class: 'set-label' }, label),
    h('div', { class: 'seg-ctl' }, options.map(([v, t]) => h('button', { class: 'seg-btn' + (s0.settings[key] === v ? ' active' : ''), onClick: () => { store.setSetting(key, v); ctx.go('settings'); } }, t))));
  main.append(
    h('h1', { class: 'page-title' }, 'Settings'),
    h('div', { class: 'settings card' },
      h('div', { class: 'set-row' }, h('div', { class: 'set-label' }, 'Your name'), h('div', { class: 'name-edit' }, nameInput, h('button', { class: 'btn btn-small btn-primary', onClick: () => { if (nameInput.value.trim()) { store.setName(nameInput.value); ctx.go('settings'); } } }, 'Save'))),
      toggle('sound', 'Sounds', 'Little chimes for right and wrong answers.'),
      toggle('readAloud', 'Read-aloud button', voice.available() ? 'Shows a 🔊 button in lessons that reads the question out loud.' : 'Read-aloud is not available on this device.'),
      seg('textSize', 'Text size', [['normal', 'Normal'], ['large', 'Large']]),
      seg('dailyGoal', 'Daily goal', [[30, 'Easy · 30 XP'], [50, 'Regular · 50 XP'], [100, 'Serious · 100 XP']])),
    h('div', { class: 'settings card' },
      h('div', { class: 'set-row' }, h('div', null, h('div', { class: 'set-label' }, 'Start over'), h('div', { class: 'set-sub' }, 'Erase all stars, XP and streaks on this device.')),
        h('button', { class: 'btn btn-danger btn-small', onClick: async () => {
          if (await modal({ title: 'Erase all progress?', text: 'This can’t be undone.', ok: 'Erase', cancel: 'Cancel', danger: true })) { store.reset(); ctx.go('learn'); }
        } }, 'Reset progress'))),
    h('div', { class: 'about card' },
      h('h3', null, 'About Math Lift-Off'),
      h('p', null, `${ALL_LESSONS.length} lessons in ${UNITS.length} units that follow the chapters of a 6th grade catch-up math workbook: whole numbers, the four operations, fractions, decimals, algebra, probability, data, length, shapes, area, volume and position.`),
      h('p', null, 'Each lesson teaches one idea at a time with pictures and hands-on questions, then gives fresh practice. Progress is saved on this device only.'),
      isTouch() ? null : h('p', { class: 'muted small' }, 'Keyboard: Enter = Check / Continue · 1–4 = pick an answer · Esc = leave lesson · F11 = full screen · Ctrl + / Ctrl − = zoom')));
}

/** Like main.append(), but leaves out parts that are null (append would print "null"). */
function put(main, ...kids) {
  main.append(...kids.filter(Boolean));
}

// ---------------- First run ----------------
export function onboarding(app, done) {
  const input = h('input', { class: 'text-input big', placeholder: 'Your first name', maxlength: 24, autofocus: true });
  const go = () => {
    if (!input.value.trim()) { input.focus(); input.classList.add('shake'); setTimeout(() => input.classList.remove('shake'), 400); return; }
    store.setName(input.value);
    sfx.complete();
    done();
  };
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
  app.replaceChildren(h('div', { class: 'onboard' },
    h('div', { class: 'onboard-card card' },
      logo(84),
      h('h1', null, 'Welcome to ', h('span', { class: 'nowrap' }, 'Math Lift-Off!')),
      h('p', null, '6th grade math, one small step at a time. Try things, make mistakes, and figure it out. That’s how real learning works.'),
      h('ul', { class: 'onboard-points' },
        h('li', null, '🧩 Hands-on lessons with pictures'),
        h('li', null, '💡 Hints when you’re stuck'),
        h('li', null, '🔥 Streaks, XP and trophies')),
      h('label', { class: 'onboard-label' }, 'What should we call you?'),
      input,
      h('button', { class: 'btn btn-primary btn-lg', onClick: go }, 'Let’s go! 🚀'))));
  setTimeout(() => input.focus(), 50);
}
