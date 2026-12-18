// Turns the little markup used in lessons into HTML, and into plain words for read-aloud.
//
//   **bold**          bold
//   __word__          highlighted (in the unit's color)
//   {3/4}             a stacked fraction      {1 3/4}  a mixed number
//   4^2               exponent
//   [?]               an empty answer box
//   blank line        new paragraph
import { fractionWords } from './math.js';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const FRAC = (n, d) =>
  `<span class="frac"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;

export function richHtml(src) {
  if (src === null || src === undefined) return '';
  let t = escapeHtml(src);
  // mixed numbers {1 3/4}
  t = t.replace(/\{(-?\d+)\s+([^{}/\s]+)\/([^{}/\s]+)\}/g, (_, w, n, d) => `<span class="mixed">${w}${FRAC(n, d)}</span>`);
  // fractions {3/4}
  t = t.replace(/\{([^{}/]+)\/([^{}/]+)\}/g, (_, n, d) => FRAC(n.trim(), d.trim()));
  t = t.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  t = t.replace(/__(.+?)__/g, '<span class="hl">$1</span>');
  t = t.replace(/\^(\d+)/g, '<sup>$1</sup>');
  t = t.replace(/\[\?\]/g, '<span class="blank">?</span>');
  const paras = t.split(/\n\s*\n/).map((p) => p.replace(/\n/g, '<br>'));
  if (paras.length === 1) return paras[0];
  return paras.map((p) => `<p>${p}</p>`).join('');
}

/** Plain text for speech synthesis. */
export function speechText(src) {
  if (!src) return '';
  let t = String(src);
  t = t.replace(/\{(-?\d+)\s+(\d+)\/(\d+)\}/g, (_, w, n, d) => `${w} and ${fractionWords(n, Number(d))}`);
  t = t.replace(/\{([^{}/]+)\/([^{}/]+)\}/g, (_, n, d) => {
    const dn = Number(d.trim());
    return Number.isFinite(dn) ? fractionWords(n.trim(), dn) : `${n} over ${d}`;
  });
  t = t.replace(/\*\*|__/g, '');
  t = t.replace(/\[\?\]/g, ' blank ');
  t = t.replace(/(\d)\^2\b/g, '$1 squared').replace(/(\d)\^3\b/g, '$1 cubed').replace(/\^(\d+)/g, ' to the power of $1');
  t = t.replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/ − /g, ' minus ').replace(/−(\d)/g, 'negative $1');
  t = t.replace(/ - /g, ' minus ').replace(/ = /g, ' equals ').replace(/≈/g, ' is about ');
  t = t.replace(/ < /g, ' is less than ').replace(/ > /g, ' is greater than ');
  t = t.replace(/\bcm²/g, 'square centimeters').replace(/\bm²/g, 'square meters').replace(/\bin²/g, 'square inches').replace(/\bft²/g, 'square feet');
  t = t.replace(/\bkm²/g, 'square kilometers').replace(/\bmi²/g, 'square miles');
  t = t.replace(/\bcm³/g, 'cubic centimeters').replace(/\bm³/g, 'cubic meters').replace(/\bft³/g, 'cubic feet').replace(/\bin³/g, 'cubic inches');
  t = t.replace(/(\d)%/g, '$1 percent');
  t = t.replace(/\n+/g, '. ');
  return t.replace(/\s+/g, ' ').trim();
}

/** Strip markup to show plain text (e.g. in lists). */
export function plainText(src) {
  return String(src || '')
    .replace(/\{(-?\d+)\s+(\d+)\/(\d+)\}/g, '$1 $2/$3')
    .replace(/\{([^{}/]+)\/([^{}/]+)\}/g, '$1/$2')
    .replace(/\*\*|__/g, '')
    .replace(/\[\?\]/g, '?');
}
