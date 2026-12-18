// Renders one lesson step (a card) and gives the lesson player a controller for it.
import { h, makeRng, tap } from '../lib/util.js';
import { richHtml } from '../lib/text.js';
import { check as checkAnswer, answerText } from '../lib/answers.js';
import { sfx } from '../lib/sound.js';
import { renderVisual } from './visuals.js';
import { makeWidget } from './widgets.js';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

function prompt(step, color) {
  return h('div', { class: 'step-prompt' },
    step.title ? h('h2', { class: 'step-title', html: richHtml(step.title) }) : null,
    step.text ? h('div', { class: 'step-text', html: richHtml(step.text) }) : null,
    step.visual ? renderVisual(step.visual, color) : null);
}

/** Text that read-aloud speaks for this step. */
export function stepSpeech(step) {
  const parts = [step.title, step.text];
  if (step.reveal) parts.push(...step.reveal.map((r) => (typeof r === 'string' ? r : r.text)));
  if (step.type === 'choice') step.choices.forEach((c, i) => parts.push(`${LETTERS[i]}: ${typeof c === 'object' ? c.text || '' : c}`));
  if (step.tip) parts.push(step.tip);
  return parts.filter(Boolean).join('\n');
}

// ---------- Learn card (with optional step-by-step reveal) ----------
function learnStep(step, color, onChange) {
  const el = h('div', { class: 'step step-learn' + (step.example ? ' is-example' : '') });
  if (step.example) el.appendChild(h('div', { class: 'example-tag', style: { background: color } }, step.example === true ? 'Example' : step.example));
  el.appendChild(prompt(step, color));
  let shown = 0;
  const lines = h('div', { class: 'reveal-lines' });
  const reveal = step.reveal || [];
  const revealBtn = h('button', { class: 'btn btn-ghost btn-reveal', onClick: () => next() }, 'Show next step ▾');
  const next = () => {
    if (shown >= reveal.length) return;
    const r = reveal[shown];
    const item = typeof r === 'string' ? { text: r } : r;
    const line = h('div', { class: 'reveal-line' },
      h('span', { class: 'reveal-num', style: { background: color } }, String(shown + 1)),
      h('div', { class: 'reveal-body' }, h('div', { html: richHtml(item.text) }), item.visual ? renderVisual(item.visual, color) : null));
    lines.appendChild(line);
    shown++;
    sfx.tap();
    if (shown >= reveal.length) revealBtn.remove();
    else revealBtn.textContent = 'Show next step ▾';
    onChange();
    requestAnimationFrame(() => line.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
  };
  if (reveal.length) el.append(lines, revealBtn);
  if (step.tip) el.appendChild(h('div', { class: 'tip-box' }, h('span', { class: 'tip-icon' }, '💡'), h('div', { html: richHtml(step.tip) })));
  return {
    el,
    kind: 'learn',
    ready: () => shown >= reveal.length,
    revealNext: next,
    hasMoreReveal: () => shown < reveal.length,
    solve() { while (shown < reveal.length) next(); },
  };
}

// ---------- Multiple choice ----------
function choiceStep(step, color, onChange) {
  let picked = null;
  let locked = false;
  const hasVisuals = step.choices.some((c) => typeof c === 'object' && c.visual);
  const short = step.choices.every((c) => typeof c !== 'object' && String(c).length <= 14);
  const list = h('div', { class: 'choices' + (hasVisuals ? ' choices-visual' : short ? ' choices-short' : '') });
  const btns = step.choices.map((c, i) => {
    const item = typeof c === 'object' ? c : { text: String(c) };
    const b = h('button', { class: 'choice', dataset: { i }, onClick: () => select(i) },
      h('span', { class: 'choice-key' }, LETTERS[i]),
      h('span', { class: 'choice-body' }, item.visual ? renderVisual(item.visual, color) : null, item.text ? h('span', { html: richHtml(item.text) }) : null));
    list.appendChild(b);
    return b;
  });
  const select = (i) => {
    if (locked) return;
    picked = i;
    sfx.tap();
    btns.forEach((b, k) => b.classList.toggle('picked', k === i));
    onChange();
  };
  const el = h('div', { class: 'step step-q' }, prompt(step, color), list);
  return {
    el,
    kind: 'question',
    ready: () => picked !== null,
    check: () => {
      const ok = picked === step.answer;
      btns[picked].classList.add(ok ? 'right' : 'wrong');
      return { ok };
    },
    showAnswer() { btns[step.answer].classList.add('right'); },
    solve() { select(step.answer); },
    lock() { locked = true; list.classList.add('locked'); },
    unlock() { locked = false; list.classList.remove('locked'); btns.forEach((b) => b.classList.remove('wrong', 'right', 'picked')); picked = null; onChange(); },
    key(k) { const i = Number(k) - 1; if (i >= 0 && i < btns.length) select(i); },
  };
}

// ---------- Typed answer ----------
function inputStep(step, color, onChange) {
  const kind = step.kind || 'number';
  let locked = false;
  const field = (cls, label, ph = '') => {
    const inp = h('input', { class: 'ans-input ' + cls, type: 'text', autocomplete: 'off', spellcheck: 'false', 'aria-label': label, placeholder: ph });
    inp.addEventListener('input', () => onChange());
    return inp;
  };
  let row, getValue, setValue, inputs;
  if (kind === 'fraction') {
    const w = step.mixed ? field('ans-whole', 'whole number') : null;
    const n = field('ans-num', 'top number (numerator)');
    const d = field('ans-den', 'bottom number (denominator)');
    inputs = [w, n, d].filter(Boolean);
    row = h('div', { class: 'ans-row ans-fraction' }, w, h('div', { class: 'ans-frac' }, n, h('div', { class: 'ans-frac-bar' }), d));
    getValue = () => ({ w: w ? w.value : '', n: n.value, d: d.value });
    setValue = () => {
      const [an, ad, aw] = step.answer;
      if (w) w.value = aw || '';
      n.value = an; d.value = ad;
    };
  } else if (kind === 'pair') {
    const x = field('ans-small', 'x'), y = field('ans-small', 'y');
    inputs = [x, y];
    row = h('div', { class: 'ans-row' }, h('span', { class: 'ans-sym' }, '('), x, h('span', { class: 'ans-sym' }, ','), y, h('span', { class: 'ans-sym' }, ')'));
    getValue = () => [x.value, y.value];
    setValue = () => { x.value = step.answer[0]; y.value = step.answer[1]; };
  } else if (kind === 'remainder') {
    const q = field('ans-small', 'quotient'), r = field('ans-small', 'remainder');
    inputs = [q, r];
    row = h('div', { class: 'ans-row' }, q, h('span', { class: 'ans-sym' }, 'R'), r);
    getValue = () => [q.value, r.value];
    setValue = () => { q.value = step.answer[0]; r.value = step.answer[1]; };
  } else {
    const one = field(kind === 'text' ? 'ans-text' : 'ans-num-wide', 'your answer', step.placeholder || '');
    inputs = [one];
    row = h('div', { class: 'ans-row' }, step.prefix ? h('span', { class: 'ans-sym' }, step.prefix) : null, one, step.suffix ? h('span', { class: 'ans-suffix', html: richHtml(step.suffix) }) : null);
    getValue = () => one.value;
    setValue = () => { one.value = answerText({ ...step, prefix: '', suffix: '' }).replace(/[{}]/g, ''); };
  }
  if (step.sentence) {
    // answer box sits inside a sentence: "4 × 6 = [box]"
    const [before, after] = step.sentence.split('[]');
    row = h('div', { class: 'ans-row ans-sentence' }, h('span', { html: richHtml(before) }), row, after ? h('span', { html: richHtml(after) }) : null);
  }
  inputs.forEach((inp, i) => inp.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' || e.key === 'Enter') return;
    if ((e.key === 'ArrowRight' || e.key === ',') && i < inputs.length - 1 && kind !== 'number' && kind !== 'text') { if (e.key === ',') e.preventDefault(); inputs[i + 1].focus(); }
  }));
  const el = h('div', { class: 'step step-q' }, prompt(step, color), row);
  setTimeout(() => inputs[0].focus(), 60);
  return {
    el,
    kind: 'question',
    ready: () => {
      const v = getValue();
      if (typeof v === 'string') return v.trim().length > 0;
      if (Array.isArray(v)) return v.every((x) => String(x).trim().length > 0);
      return String(v.n).trim() && String(v.d).trim();
    },
    check: () => {
      const res = checkAnswer(step, getValue());
      row.classList.toggle('wrong', !res.ok);
      row.classList.toggle('right', res.ok);
      return res;
    },
    showAnswer() { setValue(); row.classList.remove('wrong'); row.classList.add('right'); },
    solve() { setValue(); onChange(); },
    lock() { locked = true; inputs.forEach((i) => (i.readOnly = true)); },
    unlock() { locked = false; inputs.forEach((i) => (i.readOnly = false)); row.classList.remove('wrong'); inputs[0].focus(); inputs[0].select(); },
    focus() { inputs[0].focus(); },
    get locked() { return locked; },
  };
}

