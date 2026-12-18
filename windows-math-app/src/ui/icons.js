// Simple drawn icons for each unit, plus the app logo.
import { s } from '../lib/util.js';

const DRAW = {
  whole: (c, W) => [
    s('rect', { x: 8, y: 26, width: 9, height: 14, rx: 2, fill: c }),
    s('rect', { x: 19.5, y: 16, width: 9, height: 24, rx: 2, fill: c, opacity: 0.8 }),
    s('rect', { x: 31, y: 8, width: 9, height: 32, rx: 2, fill: c, opacity: 0.6 }),
  ],
  addition: (c, W) => [s('rect', { x: 20, y: 6, width: 8, height: 36, rx: 4, fill: c }), s('rect', { x: 6, y: 20, width: 36, height: 8, rx: 4, fill: c })],
  subtraction: (c, W) => [s('rect', { x: 6, y: 20, width: 36, height: 8, rx: 4, fill: c }), s('circle', { cx: 38, cy: 10, r: 4, fill: c, opacity: 0.4 })],
  multiplication: (c, W) => [
    s('rect', { x: 20, y: 4, width: 8, height: 40, rx: 4, fill: c, transform: 'rotate(45 24 24)' }),
    s('rect', { x: 20, y: 4, width: 8, height: 40, rx: 4, fill: c, transform: 'rotate(-45 24 24)' }),
  ],
  division: (c, W) => [s('rect', { x: 6, y: 20, width: 36, height: 8, rx: 4, fill: c }), s('circle', { cx: 24, cy: 10, r: 5, fill: c }), s('circle', { cx: 24, cy: 38, r: 5, fill: c })],
  fractions: (c, W) => [
    s('circle', { cx: 24, cy: 24, r: 18, fill: W, stroke: c, 'stroke-width': 3 }),
    s('path', { d: 'M24,24 L24,6 A18,18 0 1 1 6,24 Z', fill: c }),
  ],
  decimals: (c, W) => [
    s('text', { x: 24, y: 33, 'text-anchor': 'middle', 'font-size': 23, 'font-weight': 900, fill: c }, '0.5'),
  ],
  algebra: (c, W) => [s('text', { x: 24, y: 35, 'text-anchor': 'middle', 'font-size': 32, 'font-weight': 900, 'font-style': 'italic', fill: c }, 'x')],
  probability: (c, W) => [
    s('rect', { x: 8, y: 8, width: 32, height: 32, rx: 8, fill: c }),
    s('circle', { cx: 17, cy: 17, r: 3.5, fill: W }), s('circle', { cx: 24, cy: 24, r: 3.5, fill: W }), s('circle', { cx: 31, cy: 31, r: 3.5, fill: W }),
  ],
  data: (c, W) => [
    s('rect', { x: 8, y: 24, width: 8, height: 16, rx: 2, fill: c, opacity: 0.6 }),
    s('rect', { x: 20, y: 12, width: 8, height: 28, rx: 2, fill: c }),
    s('rect', { x: 32, y: 18, width: 8, height: 22, rx: 2, fill: c, opacity: 0.8 }),
  ],
  length: (c, W) => [
    s('rect', { x: 4, y: 16, width: 40, height: 16, rx: 3, fill: c, transform: 'rotate(-20 24 24)' }),
    ...[10, 16, 22, 28, 34].map((x, i) => s('rect', { x, y: 16, width: 2, height: i % 2 ? 6 : 9, fill: W, transform: 'rotate(-20 24 24)' })),
  ],
  shapes: (c, W) => [
    s('path', { d: 'M14,6 L24,22 L4,22 Z', fill: c }),
    s('circle', { cx: 34, cy: 14, r: 8, fill: c, opacity: 0.6 }),
    s('rect', { x: 14, y: 27, width: 18, height: 16, rx: 2, fill: c, opacity: 0.8 }),
  ],
  area: (c, W) => [
    s('rect', { x: 7, y: 7, width: 34, height: 34, rx: 3, fill: W, stroke: c, 'stroke-width': 3 }),
    s('rect', { x: 7, y: 24, width: 17, height: 17, fill: c }),
    s('rect', { x: 24, y: 24, width: 17, height: 17, fill: c, opacity: 0.6 }),
    s('rect', { x: 7, y: 7, width: 17, height: 17, fill: c, opacity: 0.6 }),
  ],
  volume: (c, W) => [
    s('path', { d: 'M24,6 L40,14 L24,22 L8,14 Z', fill: c, opacity: 0.6 }),
    s('path', { d: 'M8,14 L24,22 L24,42 L8,34 Z', fill: c }),
    s('path', { d: 'M40,14 L24,22 L24,42 L40,34 Z', fill: c, opacity: 0.8 }),
  ],
  position: (c, W) => [
    s('path', { d: 'M24,44 C24,44 10,28 10,19 A14,14 0 0 1 38,19 C38,28 24,44 24,44 Z', fill: c }),
    s('circle', { cx: 24, cy: 19, r: 5.5, fill: W }),
  ],
};

/** `cut` is the color for holes and dots in the icon (white, or the unit color when the icon itself is white). */
export function unitIcon(id, color, size = 48, cut = '#FFFFFF') {
  const svg = s('svg', { viewBox: '0 0 48 48', width: size, height: size, class: 'unit-icon', 'aria-hidden': 'true' });
  (DRAW[id] || DRAW.whole)(color, cut).forEach((el) => svg.appendChild(el));
  return svg;
}

/** App logo: a paper plane climbing off a dotted runway. */
export function logo(size = 36) {
  const svg = s('svg', { viewBox: '0 0 64 64', width: size, height: size, class: 'logo', 'aria-hidden': 'true' });
  svg.innerHTML = `
    <defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4C6EF5"/><stop offset="1" stop-color="#1C3FAA"/></linearGradient></defs>
    <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#lg)"/>
    <path d="M10 50 Q 24 46 32 36" fill="none" stroke="#FFD43B" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="1 6.5"/>
    <path d="M18 34 L54 12 L40 50 L33 38 Z" fill="#FFFFFF"/>
    <path d="M33 38 L54 12 L28 33 Z" fill="#D0DBFF"/>
    <path d="M33 38 L36 47 L40 50 Z" fill="#BAC8FF"/>`;
  return svg;
}
