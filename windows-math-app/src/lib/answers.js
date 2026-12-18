// Checks typed answers. Kids type numbers many ways ("1,000", "1000", " 1000 "),
// so this is forgiving about format but strict about value.
import { gcd } from './math.js';

const NUM_RE = /^[+-]?(\d+\.?\d*|\.\d+)$/;

/** Parse a typed number. Returns null if it is not a clean number. */
export function parseNum(raw) {
  if (raw === null || raw === undefined) return null;
  let t = String(raw).trim().replace(/[\u2212\u2013\u2014]/g, '-').replace(/[$\s]/g, '');
  // allow 1,000 and 1,000,000 but not 1,00
  if (t.includes(',')) {
    if (!/^[+-]?\d{1,3}(,\d{3})+(\.\d*)?$/.test(t)) return null;
    t = t.replace(/,/g, '');
  }
  if (t.endsWith('%')) t = t.slice(0, -1);
  if (!NUM_RE.test(t)) return null;
  return Number(t);
}

export function sameNum(a, b) {
  return a !== null && b !== null && Math.abs(a - b) < 1e-9;
}

/**
 * Check an answer.
 *   kind 'number'    answer: 12          value: "12"
 *   kind 'fraction'  answer: [3, 4]      value: {w, n, d}  (w optional)
 *                    options: exact (must match numerator and denominator), simplest, mixed
 *   kind 'pair'      answer: [3, -2]     value: [x, y]
 *   kind 'remainder' answer: [7, 2]      value: [q, r]
 *   kind 'text'      answer: 'acute' or ['acute', 'an acute angle']
 * Returns { ok, nudge } where nudge is a gentle message for "almost" answers.
 */
export function check(step, value) {
  const kind = step.kind || 'number';
  if (kind === 'number') {
    const v = parseNum(value);
    if (v === null) return { ok: false, nudge: 'Type a number, like 42 or 3.5.' };
    const answers = Array.isArray(step.answer) ? step.answer : [step.answer];
    return { ok: answers.some((a) => sameNum(v, a)) };
  }
  if (kind === 'text') {
    const norm = (x) => String(x).trim().toLowerCase().replace(/\s+/g, ' ').replace(/[.!]$/, '');
    const answers = Array.isArray(step.answer) ? step.answer : [step.answer];
    return { ok: answers.some((a) => norm(a) === norm(value)) };
  }
  if (kind === 'pair' || kind === 'remainder') {
    const a = parseNum(value?.[0]);
    const b = parseNum(value?.[1]);
    if (a === null || b === null) return { ok: false, nudge: 'Fill in both boxes.' };
    return { ok: sameNum(a, step.answer[0]) && sameNum(b, step.answer[1]) };
  }
  if (kind === 'fraction') {
    const w = value?.w === undefined || value.w === '' ? 0 : parseNum(value.w);
    const n = parseNum(value?.n);
    const d = parseNum(value?.d);
    if (w === null || n === null || d === null) return { ok: false, nudge: 'Fill in the top and bottom numbers.' };
    if (d === 0) return { ok: false, nudge: 'The bottom number can’t be 0.' };
    const [an, ad, aw = 0] = step.answer; // answer may be [n, d] or [n, d, w] for mixed
    const target = aw + an / ad;
    const got = w + n / d;
    if (Math.abs(target - got) > 1e-9) return { ok: false };
    if (step.exact) {
      const ok = n === an && d === ad && w === aw;
      return ok ? { ok } : { ok: false, nudge: `That has the right value, but use the numbers asked for.` };
    }
    if (step.mixed && target > 1 && (n >= d || (w === 0 && target >= 1))) {
      return { ok: false, nudge: 'Right value! Now write it as a mixed number (a whole number and a fraction).' };
    }
    if (step.simplest && gcd(n, d) !== 1) {
      return { ok: false, nudge: 'Right value! Can you simplify it? Divide the top and bottom by the same number.' };
    }
    return { ok: true };
  }
  throw new Error('Unknown answer kind ' + kind);
}

/** The answer written out for "the answer was ..." messages. */
export function answerText(step) {
  const kind = step.kind || 'number';
  const f = (x) => Number(x).toLocaleString('en-US', { maximumFractionDigits: 6 });
  if (step.answerText) return step.answerText;
  if (kind === 'number') {
    const a = Array.isArray(step.answer) ? step.answer[0] : step.answer;
    return (step.prefix || '') + f(a) + (step.suffix ? ' ' + step.suffix : '');
  }
  if (kind === 'text') return Array.isArray(step.answer) ? step.answer[0] : step.answer;
  if (kind === 'pair') return `(${f(step.answer[0])}, ${f(step.answer[1])})`;
  if (kind === 'remainder') return `${f(step.answer[0])} R ${f(step.answer[1])}`;
  if (kind === 'fraction') {
    const [n, d, w] = step.answer;
    return w ? `{${w} ${n}/${d}}` : `{${n}/${d}}`;
  }
  return '';
}