// ---------- Select all that apply ----------
function multiStep(step, color, onChange) {
  const picked = new Set();
  let locked = false;
  const grid = h('div', { class: 'multi-grid' });
  const btns = step.items.map((it, i) => {
    const b = h('button', { class: 'chip chip-big', html: richHtml(String(it)), onClick: () => {
      if (locked) return;
      if (picked.has(i)) picked.delete(i); else picked.add(i);
      b.classList.toggle('selected', picked.has(i));
      sfx.tap();
      onChange();
    } });
    grid.appendChild(b);
    return b;
  });
  const correct = new Set(step.correct);
  const el = h('div', { class: 'step step-q' }, prompt(step, color), h('div', { class: 'multi-hint' }, 'Select all that are correct.'), grid);
  return {
    el,
    kind: 'question',
    ready: () => picked.size > 0 || step.allowNone,
    check: () => {
      let ok = picked.size === correct.size;
      btns.forEach((b, i) => {
        const should = correct.has(i);
        if (picked.has(i) && !should) { b.classList.add('wrong'); ok = false; }
        if (picked.has(i) && should) b.classList.add('right');
        if (!picked.has(i) && should) ok = false;
      });
      return { ok, nudge: !ok && [...picked].every((i) => correct.has(i)) ? 'So far so good, but you missed some.' : undefined };
    },
    showAnswer() { btns.forEach((b, i) => { b.classList.remove('wrong'); b.classList.toggle('right', correct.has(i)); b.classList.toggle('selected', correct.has(i)); }); },
    solve() { step.correct.forEach((i) => { picked.add(i); btns[i].classList.add('selected'); }); onChange(); },
    lock() { locked = true; },
    unlock() { locked = false; btns.forEach((b) => b.classList.remove('wrong', 'right')); },
  };
}

