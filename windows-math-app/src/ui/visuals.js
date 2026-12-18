// Pictures for lessons. Each lesson step can carry `visual: {kind: ..., ...}`.
// Everything is drawn as SVG/HTML so it stays sharp at any window size.
import { h, s, fmt, dec, makeRng } from '../lib/util.js';
import { richHtml } from '../lib/text.js';
import { sfx } from '../lib/sound.js';

let uidCounter = 0;
const uid = (p) => `${p}${++uidCounter}`;

const INK = '#2B2A26';
const MUTED = '#8C877B';
const GRIDLINE = '#E4E0D5';

function svgBox(w, hgt, cls = '') {
  return s('svg', { viewBox: `0 0 ${w} ${hgt}`, class: 'vis-svg ' + cls, width: w, height: hgt, role: 'img' });
}

function arrowMarker(svg, color = INK) {
  const id = uid('arr');
  svg.appendChild(
    s('defs', null, s('marker', { id, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' },
      s('path', { d: 'M0,0 L10,5 L0,10 z', fill: color })))
  );
  return `url(#${id})`;
}

/** Small stacked fraction inside SVG. */
function svgFrac(x, y, n, d, size = 15, color = INK) {
  const g = s('g', { class: 'svg-frac' });
  g.appendChild(s('text', { x, y: y - 3, 'text-anchor': 'middle', 'font-size': size, fill: color, 'font-weight': 700 }, String(n)));
  g.appendChild(s('line', { x1: x - size * 0.55, x2: x + size * 0.55, y1: y + 1, y2: y + 1, stroke: color, 'stroke-width': 1.6 }));
  g.appendChild(s('text', { x, y: y + size + 1, 'text-anchor': 'middle', 'font-size': size, fill: color, 'font-weight': 700 }, String(d)));
  return g;
}

function label(x, y, text, opts = {}) {
  return s('text', { x, y, 'text-anchor': opts.anchor || 'middle', 'font-size': opts.size || 16, fill: opts.color || INK, 'font-weight': opts.weight || 700, ...(opts.attrs || {}) }, String(text));
}

// ---------- Number line ----------
export function numberLineSvg(sp, color, opts = {}) {
  const W = sp.width || 680;
  const hasHops = sp.hops && sp.hops.length;
  const top = hasHops ? 60 : 30;
  const H = top + (sp.fractions ? 62 : 50);
  const padX = 34;
  const { min, max } = sp;
  const step = sp.step || 1;
  const n = Math.round((max - min) / step);
  const X = (v) => padX + ((v - min) / (max - min)) * (W - 2 * padX);
  const y = top;
  const svg = svgBox(W, H, 'numberline');
  const arrow = arrowMarker(svg);
  svg.appendChild(s('line', { x1: 8, x2: W - 8, y1: y, y2: y, stroke: INK, 'stroke-width': 2.5, 'marker-start': arrow, 'marker-end': arrow }));
  if (sp.highlight) {
    svg.appendChild(s('line', { x1: X(sp.highlight[0]), x2: X(sp.highlight[1]), y1: y, y2: y, stroke: color, 'stroke-width': 7, 'stroke-linecap': 'round', opacity: 0.8 }));
  }
  const labelEvery = sp.labelEvery || (n <= 20 ? 1 : Math.ceil(n / 10));
  for (let i = 0; i <= n; i++) {
    const v = dec(min + i * step, 6);
    const major = i % labelEvery === 0 || (sp.majorEvery && i % sp.majorEvery === 0);
    svg.appendChild(s('line', { x1: X(v), x2: X(v), y1: y - (major ? 10 : 6), y2: y + (major ? 10 : 6), stroke: INK, 'stroke-width': major ? 2 : 1.4 }));
    if (i % labelEvery === 0 && !(sp.hideLabels && sp.hideLabels.includes(v))) {
      if (sp.fractions) {
        const num = Math.round(v * sp.fractions);
        if (num % sp.fractions === 0) svg.appendChild(label(X(v), y + 34, num / sp.fractions, { size: 16 }));
        else svg.appendChild(svgFrac(X(v), y + 28, num, sp.fractions, 14));
      } else {
        const txt = sp.labelFmt ? sp.labelFmt(v) : v < 0 ? '−' + fmt(-v) : fmt(v);
        svg.appendChild(label(X(v), y + 32, txt, { size: sp.small ? 13 : 16 }));
      }
    }
  }
  (sp.hops || []).forEach((hp) => {
    const x1 = X(hp.from), x2 = X(hp.to);
    const mid = (x1 + x2) / 2;
    const lift = Math.min(46, 18 + Math.abs(x2 - x1) / 5);
    const hopArrow = arrowMarker(svg, hp.color || color);
    svg.appendChild(s('path', { d: `M${x1},${y - 6} Q${mid},${y - lift} ${x2},${y - 6}`, fill: 'none', stroke: hp.color || color, 'stroke-width': 2.5, 'marker-end': hopArrow }));
    if (hp.label) svg.appendChild(label(mid, y - lift / 2 - 8, hp.label, { size: 14, color: hp.color || color }));
  });
  (sp.points || []).forEach((p) => {
    svg.appendChild(s('circle', { cx: X(p.v), cy: y, r: 8, fill: p.color || color, stroke: '#fff', 'stroke-width': 2.5 }));
    if (p.label) svg.appendChild(label(X(p.v), y - 16, p.label, { size: 15, color: p.color || color }));
  });
  if (opts.returnScale) return { svg, X, y, W, H, padX };
  return svg;
}

// ---------- Fraction bars ----------
function fractionBars(sp, color) {
  const wrap = h('div', { class: 'vis-fbars' });
  const W = sp.width || 460;
  sp.bars.forEach((b) => {
    const svg = svgBox(W, 50);
    const pw = (W - 4) / b.d;
    for (let i = 0; i < b.d; i++) {
      svg.appendChild(s('rect', { x: 2 + i * pw, y: 3, width: pw, height: 44, fill: i < b.n ? b.color || color : '#fff', stroke: INK, 'stroke-width': 2, rx: 0 }));
      if (b.partLabels) svg.appendChild(svgFrac(2 + i * pw + pw / 2, 22, 1, b.d, 13, i < b.n ? '#fff' : INK));
    }
    wrap.appendChild(h('div', { class: 'vis-fbar-row' }, svg, b.label === false ? null : h('span', { class: 'vis-fbar-label', html: richHtml(b.label || `{${b.n}/${b.d}}`) })));
  });
  return wrap;
}

// ---------- Fraction circle ----------
function pie(sp, color) {
  const size = sp.size || 150;
  const svg = svgBox(size, size);
  const c = size / 2, r = size / 2 - 4;
  for (let i = 0; i < sp.d; i++) {
    const a0 = (i / sp.d) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i + 1) / sp.d) * Math.PI * 2 - Math.PI / 2;
    const large = a1 - a0 > Math.PI ? 1 : 0;
    const d = sp.d === 1
      ? `M${c - r},${c} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0`
      : `M${c},${c} L${c + r * Math.cos(a0)},${c + r * Math.sin(a0)} A${r},${r} 0 ${large} 1 ${c + r * Math.cos(a1)},${c + r * Math.sin(a1)} Z`;
    svg.appendChild(s('path', { d, fill: i < sp.n ? color : '#fff', stroke: INK, 'stroke-width': 2 }));
  }
  return svg;
}

