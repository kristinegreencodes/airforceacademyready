// Checks every lesson step and runs every practice generator with many seeds,
// so broken questions (wrong answer index, NaN, impossible widget targets...)
// are caught before a student ever sees them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { UNITS, ALL_LESSONS } from '../src/content/index.js';
import { VISUAL_KINDS } from '../src/ui/visuals.js';
import { WIDGET_TYPES } from '../src/ui/widgets.js';
import { check } from '../src/lib/answers.js';
import { allowedOps, doOp } from '../src/ui/widgets-logic.js';
import { makeRng } from '../src/lib/util.js';

const STEP_TYPES = ['learn', 'choice', 'input', 'multi', 'order', 'match', 'widget'];
const HEX = /^#[0-9a-fA-F]{6}$/;
const SEEDS = 250;

function visuals(spec) {
  if (!spec) return [];
  return Array.isArray(spec) ? spec : [spec];
}

function checkVisual(v, where) {
  assert.ok(VISUAL_KINDS.includes(v.kind), `${where}: unknown visual kind "${v.kind}"`);
  if (v.kind === 'spinner') v.sections.forEach((s) => assert.match(s.color, HEX, `${where}: spinner color`));
  if (v.kind === 'bag') v.items.forEach((s) => { assert.match(s.color, HEX, `${where}: bag color`); assert.ok(s.count > 0, `${where}: bag count`); });
  if (v.kind === 'dotplot') v.data.forEach((d) => assert.ok(d >= v.min && d <= v.max, `${where}: dot plot data out of range`));
  if (v.kind === 'linegraph') {
    assert.equal(v.values.length, v.xLabels.length, `${where}: line graph labels`);
    v.values.forEach((d) => assert.ok(d >= 0 && d <= v.yMax, `${where}: line graph value out of range`));
  }
  if (v.kind === 'coord') {
    const { xmin = 0, xmax = 8, ymin = 0, ymax = 8 } = v;
    (v.points || []).forEach((p) => assert.ok(p.x >= xmin && p.x <= xmax && p.y >= ymin && p.y <= ymax, `${where}: point off the grid`));
  }
  if (v.kind === 'ruler' && v.length !== undefined) assert.ok(v.length <= (v.max || (v.unit === 'cm' ? 10 : 6)), `${where}: ruler bar too long`);
  if (v.kind === 'gridshape') assert.ok(v.cells.every((r) => /^[#.]+$/.test(r)), `${where}: grid shape cells`);
  if (v.kind === 'cubes') assert.ok(v.l > 0 && v.w > 0 && v.h > 0, `${where}: cube dimensions`);
}

function evalTokens(tokens) {
  let t = [...tokens];
  let guard = 0;
  while (t.length > 1 && guard++ < 50) {
    const ops = allowedOps(t);
    assert.ok(ops.length > 0, 'order of operations: no allowed operation');
    t = doOp(t, ops[0]);
  }
  return Number(t[0]);
}

function checkWidget(w, where) {
  assert.ok(WIDGET_TYPES.includes(w.type), `${where}: unknown widget "${w.type}"`);
  if (w.type === 'numberline') assert.ok(w.target >= w.min && w.target <= w.max, `${where}: number line target off the line`);
  if (w.type === 'coord') {
    const { xmin = 0, xmax = 8, ymin = 0, ymax = 8 } = w;
    const [x, y] = w.target;
    assert.ok(x >= xmin && x <= xmax && y >= ymin && y <= ymax, `${where}: coord target off the grid`);
    (w.given || []).forEach((p) => assert.ok(p.x >= xmin && p.x <= xmax && p.y >= ymin && p.y <= ymax, `${where}: given point off the grid`));
  }
  if (w.type === 'grid') {
    const rows = w.rows || 8, cols = w.cols || 10;
    if (w.width && w.height) assert.ok((w.width <= cols && w.height <= rows) || (w.height <= cols && w.width <= rows), `${where}: grid too small`);
    else {
      let possible = false;
      for (let a = 1; a <= cols; a++) {
        const b = w.area / a;
        if (Number.isInteger(b) && b <= rows && (!w.notSquare || a !== b) && (!w.notLine || (a > 1 && b > 1)) && (!w.width || a === w.width || b === w.width)) possible = true;
      }
      assert.ok(possible, `${where}: no rectangle fits the grid`);
    }
  }
  if (w.type === 'bins') {
    assert.ok(w.items.length >= 2, `${where}: bins need items`);
    w.items.forEach((it) => assert.ok(Number.isInteger(it.bin) && it.bin >= 0 && it.bin < w.bins.length, `${where}: bad bin index`));
  }
  if (w.type === 'dotplot') w.data.forEach((d) => assert.ok(d >= w.min && d <= w.max, `${where}: dot plot data out of range`));
  if (w.type === 'fraction') {
    if (w.target !== undefined) assert.ok(w.target >= 0 && w.target <= (w.d || Math.max(...(w.denoms || [12]))), `${where}: fraction target`);
  }
  if (w.type === 'column') {
    assert.ok(['+', '−', '×'].includes(w.op), `${where}: column op`);
    if (w.op === '−') assert.ok(Number(w.a) >= Number(w.b), `${where}: column subtraction would go negative`);
  }
  if (w.type === 'oop') {
    const v = evalTokens(w.tokens);
    assert.ok(Number.isFinite(v), `${where}: order of operations did not finish`);
    if (w.answer !== undefined) assert.equal(v, w.answer, `${where}: order of operations answer`);
  }
}

function sampleValue(step) {
  const kind = step.kind || 'number';
  const a = step.answer;
  if (kind === 'number') return String(Array.isArray(a) ? a[0] : a);
  if (kind === 'text') return Array.isArray(a) ? a[0] : a;
  if (kind === 'pair' || kind === 'remainder') return [String(a[0]), String(a[1])];
  if (kind === 'fraction') return { n: String(a[0]), d: String(a[1]), w: a[2] ? String(a[2]) : '' };
  throw new Error('kind ' + kind);
}

function checkStep(step, where) {
  const json = JSON.stringify(step);
  assert.ok(!/undefined|NaN|Infinity|\[object Object\]/.test(json), `${where}: text contains undefined/NaN: ${json.slice(0, 300)}`);
  assert.ok(STEP_TYPES.includes(step.type), `${where}: unknown step type ${step.type}`);
  if (step.type !== 'learn') assert.ok(step.text, `${where}: question has no text`);
  if (step.type === 'learn') assert.ok(step.title || step.text, `${where}: empty learn card`);
  // ** must be balanced so bold text renders
  const texts = [step.title, step.text, step.explain, step.hint, step.tip].filter(Boolean);
  texts.forEach((t) => assert.equal((t.match(/\*\*/g) || []).length % 2, 0, `${where}: unbalanced ** in "${t}"`));
  visuals(step.visual).forEach((v) => checkVisual(v, where));
  (step.reveal || []).forEach((r) => typeof r === 'object' && visuals(r.visual).forEach((v) => checkVisual(v, where)));

  if (step.type === 'choice') {
    assert.ok(Array.isArray(step.choices) && step.choices.length >= 2, `${where}: needs 2+ choices`);
    assert.ok(Number.isInteger(step.answer) && step.answer >= 0 && step.answer < step.choices.length, `${where}: choice answer index ${step.answer} out of range (${JSON.stringify(step.choices)})`);
    const keys = step.choices.map((c) => (typeof c === 'string' ? c : JSON.stringify(c)));
    assert.equal(new Set(keys).size, keys.length, `${where}: duplicate choices ${JSON.stringify(keys)}`);
    step.choices.forEach((c) => typeof c === 'object' && visuals(c.visual).forEach((v) => checkVisual(v, where)));
    assert.ok(step.explain, `${where}: choice needs explain`);
  }
  if (step.type === 'input') {
    assert.ok(step.answer !== undefined && step.answer !== null, `${where}: input has no answer`);
    const kind = step.kind || 'number';
    if (kind === 'number') (Array.isArray(step.answer) ? step.answer : [step.answer]).forEach((a) => assert.ok(typeof a === 'number' && Number.isFinite(a), `${where}: number answer is not a number: ${JSON.stringify(step.answer)}`));
    if (kind === 'fraction') assert.ok(step.answer[1] > 0, `${where}: zero denominator`);
    const res = check(step, sampleValue(step));
    assert.ok(res.ok, `${where}: the stored answer is marked wrong (${JSON.stringify(step.answer)}, ${res.nudge || ''})`);
    assert.ok(step.explain, `${where}: input needs explain`);
  }
  if (step.type === 'multi') {
    assert.ok(step.items.length >= 3, `${where}: multi needs items`);
    assert.ok(step.allowNone || step.correct.length > 0, `${where}: multi needs a correct item`);
    step.correct.forEach((i) => assert.ok(Number.isInteger(i) && i >= 0 && i < step.items.length, `${where}: multi index`));
    assert.equal(new Set(step.items.map(String)).size, step.items.length, `${where}: duplicate multi items`);
  }
  if (step.type === 'order') {
    assert.ok(step.items.length >= 3, `${where}: order needs 3+ items`);
    assert.equal(new Set(step.items).size, step.items.length, `${where}: duplicate order items`);
  }
  if (step.type === 'match') {
    assert.ok(step.pairs.length >= 2, `${where}: match needs pairs`);
    assert.equal(new Set(step.pairs.map((p) => p[0])).size, step.pairs.length, `${where}: duplicate left side`);
    assert.equal(new Set(step.pairs.map((p) => p[1])).size, step.pairs.length, `${where}: duplicate right side`);
  }
  if (step.type === 'widget') checkWidget(step.widget, where);
}

test('there are 15 units with unique ids and colors', () => {
  assert.equal(UNITS.length, 15);
  assert.equal(new Set(UNITS.map((u) => u.id)).size, 15);
  UNITS.forEach((u) => assert.match(u.color, HEX, `${u.id} color`));
});

test('every lesson has an id, steps and practice', () => {
  const ids = ALL_LESSONS.map((x) => x.lesson.id);
  assert.equal(new Set(ids).size, ids.length, 'lesson ids are unique');
  for (const { unit, lesson } of ALL_LESSONS) {
    assert.ok(lesson.title && lesson.short && lesson.blurb, `${lesson.id}: needs title/short/blurb`);
    assert.ok(lesson.steps.length >= 3, `${lesson.id}: needs 3+ steps`);
    assert.ok(lesson.steps.some((s) => s.type !== 'learn'), `${lesson.id}: needs at least one question`);
    assert.ok([].concat(lesson.practice || []).length >= 1, `${lesson.id}: needs a practice generator`);
    assert.ok(unit.color);
  }
});

test('every written lesson step is valid', () => {
  for (const { lesson } of ALL_LESSONS) lesson.steps.forEach((s, i) => checkStep(s, `${lesson.id} step ${i + 1}`));
});

test('every practice generator makes valid questions for many seeds', () => {
  for (const { lesson } of ALL_LESSONS) {
    [].concat(lesson.practice).forEach((gen, gi) => {
      for (let seed = 1; seed <= SEEDS; seed++) {
        const rng = makeRng(seed * 7919 + gi);
        let step;
        assert.doesNotThrow(() => { step = gen(rng); }, `${lesson.id} generator ${gi + 1} threw (seed ${seed})`);
        assert.ok(step && typeof step === 'object', `${lesson.id} generator ${gi + 1} returned nothing (seed ${seed})`);
        assert.notEqual(step.type, 'learn', `${lesson.id} generator ${gi + 1} made a learn card`);
        checkStep(step, `${lesson.id} generator ${gi + 1} seed ${seed}`);
      }
    });
  }
});

test('generators give some variety', () => {
  for (const { lesson } of ALL_LESSONS) {
    [].concat(lesson.practice).forEach((gen, gi) => {
      const seen = new Set();
      for (let seed = 1; seed <= 40; seed++) seen.add(JSON.stringify(gen(makeRng(seed))));
      assert.ok(seen.size >= 5, `${lesson.id} generator ${gi + 1} only makes ${seen.size} different questions`);
    });
  }
});