// ---------- Put in order ----------
function orderStep(step, color, onChange) {
  const correctOrder = step.items.map(String);
  const rng = makeRng(correctOrder.join('|').length * 31 + correctOrder.length);
  let shuffled = rng.shuffle(correctOrder);
  for (let tries = 0; tries < 5 && shuffled.join() === correctOrder.join(); tries++) shuffled = rng.shuffle(correctOrder);
  let chosen = [];
  let locked = false;
  const slots = h('div', { class: 'order-slots' });
  const pool = h('div', { class: 'order-pool' });
  const render = () => {
    slots.replaceChildren(...correctOrder.map((_, i) => {
      const idx = chosen[i];
      return idx === undefined
        ? h('div', { class: 'order-slot empty' }, String(i + 1))
        : h('button', { class: 'order-slot filled chip chip-big', html: richHtml(shuffled[idx]), onClick: () => { if (!locked) { chosen.splice(i, 1); sfx.tap(); render(); onChange(); } } });
    }));
    pool.replaceChildren(...shuffled.map((label, i) => h('button', { class: 'chip chip-big' + (chosen.includes(i) ? ' used' : ''), disabled: chosen.includes(i), html: richHtml(label), onClick: () => { if (!locked && !chosen.includes(i)) { chosen.push(i); sfx.tap(); render(); onChange(); } } })));
  };
  render();
  const el = h('div', { class: 'step step-q' }, prompt(step, color),
    h('div', { class: 'order-ends' }, h('span', null, step.firstLabel || 'least'), h('span', null, step.lastLabel || 'greatest')),
    slots, pool, h('div', { class: 'widget-tip' }, `${tap()} the cards in order. ${tap()} a placed card to take it back.`));
  return {
    el,
    kind: 'question',
    ready: () => chosen.length === correctOrder.length,
    check: () => {
      const got = chosen.map((i) => shuffled[i]);
      const ok = got.every((g, i) => g === correctOrder[i]);
      [...slots.children].forEach((c, i) => c.classList.add(got[i] === correctOrder[i] ? 'right' : 'wrong'));
      return { ok };
    },
    showAnswer() {
      chosen = correctOrder.map((l) => shuffled.indexOf(l));
      render();
      [...slots.children].forEach((c) => c.classList.add('right'));
    },
    solve() { chosen = correctOrder.map((l) => shuffled.indexOf(l)); render(); onChange(); },
    lock() { locked = true; },
    unlock() { locked = false; render(); },
  };
}