// ---------- Hundred grid / tenths strip ----------
function hundredGrid(sp, color) {
  const cell = sp.cell || 22;
  const cols = sp.tenths ? 10 : 10;
  const rows = sp.tenths ? 1 : 10;
  const svg = svgBox(cols * cell + 4, rows * cell + 4);
  let k = 0;
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const filled = k < sp.n;
      svg.appendChild(s('rect', { x: 2 + c * cell, y: 2 + r * cell, width: cell, height: cell, fill: filled ? color : '#fff', stroke: '#B9B3A5', 'stroke-width': 1 }));
      k++;
    }
  }
  svg.appendChild(s('rect', { x: 2, y: 2, width: cols * cell, height: rows * cell, fill: 'none', stroke: INK, 'stroke-width': 2 }));
  return svg;
}

// ---------- Dots array ----------
function dotArray(sp, color) {
  const gap = sp.gap || 34;
  const extra = sp.extra || 0;
  const rowsTotal = sp.rows + (extra ? 1 : 0);
  const W = Math.max(sp.cols, extra) * gap + 10;
  const svg = svgBox(W, rowsTotal * gap + 10);
  for (let r = 0; r < sp.rows; r++)
    for (let c = 0; c < sp.cols; c++)
      svg.appendChild(s('circle', { cx: 5 + gap / 2 + c * gap, cy: 5 + gap / 2 + r * gap, r: gap * 0.32, fill: color }));
  for (let c = 0; c < extra; c++)
    svg.appendChild(s('circle', { cx: 5 + gap / 2 + c * gap, cy: 5 + gap / 2 + sp.rows * gap, r: gap * 0.32, fill: '#F08C00' }));
  return svg;
}

// ---------- Place value chart ----------
const PLACE_LABELS = {
  6: 'Millions', 5: 'Hundred thousands', 4: 'Ten thousands', 3: 'Thousands', 2: 'Hundreds', 1: 'Tens', 0: 'Ones',
  [-1]: 'Tenths', [-2]: 'Hundredths', [-3]: 'Thousandths',
};
function placeValue(sp, color) {
  const str = String(sp.n);
  const [intPart, decPart = ''] = str.split('.');
  const minInt = sp.minInt || intPart.length;
  const ip = intPart.padStart(minInt, ' ');
  const cols = [];
  for (let i = 0; i < ip.length; i++) cols.push({ p: ip.length - 1 - i, d: ip[i] });
  const decCols = Math.max(decPart.length, sp.minDec || 0);
  for (let i = 0; i < decCols; i++) cols.push({ p: -(i + 1), d: decPart[i] || ' ' });
  const table = h('table', { class: 'vis-pv' });
  const head = h('tr');
  const row = h('tr');
  cols.forEach((c, i) => {
    const hl = sp.highlight === c.p;
    if (c.p === -1) {
      head.appendChild(h('th', { class: 'pv-dot' }, ''));
      row.appendChild(h('td', { class: 'pv-dot' }, '.'));
    }
    head.appendChild(h('th', { class: hl ? 'hl-col' : '', style: hl ? { background: color } : null }, PLACE_LABELS[c.p]));
    row.appendChild(h('td', { class: hl ? 'hl-col' : '', style: hl ? { color } : null }, c.d.trim()));
    if (c.p === 3 && sp.groups && i < cols.length - 1) {
      head.appendChild(h('th', { class: 'pv-comma' }, ''));
      row.appendChild(h('td', { class: 'pv-comma' }, ','));
    }
  });
  table.append(head, row);
  return table;
}

// ---------- Column arithmetic (worked) ----------
function columnStatic(sp, color) {
  const a = String(sp.a), b = String(sp.b);
  const ans = sp.answer !== undefined ? String(sp.answer) : '';
  const width = Math.max(a.length, b.length + 1, ans.length) + 0;
  const grid = h('div', { class: 'vis-column', style: { gridTemplateColumns: `repeat(${width}, 1fr)` } });
  const row = (str, cls = '', pad = true, styleColor) => {
    const t = pad ? str.padStart(width, ' ') : str;
    for (const ch of t) grid.appendChild(h('span', { class: 'col-cell ' + cls, style: styleColor ? { color: styleColor } : null }, ch === ' ' ? '' : ch));
  };
  if (sp.carries) row(sp.carries.replace(/\./g, ' '), 'col-carry', true, color);
  row(a);
  row(sp.op + b.padStart(width - 1, ' '), '', false);
  for (let i = 0; i < width; i++) grid.appendChild(h('span', { class: 'col-line' }));
  if (ans) row(ans, 'col-ans', true, color);
  return grid;
}

// ---------- Long division layout ----------
function longDivision(sp, color) {
  return h('div', { class: 'vis-longdiv' },
    h('div', { class: 'ld-q', style: { color } }, sp.quotient !== undefined ? String(sp.quotient) : ''),
    h('div', { class: 'ld-row' },
      h('span', { class: 'ld-divisor' }, String(sp.divisor)),
      h('span', { class: 'ld-dividend' }, String(sp.dividend))));
}

// ---------- Area model (multiplication) ----------
function areaModel(sp, color) {
  const top = sp.a; // parts across
  const side = sp.b; // parts down
  const totalW = 460;
  const sumTop = top.reduce((x, y) => x + y, 0);
  const widths = top.map((t) => Math.max(90, (t / sumTop) * totalW));
  const rowH = side.length > 1 ? 64 : 88;
  const W = widths.reduce((x, y) => x + y, 0) + 60;
  const H = side.length * rowH + 40;
  const svg = svgBox(W, H);
  let x = 50;
  top.forEach((t, i) => {
    svg.appendChild(label(x + widths[i] / 2, 26, fmt(t), { size: 18 }));
    let y = 34;
    side.forEach((sv, j) => {
      svg.appendChild(s('rect', { x, y, width: widths[i], height: rowH, fill: j % 2 === i % 2 ? color + '22' : color + '40', stroke: INK, 'stroke-width': 2 }));
      if (sp.showProducts !== false) svg.appendChild(label(x + widths[i] / 2, y + rowH / 2 + 7, fmt(t * sv), { size: 18, color: INK }));
      y += rowH;
    });
    x += widths[i];
  });
  let y = 34;
  side.forEach((sv) => {
    svg.appendChild(label(28, y + rowH / 2 + 6, fmt(sv), { size: 18 }));
    y += rowH;
  });
  return svg;
}

