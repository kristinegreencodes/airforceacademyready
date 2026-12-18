// The lesson player: shows one step at a time, checks answers, gives hints,
// and ends with a results screen. Used for lessons, practice, challenges and the daily mix.
import { h, makeRng, fmt } from '../lib/util.js';
import { richHtml } from '../lib/text.js';
import { store } from '../lib/store.js';
import { sfx, voice } from '../lib/sound.js';
import { renderStep, stepSpeech, answerText } from './steps.js';
import { confetti } from './confetti.js';
import { modal } from './modal.js';

const PRAISE = ['Nice!', 'You got it!', 'Correct!', 'Awesome!', 'Great thinking!', 'Nailed it!', 'Yes! That’s right.', 'Exactly right!', 'Way to go!'];
const RETRY = ['Not quite. Try again!', 'Almost! Give it another go.', 'Hmm, take another look.', 'So close. Try once more!'];

/**
 * opts: {
 *   title, color, mode: 'lesson'|'practice'|'challenge'|'mix',
 *   steps: [{...step, color?}],   // already built
 *   lessonId?, unitId?, selfCheck?: bool,
 *   onExit(), onDone(result), onPracticeMore?()
 * }
 */
export function runPlayer(root, opts) {
  const steps = opts.steps;
  let idx = 0;
  let ctl = null;
  let phase = 'answer'; // answer | feedback-right | feedback-wrong | feedback-final
  let attempts = 0;
  let usedHint = false;
  let score = 0; // 1 per first-try correct, 0.5 for second try or hint
  let questions = 0;
  let xpEarned = 0;
  let selfCheck = null;

  const progress = h('div', { class: 'p-progress' });
  const speakBtn = store.get().settings.readAloud && voice.available()
    ? h('button', { class: 'icon-btn', title: 'Read aloud', 'aria-label': 'Read aloud', onClick: () => voice.speak(currentSpeech()) }, '🔊')
    : null;
  const xpChip = h('div', { class: 'p-xp', title: 'XP earned in this lesson' }, '⚡ 0');
  const top = h('header', { class: 'p-top' },
    h('button', { class: 'icon-btn', title: 'Leave', 'aria-label': 'Leave lesson', onClick: () => confirmExit() }, '✕'),
    progress, speakBtn, xpChip);
  const stage = h('main', { class: 'p-stage' });
  const hintBtn = h('button', { class: 'btn btn-ghost hint-btn', onClick: () => showHint() }, '💡 Hint');
  const mainBtn = h('button', { class: 'btn btn-primary btn-main', onClick: () => primary() }, 'Continue');
  const bar = h('footer', { class: 'p-bar' }, h('div', { class: 'p-bar-inner' }, hintBtn, h('div', { class: 'grow' }), mainBtn));
  const feedback = h('div', { class: 'feedback', role: 'status', 'aria-live': 'polite' });
  const el = h('div', { class: 'player', style: { '--accent': opts.color } }, top, stage, bar, feedback);
  root.replaceChildren(el);

  const stepColor = (st) => st.color || opts.color;

  function currentSpeech() {
    const st = steps[idx];
    if (!st) return '';
    if (st.type === 'selfcheck') return 'How do you feel about this topic? Got it, need more practice, or I don’t get it yet.';
    let t = stepSpeech(st);
    if (phase !== 'answer') t += '\n' + feedback.innerText;
    return t;
  }

  function drawProgress() {
    progress.replaceChildren(...steps.map((_, i) => h('span', { class: 'seg' + (i < idx ? ' done' : i === idx ? ' now' : '') })));
  }

  function show() {
    voice.stop();
    const st = steps[idx];
    phase = 'answer';
    attempts = 0;
    usedHint = false;
    feedback.className = 'feedback';
    feedback.replaceChildren();
    drawProgress();
    if (st.type === 'selfcheck') ctl = selfCheckCtl(st);
    else ctl = renderStep(st, stepColor(st), update);
    const card = h('div', { class: 'card step-card', style: { '--accent': stepColor(st) } }, st.badge ? h('div', { class: 'step-badge', style: { background: stepColor(st) } }, st.badge) : null, ctl.el);
    stage.replaceChildren(card);
    stage.scrollTop = 0;
    card.classList.add('enter');
    hintBtn.style.visibility = st.hint ? 'visible' : 'hidden';
    update();
  }

  function update() {
    if (!ctl) return;
    if (phase === 'answer') {
      if (ctl.kind === 'learn') {
        mainBtn.textContent = ctl.hasMoreReveal && ctl.hasMoreReveal() ? 'Show next step' : 'Continue';
        mainBtn.disabled = false;
      } else {
        mainBtn.textContent = steps[idx].type === 'selfcheck' ? 'Continue' : 'Check';
        mainBtn.disabled = !ctl.ready();
      }
    }
  }

  function primary() {
    if (mainBtn.disabled) return;
    if (phase === 'answer') {
      if (ctl.kind === 'learn') {
        if (ctl.hasMoreReveal && ctl.hasMoreReveal()) ctl.revealNext();
        else next();
      } else doCheck();
    } else if (phase === 'feedback-wrong') {
      tryAgain();
    } else {
      next();
    }
  }

  function doCheck() {
    const st = steps[idx];
    if (st.type === 'selfcheck') {
      // no right or wrong here: save the feeling and move on
      if (opts.lessonId) store.setSelfCheck(opts.lessonId, selfCheck);
      next();
      return;
    }
    const res = ctl.check();
    attempts++;
    ctl.lock && ctl.lock();
    hintBtn.style.visibility = 'hidden';
    if (res.ok) {
      const clean = attempts === 1 && !usedHint && !(res.mistakes > 0);
      questions++;
      score += clean ? 1 : 0.5;
      xpEarned += clean ? 10 : 5;
      xpChip.textContent = '⚡ ' + xpEarned;
      sfx.correct();
      phase = 'feedback-right';
      const msg = res.mistakes > 0 ? 'You got there! Remember the order: parentheses, exponents, × ÷, then + −.' : '';
      showFeedback('right', PRAISE[Math.floor(Math.random() * PRAISE.length)], msg, st.explain);
    } else if (attempts < 2) {
      sfx.wrong();
      phase = 'feedback-wrong';
      const tip = res.nudge || st.hint || '';
      showFeedback('wrong', RETRY[Math.floor(Math.random() * RETRY.length)], tip);
    } else {
      sfx.wrong();
      questions++;
      phase = 'feedback-final';
      ctl.showAnswer && ctl.showAnswer();
      const ans = st.type === 'input' ? `The answer is **${answerText(st)}**.` : '';
      showFeedback('final', 'Let’s look at it together', ans, st.explain || 'The right answer is shown in green.');
    }
  }

  function showFeedback(kind, title, msg, explain) {
    const icon = kind === 'right' ? '✓' : kind === 'wrong' ? '↻' : '★';
    const content = h('div', { class: 'fb-inner' },
      h('div', { class: 'fb-icon' }, icon),
      h('div', { class: 'fb-text' },
        h('div', { class: 'fb-title' }, title),
        msg ? h('div', { class: 'fb-msg', html: richHtml(msg) }) : null,
        explain && kind !== 'right' ? h('div', { class: 'fb-explain', html: richHtml(explain) }) : null,
        explain && kind === 'right' ? whyToggle(explain) : null),
      h('button', { class: 'btn ' + (kind === 'wrong' ? 'btn-warn' : kind === 'right' ? 'btn-good' : 'btn-primary'), onClick: () => primary() }, kind === 'wrong' ? 'Try again' : 'Continue'));
    feedback.replaceChildren(content);
    feedback.className = 'feedback show fb-' + kind;
    mainBtn.disabled = true;
    mainBtn.textContent = kind === 'wrong' ? 'Try again' : 'Continue';
    setTimeout(() => { mainBtn.disabled = false; }, 150);
  }

  function whyToggle(explain) {
    const box = h('div', { class: 'fb-explain hidden', html: richHtml(explain) });
    const btn = h('button', { class: 'link-btn', onClick: () => { box.classList.toggle('hidden'); btn.textContent = box.classList.contains('hidden') ? 'Why? ▸' : 'Hide ▾'; } }, 'Why? ▸');
    return h('div', null, btn, box);
  }

  function tryAgain() {
    phase = 'answer';
    feedback.className = 'feedback';
    ctl.unlock && ctl.unlock();
    hintBtn.style.visibility = steps[idx].hint ? 'visible' : 'hidden';
    update();
  }

  function showHint() {
    const st = steps[idx];
    if (!st.hint) return;
    usedHint = true;
    const pop = h('div', { class: 'hint-pop', html: richHtml('💡 ' + st.hint) });
    stage.querySelector('.hint-pop')?.remove();
    stage.querySelector('.step-card').appendChild(pop);
    pop.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function next() {
    idx++;
    if (idx >= steps.length) finish();
    else show();
  }

  function selfCheckCtl() {
    const opts2 = [
      ['got', '😀', 'Got it!'],
      ['help', '🤔', 'I need more practice'],
      ['lost', '😕', 'I don’t get it yet'],
    ];
    const btns = opts2.map(([key, emoji, label]) =>
      h('button', { class: 'selfcheck-btn', onClick: () => { selfCheck = key; sfx.tap(); btns.forEach((b) => b.classList.toggle('picked', b.dataset.k === key)); update(); }, dataset: { k: key } },
        h('span', { class: 'sc-emoji' }, emoji), h('span', null, label)));
    return {
      el: h('div', { class: 'step step-q' },
        h('h2', { class: 'step-title' }, 'Self check'),
        h('div', { class: 'step-text' }, 'How do you feel about this topic now? Be honest. It helps you know what to practice next.'),
        h('div', { class: 'selfcheck-row' }, btns)),
      kind: 'question',
      ready: () => !!selfCheck,
      check: () => ({ ok: true }),
      solve() { selfCheck = 'got'; update(); },
    };
  }

  function finish() {
    voice.stop();
    const acc = questions ? score / questions : 1;
    const bonus = opts.mode === 'lesson' ? 20 : opts.mode === 'challenge' && acc >= 0.8 ? 30 : 10;
    const totalXp = xpEarned + bonus;
    const streakBefore = store.currentStreak();
    store.addXp(totalXp);
    let stars = acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : 1;
    let challenge = null;
    if (opts.lessonId && (opts.mode === 'lesson' || opts.mode === 'practice')) {
      stars = store.recordLesson(opts.lessonId, { correct: score, total: questions, practiceOnly: opts.mode === 'practice' }).stars;
    }
    if (opts.mode === 'challenge' && opts.unitId) challenge = store.recordChallenge(opts.unitId, score, questions);
    const streak = store.currentStreak();
    sfx.complete();
    resultsScreen({ acc, stars, totalXp, bonus, streak, streakUp: streak > streakBefore, challenge });
    confetti(el);
  }

  function resultsScreen(r) {
    const pct = Math.round(r.acc * 100);
    const titles = { lesson: 'Lesson complete!', practice: 'Practice complete!', challenge: 'Challenge complete!', mix: 'Daily mix complete!' };
    const starRow = h('div', { class: 'res-stars' }, [1, 2, 3].map((i) => h('span', { class: 'res-star' + (i <= r.stars ? ' on' : ''), style: { animationDelay: `${i * 0.18}s` } }, '★')));
    let note = pct >= 90 ? 'Amazing work. You really understand this!' : pct >= 70 ? 'Great job! A little more practice will make it stick.' : 'You finished, and that matters! Try the practice again to get stronger.';
    if (opts.mode === 'challenge') note = r.challenge && r.acc >= 0.8 ? '🏆 You passed the unit challenge and earned the trophy!' : 'Score 80% or more to earn the unit trophy. You can try again any time.';
    const showPractice = opts.onPracticeMore && (opts.mode === 'lesson' || opts.mode === 'practice');
    const res = h('div', { class: 'results' },
      h('div', { class: 'res-card card' },
        h('div', { class: 'res-title' }, titles[opts.mode] || 'Done!'),
        h('div', { class: 'res-sub' }, opts.title),
        opts.mode === 'mix' || opts.mode === 'challenge' ? null : starRow,
        h('div', { class: 'res-stats' },
          stat('Score', `${pct}%`, 'accuracy'),
          stat('XP earned', `+${r.totalXp}`, 'xp'),
          stat('Day streak', `🔥 ${r.streak}`, 'streak')),
        h('div', { class: 'res-note' }, note),
        r.streakUp ? h('div', { class: 'res-streak' }, r.streak === 1 ? '🔥 You started a streak! Come back tomorrow to keep it going.' : `🔥 Streak extended to ${r.streak} days!`) : null,
        h('div', { class: 'res-actions' },
          showPractice ? h('button', { class: 'btn btn-ghost', onClick: () => opts.onPracticeMore() }, 'Practice more') : null,
          h('button', { class: 'btn btn-primary', autofocus: true, onClick: () => opts.onDone && opts.onDone(r) }, 'Continue'))));
    stage.replaceChildren(res);
    setTimeout(() => res.querySelector('.btn-primary')?.focus(), 50);
    bar.style.display = 'none';
    feedback.className = 'feedback';
    progress.querySelectorAll('.seg').forEach((sg) => sg.classList.add('done'));
    phase = 'done';
  }

  function stat(label, value, cls) {
    return h('div', { class: 'res-stat ' + cls }, h('div', { class: 'res-stat-v' }, value), h('div', { class: 'res-stat-l' }, label));
  }

  async function confirmExit() {
    if (phase === 'done') { opts.onExit(); return; }
    const ok = await modal({ title: 'Leave this lesson?', text: 'Your answers in this lesson won’t be saved.', ok: 'Leave', cancel: 'Keep going' });
    if (ok) { voice.stop(); opts.onExit(); }
  }

  function onKey(e) {
    if (!document.body.contains(el)) { document.removeEventListener('keydown', onKey); return; }
    if (document.querySelector('.modal-backdrop')) return;
    const inInput = e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA');
    if (e.key === 'Enter') {
      if (phase === 'done') return; // the focused results button handles it
      e.preventDefault();
      primary();
    } else if (e.key === 'Escape') {
      confirmExit();
    } else if (!inInput && phase === 'answer' && ctl && ctl.key && /^[1-6]$/.test(e.key)) {
      ctl.key(e.key);
    }
  }
  document.addEventListener('keydown', onKey);

  // test hook: answer the current step correctly
  el.__solve = () => {
    if (phase === 'answer') {
      if (ctl.solve) ctl.solve();
      update();
    }
  };
  el.__state = () => ({ idx, total: steps.length, phase, kind: ctl?.kind, type: steps[idx]?.type });

  show();
  return el;
}

/** Build the step list for a lesson (guided steps + fresh practice + self check). */
export function lessonSteps(unit, lesson, { practiceCount = 4, seed } = {}) {
  const rng = makeRng(seed);
  const out = lesson.steps.map((st) => ({ ...st, color: unit.color }));
  const gens = [].concat(lesson.practice || []);
  if (gens.length) {
    out.push({ type: 'learn', color: unit.color, title: 'Practice time! 🚀', text: `Now try ${practiceCount} questions on your own. Every time you do this lesson, you get new numbers.`, practiceIntro: true });
    for (let i = 0; i < practiceCount; i++) out.push({ ...gens[i % gens.length](rng), color: unit.color, badge: 'Practice' });
  }
  out.push({ type: 'selfcheck', color: unit.color });
  return out;
}

export function practiceSteps(unit, lesson, { count = 8, seed } = {}) {
  const rng = makeRng(seed);
  const gens = [].concat(lesson.practice || []);
  return Array.from({ length: count }, (_, i) => ({ ...gens[i % gens.length](rng), color: unit.color }));
}

export function challengeSteps(unit, { count = 10, seed } = {}) {
  const rng = makeRng(seed);
  const pool = [];
  unit.lessons.forEach((l) => [].concat(l.practice || []).forEach((g) => pool.push({ g, l })));
  const picks = rng.shuffle(pool);
  const out = [];
  for (let i = 0; i < count; i++) {
    const { g, l } = picks[i % picks.length];
    out.push({ ...g(rng), color: unit.color, badge: l.title });
  }
  return out;
}

export function mixSteps(entries, { count = 8, seed } = {}) {
  // entries: [{unit, lesson}]
  const rng = makeRng(seed);
  const picks = rng.shuffle(entries);
  const out = [];
  for (let i = 0; i < count && picks.length; i++) {
    const { unit, lesson } = picks[i % picks.length];
    const gens = [].concat(lesson.practice || []);
    out.push({ ...rng.pick(gens)(rng), color: unit.color, badge: lesson.title });
  }
  return out;
}

export { fmt };