// ---------- Match pairs ----------
function matchStep(step, color, onChange) {
  const n = step.pairs.length;
  const rng = makeRng(n * 97 + String(step.pairs[0][1]).length);
  let order = rng.shuffle([...Array(n).keys()]);
  if (order.every((v, i) => v === i)) order = order.reverse();
  const links = new Map(); // left index -> right index
  let selLeft = null;
  let locked = false;
  const palette = ['#4263EB', '#E8590C', '#2F9E44', '#AE3EC9', '#1098AD', '#D6336C'];
  const leftBtns = step.pairs.map((p, i) => h('button', { class: 'match-item', html: richHtml(String(p[0])), onClick: () => { if (locked) return; selLeft = selLeft === i ? null : i; sfx.tap(); paint(); } }));
  const rightBtns = order.map((pi) => h('button', { class: 'match-item', html: richHtml(String(step.pairs[pi][1])), onClick: () => {
    if (locked || selLeft === null) return;
    for (const [l, r] of links) if (r === pi) links.delete(l);
    links.set(selLeft, pi);
    selLeft = null;
    sfx.tap();
    paint();
    onChange();
  } }));
  const paint = () => {
    leftBtns.forEach((b, i) => {
      b.classList.toggle('selected', selLeft === i);
      const linked = links.has(i);
      b.style.borderColor = linked ? palette[i % palette.length] : '';
      b.style.background = linked ? palette[i % palette.length] + '18' : '';
    });
    rightBtns.forEach((b, k) => {
      const pi = order[k];
      const left = [...links].find(([, r]) => r === pi);
      b.style.borderColor = left ? palette[left[0] % palette.length] : '';
      b.style.background = left ? palette[left[0] % palette.length] + '18' : '';
    });
  };
  const el = h('div', { class: 'step step-q' }, prompt(step, color),
    h('div', { class: 'match-cols' }, h('div', { class: 'match-col' }, leftBtns), h('div', { class: 'match-col' }, rightBtns)),
    h('div', { class: 'widget-tip' }, `${tap()} an item on the left, then its partner on the right.`));
  return {
    el,
    kind: 'question',
    ready: () => links.size === n,
    check: () => {
      let ok = true;
      leftBtns.forEach((b, i) => {
        const good = links.get(i) === i;
        b.classList.toggle('wrong', !good);
        b.classList.toggle('right', good);
        if (!good) ok = false;
      });
      return { ok };
    },
    showAnswer() { for (let i = 0; i < n; i++) links.set(i, i); paint(); leftBtns.forEach((b) => { b.classList.remove('wrong'); b.classList.add('right'); }); },
    solve() { for (let i = 0; i < n; i++) links.set(i, i); paint(); onChange(); },
    lock() { locked = true; },
    unlock() { locked = false; leftBtns.forEach((b) => b.classList.remove('wrong', 'right')); },
  };
}

// ---------- Hands-on widget ----------
function widgetStep(step, color, onChange) {
  const ctl = makeWidget(step.widget, color, onChange);
  const el = h('div', { class: 'step step-q' }, prompt(step, color), ctl.el);
  return { ...ctl, el, kind: 'question' };
}

const STEP_TYPES = { learn: learnStep, choice: choiceStep, input: inputStep, multi: multiStep, order: orderStep, match: matchStep, widget: widgetStep };

export function renderStep(step, color, onChange) {
  const fn = STEP_TYPES[step.type];
  if (!fn) throw new Error('Unknown step type: ' + step.type);
  return fn(step, color, onChange);
}

export { answerText };