// ---------- Rectangle with sides ----------
function rectVis(sp, color) {
  const maxW = 380, maxH = 220;
  const scale = Math.min(maxW / sp.w, maxH / sp.h, sp.grid ? 40 : 60);
  const w = sp.w * scale, hh = sp.h * scale;
  const W = w + 110, H = hh + 70;
  const svg = svgBox(W, H);
  const x0 = 20, y0 = 16;
  svg.appendChild(s('rect', { x: x0, y: y0, width: w, height: hh, fill: color + '33', stroke: color, 'stroke-width': 3 }));
  if (sp.grid) {
    for (let i = 1; i < sp.w; i++) svg.appendChild(s('line', { x1: x0 + i * scale, x2: x0 + i * scale, y1: y0, y2: y0 + hh, stroke: color, 'stroke-width': 1, opacity: 0.6 }));
    for (let j = 1; j < sp.h; j++) svg.appendChild(s('line', { x1: x0, x2: x0 + w, y1: y0 + j * scale, y2: y0 + j * scale, stroke: color, 'stroke-width': 1, opacity: 0.6 }));
  }
  const u = sp.unit ? ' ' + sp.unit : '';
  if (sp.labels !== false) {
    svg.appendChild(label(x0 + w / 2, y0 + hh + 28, (sp.wLabel ?? fmt(sp.w)) + u, { size: 17 }));
    svg.appendChild(label(x0 + w + 12, y0 + hh / 2 + 6, (sp.hLabel ?? fmt(sp.h)) + u, { size: 17, anchor: 'start' }));
  }
  return svg;
}

// ---------- Shaded grid shape (count squares) ----------
function gridShape(sp, color) {
  const rows = sp.cells;
  const cell = sp.cell || 34;
  const cols = Math.max(...rows.map((r) => r.length));
  const svg = svgBox(cols * cell + 4, rows.length * cell + 4);
  rows.forEach((r, ri) => {
    for (let ci = 0; ci < cols; ci++) {
      const ch = r[ci] || '.';
      svg.appendChild(s('rect', { x: 2 + ci * cell, y: 2 + ri * cell, width: cell, height: cell, fill: ch === '#' ? color + 'AA' : '#fff', stroke: ch === '#' ? color : GRIDLINE, 'stroke-width': ch === '#' ? 1.5 : 1 }));
    }
  });
  return svg;
}

// ---------- Triangle with base/height ----------
function triangleArea(sp, color) {
  const scale = Math.min(340 / sp.base, 190 / sp.height, 50);
  const b = sp.base * scale, hh = sp.height * scale;
  const W = b + 140, H = hh + 70;
  const svg = svgBox(W, H);
  const x0 = 30, yb = 20 + hh;
  let apexX;
  if (sp.shape === 'right') apexX = x0;
  else if (sp.shape === 'obtuse') apexX = x0 + b + 50;
  else apexX = x0 + b * 0.38;
  const pts = `${x0},${yb} ${x0 + b},${yb} ${apexX},${20}`;
  if (sp.shape === 'obtuse') svg.appendChild(s('line', { x1: x0 + b, x2: apexX, y1: yb, y2: yb, stroke: MUTED, 'stroke-width': 2, 'stroke-dasharray': '5 5' }));
  svg.appendChild(s('polygon', { points: pts, fill: color + '33', stroke: color, 'stroke-width': 3, 'stroke-linejoin': 'round' }));
  svg.appendChild(s('line', { x1: apexX, x2: apexX, y1: 20, y2: yb, stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '6 5' }));
  const dir = apexX <= x0 ? 1 : -1;
  svg.appendChild(s('path', { d: `M${apexX + 12 * dir},${yb} L${apexX + 12 * dir},${yb - 12} L${apexX},${yb - 12}`, fill: 'none', stroke: INK, 'stroke-width': 1.8 }));
  const u = sp.unit ? ' ' + sp.unit : '';
  svg.appendChild(label(x0 + b / 2, yb + 28, `base ${fmt(sp.base)}${u}`, { size: 16 }));
  svg.appendChild(label(apexX + 10, 20 + hh / 2, `height ${fmt(sp.height)}${u}`, { size: 16, anchor: 'start', color: INK }));
  return svg;
}

// ---------- Polygons ----------
const SHAPES = {
  triangle: [[0.5, 0.05], [0.95, 0.9], [0.05, 0.9]],
  square: [[0.12, 0.08], [0.88, 0.08], [0.88, 0.84], [0.12, 0.84]],
  rectangle: [[0.02, 0.2], [0.98, 0.2], [0.98, 0.8], [0.02, 0.8]],
  parallelogram: [[0.25, 0.2], [0.98, 0.2], [0.75, 0.8], [0.02, 0.8]],
  rhombus: [[0.5, 0.02], [0.9, 0.5], [0.5, 0.98], [0.1, 0.5]],
  trapezoid: [[0.28, 0.2], [0.72, 0.2], [0.98, 0.8], [0.02, 0.8]],
  kite: [[0.5, 0.02], [0.85, 0.35], [0.5, 0.98], [0.15, 0.35]],
  pentagon: null, hexagon: null, heptagon: null, octagon: null,
};
const REGULAR = { pentagon: 5, hexagon: 6, heptagon: 7, octagon: 8 };

function shapePoints(name) {
  if (REGULAR[name]) {
    const n = REGULAR[name];
    return Array.from({ length: n }, (_, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      return [0.5 + 0.46 * Math.cos(a), 0.52 + 0.46 * Math.sin(a)];
    });
  }
  return SHAPES[name];
}

function rightMark(svg, corner, p1, p2, size = 11) {
  const ux = (p1[0] - corner[0]), uy = (p1[1] - corner[1]);
  const vx = (p2[0] - corner[0]), vy = (p2[1] - corner[1]);
  const lu = Math.hypot(ux, uy), lv = Math.hypot(vx, vy);
  const a = [corner[0] + (ux / lu) * size, corner[1] + (uy / lu) * size];
  const b = [corner[0] + (vx / lv) * size, corner[1] + (vy / lv) * size];
  const c = [a[0] + (vx / lv) * size, a[1] + (vy / lv) * size];
  svg.appendChild(s('path', { d: `M${a[0]},${a[1]} L${c[0]},${c[1]} L${b[0]},${b[1]}`, fill: 'none', stroke: INK, 'stroke-width': 1.6 }));
}

