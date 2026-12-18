// Helpers for writing lessons and practice generators.
import { fmt } from '../lib/util.js';

export const learn = (title, text, extra = {}) => ({ type: 'learn', title, text, ...extra });
export const example = (title, text, reveal, extra = {}) => ({ type: 'learn', example: true, title, text, reveal, ...extra });
export const choice = (text, choices, answer, explain, extra = {}) => ({ type: 'choice', text, choices, answer, explain, ...extra });
export const input = (text, answer, explain, extra = {}) => ({ type: 'input', text, answer, explain, ...extra });
export const multi = (text, items, correct, explain, extra = {}) => ({ type: 'multi', text, items, correct, explain, ...extra });
export const order = (text, items, explain, extra = {}) => ({ type: 'order', text, items, explain, ...extra });
export const match = (text, pairs, explain, extra = {}) => ({ type: 'match', text, pairs, explain, ...extra });
export const widget = (text, w, explain, extra = {}) => ({ type: 'widget', text, widget: w, explain, ...extra });

/** Show a number with commas, and a real minus sign for negatives. */
export const n = (v) => (v < 0 ? '−' + fmt(-v) : fmt(v));

/**
 * Multiple choice from the right answer and some wrong ones (duplicates removed).
 * extra.fixed keeps the given order (for things like <, >, =).
 */
export function mcq(rng, text, correct, wrongs, explain, extra = {}) {
  const { show = (v) => (typeof v === 'number' ? n(v) : String(v)), fixed = false, count = 4, ...rest } = extra;
  const seen = new Set([show(correct)]);
  const opts = [correct];
  for (const w of wrongs) {
    const k = show(w);
    if (!seen.has(k) && opts.length < count) {
      seen.add(k);
      opts.push(w);
    }
  }
  const idx = fixed ? opts.map((_, i) => i) : rng.shuffle(opts.map((_, i) => i));
  return { type: 'choice', text, choices: idx.map((i) => show(opts[i])), answer: idx.indexOf(0), explain, ...rest };
}

/** Choice with fixed options (e.g. ['<', '>', '=']) where `answer` is one of the options. */
export function pickFrom(text, options, answer, explain, extra = {}) {
  return { type: 'choice', text, choices: options, answer: options.indexOf(answer), explain, ...extra };
}

/** Wrong answers near the right one, for distractors. */
export function near(rng, v, spread = 3, count = 6, min = 0) {
  const out = new Set();
  let guard = 0;
  while (out.size < count && guard++ < 100) {
    const d = rng.int(1, spread) * (rng.chance(0.5) ? 1 : -1);
    const w = v + d;
    if (w !== v && w >= min) out.add(w);
  }
  return [...out];
}

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

function under1000(v) {
  const parts = [];
  const hund = Math.floor(v / 100);
  const rest = v % 100;
  if (hund) parts.push(`${ONES[hund]} hundred`);
  if (rest) {
    if (rest < 20) parts.push(ONES[rest]);
    else parts.push(TENS[Math.floor(rest / 10)] + (rest % 10 ? '-' + ONES[rest % 10] : ''));
  }
  return parts.join(' ');
}

/** 2050007 -> "two million, fifty thousand, seven" */
export function words(v) {
  if (v === 0) return 'zero';
  const out = [];
  const m = Math.floor(v / 1e6), th = Math.floor((v % 1e6) / 1000), rest = v % 1000;
  if (m) out.push(`${under1000(m)} million`);
  if (th) out.push(`${under1000(th)} thousand`);
  if (rest) out.push(under1000(rest));
  return out.join(', ');
}

export const PLACES = { 1: 'ones', 10: 'tens', 100: 'hundreds', 1000: 'thousands', 10000: 'ten thousands', 100000: 'hundred thousands', 1000000: 'millions' };

/** Length units for measurement questions: short form for pictures, full name for sentences. */
export const LEN_UNITS = [
  { ab: 'cm', name: 'centimeters' },
  { ab: 'm', name: 'meters' },
  { ab: 'in.', name: 'inches' },
  { ab: 'ft', name: 'feet' },
];
