// App start: routing between pages and the lesson player.
import { h } from './lib/util.js';
import { store } from './lib/store.js';
import { UNITS, findLesson } from './content/index.js';
import { runPlayer, lessonSteps, practiceSteps, challengeSteps, mixSteps } from './ui/player.js';
import { renderShell, onboarding } from './ui/pages.js';

const app = document.getElementById('app');
let route = { name: 'learn' };

function applySettings() {
  const st = store.get().settings;
  document.documentElement.classList.toggle('text-large', st.textSize === 'large');
}

export function go(name, params = {}) {
  route = { name, ...params };
  render();
  window.scrollTo(0, 0);
}

function render() {
  applySettings();
  if (!store.get().name) {
    onboarding(app, () => go('learn'));
    return;
  }
  renderShell(app, route, ctx);
}

const ctx = {
  go,
  startLesson(lessonId) {
    const { unit, lesson } = findLesson(lessonId);
    runPlayer(app, {
      title: lesson.title,
      color: unit.color,
      mode: 'lesson',
      lessonId,
      unitId: unit.id,
      steps: lessonSteps(unit, lesson),
      onExit: () => go('unit', { id: unit.id }),
      onDone: () => go('unit', { id: unit.id, justDid: lessonId }),
      onPracticeMore: () => ctx.startPractice(lessonId),
    });
  },
  startPractice(lessonId, back) {
    const { unit, lesson } = findLesson(lessonId);
    runPlayer(app, {
      title: `${lesson.title}: practice`,
      color: unit.color,
      mode: 'practice',
      lessonId,
      unitId: unit.id,
      steps: practiceSteps(unit, lesson, { count: 8 }),
      onExit: () => (back ? go(back) : go('unit', { id: unit.id })),
      onDone: () => (back ? go(back) : go('unit', { id: unit.id })),
      onPracticeMore: () => ctx.startPractice(lessonId, back),
    });
  },
  startChallenge(unitId) {
    const unit = UNITS.find((u) => u.id === unitId);
    runPlayer(app, {
      title: `Unit ${unit.number} Challenge: ${unit.title}`,
      color: unit.color,
      mode: 'challenge',
      unitId,
      steps: challengeSteps(unit, { count: 10 }),
      onExit: () => go('unit', { id: unitId }),
      onDone: () => go('unit', { id: unitId }),
    });
  },
  startMix() {
    const s = store.get();
    let entries = [];
    UNITS.forEach((unit) => unit.lessons.forEach((lesson) => { if (s.lessons[lesson.id]?.done && lesson.practice) entries.push({ unit, lesson }); }));
    if (entries.length < 3) entries = UNITS.slice(0, 3).flatMap((unit) => unit.lessons.slice(0, 3).map((lesson) => ({ unit, lesson })));
    runPlayer(app, {
      title: 'Daily mix',
      color: '#4C6EF5',
      mode: 'mix',
      steps: mixSteps(entries, { count: 8 }),
      onExit: () => go('practice'),
      onDone: () => go('practice'),
    });
  },
};

store.subscribe(() => applySettings());
render();

// Android back button (called by the Android app): close what is on top, or go
// back to the home page. Returns false when there is nothing left to go back to,
// so Android can close the app.
window.__appBack = () => {
  // Esc already closes dialogs and leaves lessons; send it to <body> so the
  // dialog's own handler stops it before the lesson sees it.
  const esc = () => document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  if (document.querySelector('.modal-backdrop') || document.querySelector('.player')) { esc(); return true; }
  if (store.get().name && route.name !== 'learn') { go('learn'); return true; }
  return false;
};

// for automated checks
window.__app = { go, ctx, store, UNITS };