function shapeSvg(item, color, size = 130) {
  const svg = svgBox(size, size);
  if (item.name === 'circle') {
    svg.appendChild(s('circle', { cx: size / 2, cy: size / 2, r: size * 0.42, fill: color + '33', stroke: color, 'stroke-width': 3 }));
    return svg;
  }
  const pts = (item.points || shapePoints(item.name)).map(([x, y]) => [x * (size - 8) + 4, y * (size - 8) + 4]);
  svg.appendChild(s('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill: color + '33', stroke: color, 'stroke-width': 3, 'stroke-linejoin': 'round' }));
  if (item.marks && (item.name === 'square' || item.name === 'rectangle')) {
    for (let i = 0; i < 4; i++) rightMark(svg, pts[i], pts[(i + 1) % 4], pts[(i + 3) % 4]);
  }
  return svg;
}

function shapesRow(sp, color) {
  return h('div', { class: 'vis-row' },
    sp.items.map((it) => h('div', { class: 'vis-cell' }, shapeSvg(typeof it === 'string' ? { name: it } : it, it.color || color, sp.size || 120),
      it.label ? h('div', { class: 'vis-cap', html: richHtml(it.label) }) : null)));
}

// ---------- Lines ----------
function lineSvg(type, color) {
  const svg = svgBox(150, 110);
  const arrow = arrowMarker(svg, color);
  const L = (x1, y1, x2, y2, both = true, start = true) => s('line', { x1, y1, x2, y2, stroke: color, 'stroke-width': 3.5, 'marker-end': both ? arrow : null, 'marker-start': both && start ? arrow : null });
  const dot = (x, y) => s('circle', { cx: x, cy: y, r: 5.5, fill: INK });
  if (type === 'parallel') {
    svg.append(L(15, 35, 135, 35), L(15, 75, 135, 75));
  } else if (type === 'perpendicular') {
    svg.append(L(15, 60, 135, 60), L(75, 8, 75, 102));
    svg.appendChild(s('path', { d: 'M75,48 L87,48 L87,60', fill: 'none', stroke: INK, 'stroke-width': 1.8 }));
  } else if (type === 'intersecting') {
    svg.append(L(15, 20, 135, 92), L(15, 92, 135, 20));
  } else if (type === 'line') {
    svg.append(L(10, 55, 140, 55), dot(45, 55), dot(105, 55));
  } else if (type === 'ray') {
    svg.append(L(25, 55, 140, 55, true, false), dot(25, 55), dot(85, 55));
  } else if (type === 'segment') {
    svg.append(s('line', { x1: 25, y1: 55, x2: 125, y2: 55, stroke: color, 'stroke-width': 3.5 }), dot(25, 55), dot(125, 55));
  }
  return svg;
}

function linesRow(sp, color) {
  return h('div', { class: 'vis-row' },
    sp.items.map((it) => {
      const item = typeof it === 'string' ? { type: it } : it;
      return h('div', { class: 'vis-cell' }, lineSvg(item.type, item.color || color), item.label ? h('div', { class: 'vis-cap', html: richHtml(item.label) }) : null);
    }));
}

// ---------- Triangles by type ----------
const TRI = {
  equilateral: [[60, 8], [112, 98], [8, 98]],
  isosceles: [[60, 6], [96, 100], [24, 100]],
  scalene: [[30, 10], [118, 100], [6, 82]],
  right: [[14, 10], [14, 100], [116, 100]],
  acute: [[48, 8], [110, 100], [10, 92]],
  obtuse: [[8, 30], [118, 100], [38, 100]],
};
function ticks(svg, p, q, count) {
  const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
  const dx = q[0] - p[0], dy = q[1] - p[1];
  const len = Math.hypot(dx, dy);
  const nx = -dy / len, ny = dx / len;
  const tx = dx / len, ty = dy / len;
  for (let i = 0; i < count; i++) {
    const off = (i - (count - 1) / 2) * 5;
    const cx = mx + tx * off, cy = my + ty * off;
    svg.appendChild(s('line', { x1: cx - nx * 7, y1: cy - ny * 7, x2: cx + nx * 7, y2: cy + ny * 7, stroke: INK, 'stroke-width': 2 }));
  }
}
function triangleSvg(type, color, marks = true) {
  const svg = svgBox(126, 110);
  const p = TRI[type];
  svg.appendChild(s('polygon', { points: p.map((q) => q.join(',')).join(' '), fill: color + '33', stroke: color, 'stroke-width': 3, 'stroke-linejoin': 'round' }));
  if (!marks) return svg;
  if (type === 'equilateral') { ticks(svg, p[0], p[1], 1); ticks(svg, p[1], p[2], 1); ticks(svg, p[2], p[0], 1); }
  if (type === 'isosceles') { ticks(svg, p[0], p[1], 1); ticks(svg, p[2], p[0], 1); }
  if (type === 'scalene') { ticks(svg, p[0], p[1], 1); ticks(svg, p[1], p[2], 2); ticks(svg, p[2], p[0], 3); }
  if (type === 'right') rightMark(svg, p[1], p[0], p[2], 13);
  if (type === 'obtuse') {
    svg.appendChild(s('path', { d: `M${p[2][0] - 14},${100} A14,14 0 0 1 ${p[2][0] - 7},${88}`, fill: 'none', stroke: '#E8590C', 'stroke-width': 2.5 }));
  }
  return svg;
}
function trianglesRow(sp, color) {
  return h('div', { class: 'vis-row' },
    sp.items.map((it) => {
      const item = typeof it === 'string' ? { type: it } : it;
      return h('div', { class: 'vis-cell' }, triangleSvg(item.type, item.color || color, sp.marks !== false), item.label ? h('div', { class: 'vis-cap', html: richHtml(item.label) }) : null);
    }));
}

// ---------- Coordinate plane ----------
export function coordSvg(sp, color, opts = {}) {
  const xmin = sp.xmin ?? 0, xmax = sp.xmax ?? 8, ymin = sp.ymin ?? 0, ymax = sp.ymax ?? 8;
  const cell = sp.cell || Math.min(44, Math.floor(400 / Math.max(xmax - xmin, ymax - ymin)));
  const pad = 34;
  const W = (xmax - xmin) * cell + pad * 2;
  const H = (ymax - ymin) * cell + pad * 2;
  const X = (x) => pad + (x - xmin) * cell;
  const Y = (y) => pad + (ymax - y) * cell;
  const svg = svgBox(W, H, 'coord');
  for (let x = xmin; x <= xmax; x++) svg.appendChild(s('line', { x1: X(x), x2: X(x), y1: Y(ymin), y2: Y(ymax), stroke: GRIDLINE, 'stroke-width': 1 }));
  for (let y = ymin; y <= ymax; y++) svg.appendChild(s('line', { x1: X(xmin), x2: X(xmax), y1: Y(y), y2: Y(y), stroke: GRIDLINE, 'stroke-width': 1 }));
  const arrow = arrowMarker(svg);
  const ax0 = Math.max(xmin, Math.min(0, xmax));
  const ay0 = Math.max(ymin, Math.min(0, ymax));
  svg.appendChild(s('line', { x1: X(xmin) - (xmin < 0 ? 14 : 0), x2: X(xmax) + 14, y1: Y(ay0), y2: Y(ay0), stroke: INK, 'stroke-width': 2.4, 'marker-end': arrow, 'marker-start': xmin < 0 ? arrow : null }));
  svg.appendChild(s('line', { x1: X(ax0), x2: X(ax0), y1: Y(ymin) + (ymin < 0 ? 14 : 0), y2: Y(ymax) - 14, stroke: INK, 'stroke-width': 2.4, 'marker-end': arrow, 'marker-start': ymin < 0 ? arrow : null }));
  for (let x = xmin; x <= xmax; x++) {
    if (x === 0 && (xmin < 0 || ymin < 0)) continue;
    svg.appendChild(label(X(x), Y(ay0) + 19, x < 0 ? '−' + -x : x, { size: 13, color: MUTED }));
  }
  for (let y = ymin; y <= ymax; y++) {
    if (y === 0) continue;
    svg.appendChild(label(X(ax0) - 10, Y(y) + 5, y < 0 ? '−' + -y : y, { size: 13, color: MUTED, anchor: 'end' }));
  }
  if (xmin < 0 || ymin < 0) svg.appendChild(label(X(0) - 9, Y(0) + 17, '0', { size: 13, color: MUTED }));
  svg.appendChild(label(X(xmax) + 6, Y(ay0) - 10, 'x', { size: 16, color: INK, attrs: { 'font-style': 'italic' } }));
  svg.appendChild(label(X(ax0) + 12, Y(ymax) - 6, 'y', { size: 16, color: INK, attrs: { 'font-style': 'italic' } }));
  if (sp.quadrants) {
    const q = [['II', -1, 1], ['I', 1, 1], ['III', -1, -1], ['IV', 1, -1]];
    q.forEach(([t, sx, sy]) => svg.appendChild(label(X((sx > 0 ? xmax : xmin) / 2), Y((sy > 0 ? ymax : ymin) / 2) + 8, t, { size: 26, color: color, attrs: { opacity: 0.35 } })));
  }
  if (sp.polygon) {
    svg.appendChild(s('polygon', { points: sp.polygon.map(([x, y]) => `${X(x)},${Y(y)}`).join(' '), fill: color + '30', stroke: color, 'stroke-width': 2.5 }));
  }
  (sp.segments || []).forEach(([a, b]) => svg.appendChild(s('line', { x1: X(a[0]), y1: Y(a[1]), x2: X(b[0]), y2: Y(b[1]), stroke: color, 'stroke-width': 3 })));
  if (sp.path) {
    // show how to walk to a point: across then up
    const [px, py] = sp.path;
    const pathArrow = arrowMarker(svg, '#E8590C');
    svg.appendChild(s('line', { x1: X(0), y1: Y(0), x2: X(px), y2: Y(0), stroke: '#E8590C', 'stroke-width': 3.5, 'marker-end': px !== 0 ? pathArrow : null }));
    svg.appendChild(s('line', { x1: X(px), y1: Y(0), x2: X(px), y2: Y(py), stroke: '#1971C2', 'stroke-width': 3.5, 'marker-end': py !== 0 ? arrowMarker(svg, '#1971C2') : null }));
  }
  (sp.points || []).forEach((p) => {
    svg.appendChild(s('circle', { cx: X(p.x), cy: Y(p.y), r: 7, fill: p.color || color, stroke: '#fff', 'stroke-width': 2 }));
    if (p.label) svg.appendChild(label(X(p.x) + 10, Y(p.y) - 10, p.label, { size: 15, anchor: 'start', color: p.color || color }));
  });
  if (opts.returnScale) return { svg, X, Y, cell, pad, xmin, xmax, ymin, ymax };
  return svg;
}

// ---------- Unit cubes (isometric) ----------
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) * f));
  const g = Math.min(255, Math.round(((n >> 8) & 255) * f));
  const b = Math.min(255, Math.round((n & 255) * f));
  return `rgb(${r},${g},${b})`;
}
export function cubesSvg(l, w, hgt, color, opts = {}) {
  const sz = opts.size || Math.max(14, Math.min(34, Math.floor(260 / (l + w + hgt * 0.9))));
  const c = sz * Math.cos(Math.PI / 6), sn = sz * Math.sin(Math.PI / 6);
  const P = (x, y, z) => [(x - y) * c, (x + y) * sn - z * sz];
  const minX = P(0, w, 0)[0], maxX = P(l, 0, 0)[0];
  const minY = P(0, 0, hgt)[1], maxY = P(l, w, 0)[1];
  const pad = opts.labels ? 46 : 8;
  const W = maxX - minX + pad * 2, H = maxY - minY + pad * 2;
  const svg = svgBox(W, H, 'cubes');
  const g = s('g', { transform: `translate(${pad - minX},${pad - minY})` });
  svg.appendChild(g);
  const top = shade(color, 1.25), right = shade(color, 0.85), left = shade(color, 1.0);
  const face = (pts, fill) => s('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill, stroke: '#2B2A26', 'stroke-width': 1, 'stroke-linejoin': 'round' });
  const cubes = [];
  for (let z = 0; z < hgt; z++) for (let y = 0; y < w; y++) for (let x = 0; x < l; x++) cubes.push([x, y, z]);
  cubes.sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]) || a[2] - b[2]);
  const filled = opts.filled ?? l * w * hgt;
  cubes.slice(0, filled).forEach(([x, y, z]) => {
    g.appendChild(face([P(x, y, z + 1), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], top));
    g.appendChild(face([P(x + 1, y, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x + 1, y, z + 1)], right));
    g.appendChild(face([P(x, y + 1, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], left));
  });
  if (opts.labels) {
    const u = opts.unit ? ' ' + opts.unit : '';
    const a = P(l / 2, w, 0), b = P(l, w / 2, 0), cc = P(l, 0, hgt / 2);
    const [ll, lw, lh] = Array.isArray(opts.labels) ? opts.labels : [l, w, hgt];
    g.appendChild(label(a[0] - 14, a[1] + 26, `${ll}${u}`, { size: 15, anchor: 'end' }));
    g.appendChild(label(b[0] + 18, b[1] + 24, `${lw}${u}`, { size: 15, anchor: 'start' }));
    g.appendChild(label(cc[0] + 14, cc[1] + 4, `${lh}${u}`, { size: 15, anchor: 'start' }));
  }
  return svg;
}

