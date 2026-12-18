// Small helpers shared by the whole app: building DOM/SVG, number formatting, random numbers.

const SVG_NS = 'http://www.w3.org/2000/svg';

function applyAttrs(el, attrs, isSvg) {
  if (!attrs) return;
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') {
      if (isSvg) el.setAttribute('class', v);
      else el.className = v;
    } else if (k === 'style' && typeof v === 'object') {
      for (const [sk, sv] of Object.entries(v)) {
        if (sv === null || sv === undefined) continue;
        if (sk.startsWith('--')) el.style.setProperty(sk, sv); // CSS variables need setProperty
        else el.style[sk] = sv;
      }
    } else if (k === 'html') {
      el.innerHTML = v;
    } else if (k.startsWith('on') && typeof v === 'function') {
      el.addEventListener(k.slice(2).toLowerCase(), v);
    } else if (k === 'dataset') {
      Object.assign(el.dataset, v);
    } else if (v === true) {
      el.setAttribute(k, '');
    } else {
      el.setAttribute(k, String(v));
    }
  }
}

function append(el, children) {
  for (const c of children) {
    if (c === null || c === undefined || c === false) continue;
    if (Array.isArray(c)) append(el, c);
    else if (c instanceof Node) el.appendChild(c);
    else el.appendChild(document.createTextNode(String(c)));
  }
}

/** Create an HTML element: h('div', {class: 'x', onClick: fn}, 'text', child) */
export function h(tag, attrs, ...children) {
  const el = document.createElement(tag);
  applyAttrs(el, attrs, false);
  append(el, children);
  return el;
}

/** Create an SVG element. */
export function s(tag, attrs, ...children) {
  const el = document.createElementNS(SVG_NS, tag);
  applyAttrs(el, attrs, true);
  append(el, children);
  return el;
}

export function clear(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
  return el;
}

/** Format a number for kids: commas for thousands, no floating point noise. */
export function fmt(n) {
  if (typeof n !== 'number' || !isFinite(n)) return String(n);
  const r = Math.round(n * 1e9) / 1e9;
  return r.toLocaleString('en-US', { maximumFractionDigits: 6 });
}

/** Same as fmt but without thousands commas (for 4-digit numbers in some contexts). */
export function plain(n) {
  const r = Math.round(n * 1e9) / 1e9;
  return r.toLocaleString('en-US', { maximumFractionDigits: 6, useGrouping: false });
}

/** Fix decimal noise: dec(0.1 + 0.2) -> 0.3 */
export function dec(n, places = 6) {
  return Number(Number(n).toFixed(places));
}

/** Seeded random number generator (mulberry32) with handy helpers. */
export function makeRng(seed = Math.floor(Math.random() * 2 ** 31)) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const r = {
    seed,
    next,
    /** integer in [lo, hi] inclusive */
    int(lo, hi) {
      return lo + Math.floor(next() * (hi - lo + 1));
    },
    pick(arr) {
      return arr[Math.floor(next() * arr.length)];
    },
    shuffle(arr) {
      const a2 = arr.slice();
      for (let i = a2.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a2[i], a2[j]] = [a2[j], a2[i]];
      }
      return a2;
    },
    chance(p) {
      return next() < p;
    },
    /** pick n distinct items */
    sample(arr, n) {
      return r.shuffle(arr).slice(0, n);
    },
  };
  return r;
}

export function todayKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function daysBetween(aKey, bKey) {
  const a = new Date(aKey + 'T12:00:00');
  const b = new Date(bKey + 'T12:00:00');
  return Math.round((b - a) / 86400000);
}

export function sleep(ms) {
  return new Promise((res) => setTimeout(res, ms));
}

/** True on phones and tablets (finger, not mouse). */
export const isTouch = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
/** "Tap" on touch screens, "Click" with a mouse. */
export const tap = (lower = false) => {
  const w = isTouch() ? 'Tap' : 'Click';
  return lower ? w.toLowerCase() : w;
};