function cubesVis(sp, color) {
  if (!sp.interactive) return cubesSvg(sp.l, sp.w, sp.h, color, { labels: sp.labels, unit: sp.unit, size: sp.size });
  // explorer with sliders
  const box = h('div', { class: 'vis-explore' });
  const pic = h('div', { class: 'vis-explore-pic' });
  const out = h('div', { class: 'vis-explore-out' });
  const dims = { l: sp.l, w: sp.w, h: sp.h };
  const draw = () => {
    pic.replaceChildren(cubesSvg(dims.l, dims.w, dims.h, color, { size: 22 }));
    out.innerHTML = richHtml(`${dims.l} × ${dims.w} × ${dims.h} = **${dims.l * dims.w * dims.h} cubes**`);
  };
  const slider = (key, name) => {
    const val = h('b', null, String(dims[key]));
    const input = h('input', { type: 'range', min: 1, max: sp.max || 5, value: dims[key], onInput: (e) => { dims[key] = Number(e.target.value); val.textContent = dims[key]; draw(); } });
    return h('label', { class: 'vis-slider' }, h('span', null, name + ' '), val, input);
  };
  box.append(pic, h('div', { class: 'vis-sliders' }, slider('l', 'Length'), slider('w', 'Width'), slider('h', 'Height'), out));
  draw();
  return box;
}

// ---------- Spinner (with spin button) ----------
function spinnerVis(sp, color) {
  const size = 200;
  const svg = svgBox(size, size);
  const c = size / 2, r = size / 2 - 6;
  const total = sp.sections.reduce((a, x) => a + (x.weight || 1), 0);
  let acc = 0;
  const ranges = [];
  sp.sections.forEach((sec) => {
    const wgt = sec.weight || 1;
    const a0 = (acc / total) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((acc + wgt) / total) * Math.PI * 2 - Math.PI / 2;
    ranges.push([acc / total, (acc + wgt) / total, sec]);
    acc += wgt;
    const large = a1 - a0 > Math.PI ? 1 : 0;
    const d = total === wgt
      ? `M${c - r},${c} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0`
      : `M${c},${c} L${c + r * Math.cos(a0)},${c + r * Math.sin(a0)} A${r},${r} 0 ${large} 1 ${c + r * Math.cos(a1)},${c + r * Math.sin(a1)} Z`;
    svg.appendChild(s('path', { d, fill: sec.color, stroke: '#fff', 'stroke-width': 3 }));
    const am = (a0 + a1) / 2;
    if (sec.label) svg.appendChild(label(c + r * 0.62 * Math.cos(am), c + r * 0.62 * Math.sin(am) + 6, sec.label, { size: 17, color: '#fff' }));
  });
  const pointer = s('g', { class: 'spinner-arrow' },
    s('line', { x1: c, y1: c, x2: c, y2: c - r * 0.78, stroke: INK, 'stroke-width': 5, 'stroke-linecap': 'round' }),
    s('path', { d: `M${c - 9},${c - r * 0.66} L${c},${c - r * 0.86} L${c + 9},${c - r * 0.66} z`, fill: INK }),
    s('circle', { cx: c, cy: c, r: 9, fill: INK }));
  pointer.style.transformOrigin = `${c}px ${c}px`;
  svg.appendChild(pointer);
  if (!sp.interactive) return svg;
  const tally = {};
  const tallyEl = h('div', { class: 'spin-tally' });
  let angle = 0;
  const btn = h('button', { class: 'btn btn-small', onClick: () => {
    const t = Math.random();
    const hit = ranges.find(([a, b]) => t >= a && t < b) || ranges[ranges.length - 1];
    angle += 720 + ((t * 360 - (angle % 360)) + 360) % 360;
    pointer.style.transition = 'transform 1.1s cubic-bezier(.2,.8,.25,1)';
    pointer.style.transform = `rotate(${angle}deg)`;
    btn.disabled = true;
    setTimeout(() => {
      sfx.tap();
      const key = hit[2].name || hit[2].label;
      tally[key] = (tally[key] || 0) + 1;
      tallyEl.replaceChildren(...Object.entries(tally).map(([k, v]) => h('span', { class: 'chip' }, `${k}: ${v}`)));
      btn.disabled = false;
    }, 1150);
  } }, 'Spin!');
  return h('div', { class: 'vis-spinner' }, svg, h('div', { class: 'spin-side' }, btn, tallyEl));
}

// ---------- Marbles in a bag ----------
function bagVis(sp) {
  const items = [];
  sp.items.forEach((it) => { for (let i = 0; i < it.count; i++) items.push(it.color); });
  const rng = makeRng(items.length * 7 + 3);
  const mixed = sp.mix === false ? items : rng.shuffle(items);
  const per = Math.min(7, Math.max(3, Math.ceil(Math.sqrt(mixed.length * 1.6))));
  const rows = Math.ceil(mixed.length / per);
  const W = per * 32 + 44, H = rows * 30 + 46;
  const svg = svgBox(W, H);
  // a jar: straight sides, rounded bottom, open top with a lip
  svg.appendChild(s('path', { d: `M12,14 L12,${H - 26} Q12,${H - 4} 34,${H - 4} L${W - 34},${H - 4} Q${W - 12},${H - 4} ${W - 12},${H - 26} L${W - 12},14`, fill: '#F4F1E8', stroke: '#B9B3A5', 'stroke-width': 3, 'stroke-linejoin': 'round' }));
  svg.appendChild(s('line', { x1: 6, x2: 20, y1: 14, y2: 14, stroke: '#B9B3A5', 'stroke-width': 3, 'stroke-linecap': 'round' }));
  svg.appendChild(s('line', { x1: W - 20, x2: W - 6, y1: 14, y2: 14, stroke: '#B9B3A5', 'stroke-width': 3, 'stroke-linecap': 'round' }));
  mixed.forEach((col, i) => {
    const r = Math.floor(i / per), cIdx = i % per;
    const inRow = Math.min(per, mixed.length - r * per);
    const x0 = W / 2 - ((inRow - 1) * 32) / 2;
    const cx = x0 + cIdx * 32, cy = H - 22 - r * 30;
    svg.appendChild(s('circle', { cx, cy, r: 13, fill: col, stroke: '#00000033', 'stroke-width': 1.5 }));
    svg.appendChild(s('circle', { cx: cx - 4, cy: cy - 4, r: 3.5, fill: '#ffffff88' }));
  });
  return svg;
}

// ---------- Dice and coins ----------
function dieSvg(n, size = 64) {
  const svg = svgBox(size, size);
  svg.appendChild(s('rect', { x: 3, y: 3, width: size - 6, height: size - 6, rx: 12, fill: '#fff', stroke: INK, 'stroke-width': 2.5 }));
  const p = { 1: [[2, 2]], 2: [[1, 1], [3, 3]], 3: [[1, 1], [2, 2], [3, 3]], 4: [[1, 1], [3, 1], [1, 3], [3, 3]], 5: [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]], 6: [[1, 1], [3, 1], [1, 2], [3, 2], [1, 3], [3, 3]] }[n];
  p.forEach(([x, y]) => svg.appendChild(s('circle', { cx: (x * size) / 4, cy: (y * size) / 4, r: size / 12, fill: INK })));
  return svg;
}
function diceRow(sp) {
  return h('div', { class: 'vis-row' }, (sp.faces || [1, 2, 3, 4, 5, 6]).map((n) => dieSvg(n, sp.size || 58)));
}
function coinsRow(sp) {
  return h('div', { class: 'vis-row' }, (sp.faces || ['H', 'T']).map((f) => {
    const svg = svgBox(70, 70);
    svg.appendChild(s('circle', { cx: 35, cy: 35, r: 31, fill: '#F2C94C', stroke: '#B7791F', 'stroke-width': 3 }));
    svg.appendChild(label(35, 44, f, { size: 26, color: '#7A4E0C' }));
    return svg;
  }));
}

// ---------- Chance scale ----------
function chanceScale(sp, color) {
  const W = 640, H = 92;
  const svg = svgBox(W, H);
  const id = uid('grad');
  svg.appendChild(s('defs', null, s('linearGradient', { id, x1: 0, x2: 1, y1: 0, y2: 0 },
    s('stop', { offset: '0%', 'stop-color': '#FFE3E3' }), s('stop', { offset: '50%', 'stop-color': '#FFF3BF' }), s('stop', { offset: '100%', 'stop-color': '#D3F9D8' }))));
  svg.appendChild(s('rect', { x: 30, y: 26, width: W - 60, height: 20, rx: 10, fill: `url(#${id})`, stroke: '#B9B3A5', 'stroke-width': 1.5 }));
  const marks = sp.marks || [[0, 'Impossible'], [0.25, 'Unlikely'], [0.5, 'Even chance'], [0.75, 'Likely'], [1, 'Certain']];
  marks.forEach(([v, t]) => {
    const x = 30 + v * (W - 60);
    svg.appendChild(s('line', { x1: x, x2: x, y1: 20, y2: 52, stroke: INK, 'stroke-width': 2 }));
    svg.appendChild(label(x, 74, t, { size: 14, color: INK }));
  });
  if (sp.value !== undefined) {
    const x = 30 + sp.value * (W - 60);
    svg.appendChild(s('path', { d: `M${x - 10},6 L${x + 10},6 L${x},22 z`, fill: color }));
    if (sp.valueLabel) svg.appendChild(label(x, 0, sp.valueLabel, { size: 13, color }));
  }
  return svg;
}

// ---------- Tables ----------
function tableVis(sp) {
  const t = h('table', { class: 'vis-table' + (sp.twoWay ? ' two-way' : '') });
  if (sp.caption) t.appendChild(h('caption', { html: richHtml(sp.caption) }));
  if (sp.head) t.appendChild(h('tr', null, sp.head.map((c) => h('th', { html: richHtml(String(c)) }))));
  sp.rows.forEach((r) => t.appendChild(h('tr', null, r.map((c, i) => (i === 0 && sp.twoWay ? h('th', { html: richHtml(String(c)) }) : h('td', { html: richHtml(String(c)) }))))));
  return t;
}

// ---------- Dot plot ----------
export function dotPlotSvg(sp, color, opts = {}) {
  const { min, max } = sp;
  const counts = {};
  (sp.data || []).forEach((v) => { counts[v] = (counts[v] || 0) + 1; });
  const maxCount = Math.max(5, ...Object.values(counts), opts.maxStack || 0);
  const gap = Math.min(64, 560 / (max - min + 1));
  const W = gap * (max - min + 1) + 40;
  const H = maxCount * 24 + 70;
  const svg = svgBox(W, H, 'dotplot');
  const X = (v) => 20 + gap / 2 + (v - min) * gap;
  const base = H - 44;
  svg.appendChild(s('line', { x1: 12, x2: W - 12, y1: base, y2: base, stroke: INK, 'stroke-width': 2.5 }));
  for (let v = min; v <= max; v++) {
    svg.appendChild(s('line', { x1: X(v), x2: X(v), y1: base - 6, y2: base + 6, stroke: INK, 'stroke-width': 2 }));
    svg.appendChild(label(X(v), base + 26, sp.labels ? sp.labels[v - min] : v, { size: 15 }));
    for (let k = 0; k < (counts[v] || 0); k++) svg.appendChild(s('circle', { cx: X(v), cy: base - 16 - k * 24, r: 9, fill: color }));
  }
  if (sp.title) svg.appendChild(label(W / 2, H - 2, sp.title, { size: 14, color: MUTED }));
  if (opts.returnScale) return { svg, X, base, gap, H, W };
  return svg;
}

// ---------- Line graph ----------
function lineGraph(sp, color) {
  const n = sp.values.length;
  const gx = Math.min(80, 520 / n);
  const plotH = 220;
  const W = gx * n + 90, H = plotH + 90;
  const svg = svgBox(W, H);
  const x0 = 60, y0 = 20 + plotH;
  const X = (i) => x0 + gx / 2 + i * gx;
  const Y = (v) => y0 - (v / sp.yMax) * plotH;
  for (let v = 0; v <= sp.yMax; v += sp.yStep) {
    svg.appendChild(s('line', { x1: x0, x2: x0 + gx * n, y1: Y(v), y2: Y(v), stroke: GRIDLINE, 'stroke-width': 1 }));
    svg.appendChild(label(x0 - 8, Y(v) + 5, fmt(v), { size: 13, anchor: 'end', color: MUTED }));
  }
  svg.appendChild(s('line', { x1: x0, x2: x0, y1: 14, y2: y0, stroke: INK, 'stroke-width': 2 }));
  svg.appendChild(s('line', { x1: x0, x2: x0 + gx * n, y1: y0, y2: y0, stroke: INK, 'stroke-width': 2 }));
  svg.appendChild(s('polyline', { points: sp.values.map((v, i) => `${X(i)},${Y(v)}`).join(' '), fill: 'none', stroke: color, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }));
  sp.values.forEach((v, i) => {
    svg.appendChild(s('circle', { cx: X(i), cy: Y(v), r: 6, fill: color, stroke: '#fff', 'stroke-width': 2 }));
    svg.appendChild(label(X(i), y0 + 22, sp.xLabels[i], { size: 13, color: INK }));
  });
  if (sp.xTitle) svg.appendChild(label(x0 + (gx * n) / 2, y0 + 46, sp.xTitle, { size: 14, color: MUTED }));
  if (sp.yTitle) svg.appendChild(label(16, 20 + plotH / 2, sp.yTitle, { size: 14, color: MUTED, attrs: { transform: `rotate(-90 16 ${20 + plotH / 2})` } }));
  return svg;
}

// ---------- Ruler ----------
function rulerVis(sp, color) {
  const isCm = sp.unit === 'cm';
  const max = sp.max || (isCm ? 10 : 6);
  const unitPx = isCm ? 56 : 92;
  const W = max * unitPx + 50, H = 130;
  const svg = svgBox(W, H, 'ruler');
  const x0 = 24;
  if (sp.length !== undefined) {
    svg.appendChild(s('rect', { x: x0, y: 10, width: sp.length * unitPx, height: 26, rx: 6, fill: color, opacity: 0.9 }));
    svg.appendChild(s('path', { d: `M${x0 + sp.length * unitPx},10 l14,13 l-14,13 z`, fill: color, opacity: 0.6 }));
  }
  svg.appendChild(s('rect', { x: 8, y: 46, width: W - 16, height: 74, rx: 6, fill: '#FFF3BF', stroke: '#C9A227', 'stroke-width': 2 }));
  const sub = isCm ? 10 : 8;
  for (let i = 0; i <= max * sub; i++) {
    const x = x0 + (i / sub) * unitPx;
    let len = 10;
    if (i % sub === 0) len = 30;
    else if (isCm && i % 5 === 0) len = 18;
    else if (!isCm && i % 4 === 0) len = 22;
    else if (!isCm && i % 2 === 0) len = 15;
    svg.appendChild(s('line', { x1: x, x2: x, y1: 46, y2: 46 + len, stroke: INK, 'stroke-width': i % sub === 0 ? 2 : 1.2 }));
    if (i % sub === 0) svg.appendChild(label(x, 96, i / sub, { size: 16 }));
  }
  svg.appendChild(label(W - 30, 114, isCm ? 'cm' : 'in.', { size: 13, color: MUTED }));
  return svg;
}

// ---------- Balance scale ----------
function balanceVis(sp, color) {
  const W = 520, H = 210;
  const svg = svgBox(W, H, 'balance');
  const tilt = sp.tilt || 0; // -1 left down, 1 right down
  const ang = tilt * 8;
  svg.appendChild(s('path', { d: `M${W / 2 - 60},${H - 8} L${W / 2 + 60},${H - 8} L${W / 2},${H - 40} z`, fill: '#ADB5BD' }));
  svg.appendChild(s('rect', { x: W / 2 - 5, y: 60, width: 10, height: H - 100, fill: '#868E96' }));
  const beam = s('g', { transform: `rotate(${ang} ${W / 2} 60)` });
  beam.appendChild(s('rect', { x: 50, y: 54, width: W - 100, height: 12, rx: 6, fill: '#495057' }));
  [[90, sp.left], [W - 90, sp.right]].forEach(([x, text]) => {
    beam.appendChild(s('line', { x1: x, x2: x - 50, y1: 60, y2: 118, stroke: '#868E96', 'stroke-width': 2 }));
    beam.appendChild(s('line', { x1: x, x2: x + 50, y1: 60, y2: 118, stroke: '#868E96', 'stroke-width': 2 }));
    beam.appendChild(s('rect', { x: x - 80, y: 118, width: 160, height: 44, rx: 10, fill: color + '26', stroke: color, 'stroke-width': 2.5 }));
    beam.appendChild(label(x, 147, text, { size: 21 }));
  });
  svg.appendChild(beam);
  svg.appendChild(s('circle', { cx: W / 2, cy: 60, r: 9, fill: '#343A40' }));
  return svg;
}

// ---------- Big icons / text ----------
function iconsVis(sp) {
  return h('div', { class: 'vis-icons' + (sp.small ? ' small' : '') }, sp.text);
}

function bigText(sp, color) {
  return h('div', { class: 'vis-bigtext', style: { color: sp.plain ? null : color }, html: richHtml(sp.text) });
}

// ---------- Array explorer (factors) ----------
function arrayExplore(sp, color) {
  const n = sp.n;
  let rows = sp.rows || 1;
  const pic = h('div', { class: 'vis-explore-pic' });
  const out = h('div', { class: 'vis-explore-out' });
  const draw = () => {
    const cols = Math.floor(n / rows);
    const extra = n - rows * cols;
    pic.replaceChildren(dotArray({ rows, cols, extra, gap: Math.max(16, Math.min(32, 340 / Math.max(cols, extra, 1))) }, color));
    out.innerHTML = extra === 0
      ? richHtml(`**${rows} rows of ${cols}** — it fits! So ${rows} × ${cols} = ${n}. ✅`)
      : richHtml(`${rows} rows of ${cols} with **${extra} left over**. ${rows} is not a factor of ${n}.`);
    rowsVal.textContent = rows;
  };
  const rowsVal = h('b', null, String(rows));
  const btn = (txt, d) => h('button', { class: 'btn btn-small btn-ghost', onClick: () => { rows = Math.max(1, Math.min(n, rows + d)); sfx.tap(); draw(); } }, txt);
  const box = h('div', { class: 'vis-explore' }, pic, h('div', { class: 'vis-sliders' }, h('div', { class: 'row-ctl' }, btn('−', -1), h('span', null, 'Rows: ', rowsVal), btn('+', 1)), out));
  draw();
  return box;
}

const RENDER = {
  numberline: (sp, c) => numberLineSvg(sp, c),
  fractionbars: fractionBars,
  pie: (sp, c) => {
    if (sp.items) return h('div', { class: 'vis-row' }, sp.items.map((it) => h('div', { class: 'vis-cell' }, pie({ ...it, size: sp.size || 110 }, it.color || c), it.label ? h('div', { class: 'vis-cap', html: richHtml(it.label) }) : null)));
    return pie(sp, c);
  },
  hundredgrid: hundredGrid,
  array: dotArray,
  arrayexplore: arrayExplore,
  placevalue: placeValue,
  column: columnStatic,
  longdiv: longDivision,
  areamodel: areaModel,
  rect: rectVis,
  gridshape: gridShape,
  trianglearea: triangleArea,
  shapes: shapesRow,
  lines: linesRow,
  triangles: trianglesRow,
  coord: (sp, c) => coordSvg(sp, c),
  cubes: cubesVis,
  spinner: spinnerVis,
  bag: bagVis,
  dice: diceRow,
  coins: coinsRow,
  chance: chanceScale,
  table: tableVis,
  dotplot: (sp, c) => dotPlotSvg(sp, c),
  linegraph: lineGraph,
  ruler: rulerVis,
  balance: balanceVis,
  icons: iconsVis,
  bigtext: bigText,
};

export function renderVisual(spec, color) {
  if (!spec) return null;
  if (Array.isArray(spec)) return h('div', { class: 'vis-multi' }, spec.map((sp) => renderVisual(sp, color)));
  const fn = RENDER[spec.kind];
  if (!fn) throw new Error('Unknown visual kind: ' + spec.kind);
  const el = fn(spec, color);
  const wrap = h('div', { class: 'visual vis-' + spec.kind }, el);
  if (spec.caption && spec.kind !== 'table') wrap.appendChild(h('div', { class: 'vis-caption', html: richHtml(spec.caption) }));
  return wrap;
}

export const VISUAL_KINDS = Object.keys(RENDER);
