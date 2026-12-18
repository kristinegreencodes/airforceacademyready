// Hands-on widgets the learner manipulates. Each returns a controller:
//   { el, ready(), check() -> {ok, nudge?, mistakes?}, showAnswer(), solve(), lock() }
// `onChange` is called whenever the learner changes something (so the Check button can light up).
import { h, s, fmt, dec, tap, isTouch } from '../lib/util.js';
import { richHtml } from '../lib/text.js';
import { sfx } from '../lib/sound.js';
import { numberLineSvg, coordSvg, dotPlotSvg } from './visuals.js';
import { PREC, allowedOps, doOp } from './widgets-logic.js';

// ---------------- Number line: place a point ----------------
function numberLinePlace(w, color, onChange) {
  const step = w.step || 1;
  const { svg, X, y } = numberLineSvg({ ...w, points: w.given || [] }, color, { returnScale: true });
  svg.classList.add('interactive');
  let value = null;
  let locked = false;
  const marker = s('g', { class: 'nl-marker', style: 'display:none' },
    s('circle', { r: 11, fill: color, stroke: '#fff', 'stroke-width': 3 }),
    s('text', { y: -18, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: color }));
  const ghost = s('circle', { r: 9, fill: color, opacity: 0.25, style: 'display:none' });
  svg.append(ghost, marker);
  const answerMark = s('g', { style: 'display:none' }, s('circle', { r: 11, fill: '#2F9E44', stroke: '#fff', 'stroke-width': 3 }));
  svg.appendChild(answerMark);

  const toValue = (evt) => {
    const pt = svg.createSVGPoint();
    pt.x = evt.clientX;
    pt.y = evt.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    const raw = w.min + ((p.x - X(w.min)) / (X(w.max) - X(w.min))) * (w.max - w.min);
    const snapped = dec(Math.round((raw - w.min) / step) * step + w.min, 6);
    return Math.max(w.min, Math.min(w.max, snapped));
  };
  const labelFor = (v) => {
    if (w.fractions) {
      const num = Math.round(v * w.fractions);
      return num % w.fractions === 0 ? String(num / w.fractions) : `${num}/${w.fractions}`;
    }
    return v < 0 ? '−' + fmt(-v) : fmt(v);
  };
  const place = (v) => {
    value = v;
    marker.style.display = '';
    marker.setAttribute('transform', `translate(${X(v)},${y})`);
    marker.querySelector('text').textContent = w.showValue === false ? '' : labelFor(v);
    onChange();
  };
  svg.addEventListener('pointermove', (e) => {
    if (locked) return;
    const v = toValue(e);
    ghost.style.display = '';
    ghost.setAttribute('cx', X(v));
    ghost.setAttribute('cy', y);
  });
  svg.addEventListener('pointerleave', () => { ghost.style.display = 'none'; });
  svg.addEventListener('pointerdown', (e) => {
    if (locked) return;
    sfx.tap();
    place(toValue(e));
  });
  svg.tabIndex = 0;
  svg.addEventListener('keydown', (e) => {
    if (locked) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const start = value ?? w.min;
      place(Math.max(w.min, Math.min(w.max, dec(start + (e.key === 'ArrowRight' ? step : -step), 6))));
      e.preventDefault();
    }
  });
  const el = h('div', { class: 'widget w-numberline' }, svg, h('div', { class: 'widget-tip' }, `${tap()} the number line to place your point.`));
  return {
    el,
    ready: () => value !== null,
    check: () => ({ ok: Math.abs(value - w.target) < step / 2 - 1e-9 || Math.abs(value - w.target) < 1e-9 }),
    showAnswer() {
      answerMark.style.display = '';
      answerMark.setAttribute('transform', `translate(${X(w.target)},${y})`);
    },
    solve() { place(w.target); },
    lock() { locked = true; ghost.style.display = 'none'; },
    unlock() { locked = false; },
  };
}

// ---------------- Fraction bar: shade parts ----------------
function fractionShade(w, color, onChange) {
  let d = w.d || (w.denoms ? null : 4);
  let shaded = new Set();
  let locked = false;
  const W = 520;
  const barWrap = h('div', { class: 'fs-bar' });
  const readout = h('div', { class: 'fs-readout' });
  const parts = [];
  const draw = () => {
    barWrap.replaceChildren();
    parts.length = 0;
    if (!d) {
      barWrap.appendChild(h('div', { class: 'widget-tip' }, 'First choose how many equal parts.'));
      readout.innerHTML = '';
      return;
    }
    const svg = s('svg', { viewBox: `0 0 ${W} 60`, width: W, height: 60, class: 'vis-svg interactive' });
    const pw = (W - 4) / d;
    for (let i = 0; i < d; i++) {
      const r = s('rect', { x: 2 + i * pw, y: 4, width: pw, height: 52, fill: shaded.has(i) ? color : '#fff', stroke: '#2B2A26', 'stroke-width': 2, class: 'fs-part' });
      r.addEventListener('pointerdown', () => {
        if (locked) return;
        sfx.tap();
        if (shaded.has(i)) shaded.delete(i); else shaded.add(i);
        draw();
        onChange();
      });
      parts.push(r);
      svg.appendChild(r);
    }
    barWrap.appendChild(svg);
    readout.innerHTML = richHtml(`You shaded {${shaded.size}/${d}}`);
  };
  const ref = w.reference
    ? h('div', { class: 'fs-ref' },
        (() => {
          const svg = s('svg', { viewBox: `0 0 ${W} 60`, width: W, height: 60, class: 'vis-svg' });
          const pw = (W - 4) / w.reference[1];
          for (let i = 0; i < w.reference[1]; i++) svg.appendChild(s('rect', { x: 2 + i * pw, y: 4, width: pw, height: 52, fill: i < w.reference[0] ? '#ADB5BD' : '#fff', stroke: '#2B2A26', 'stroke-width': 2 }));
          return svg;
        })(),
        h('span', { class: 'fs-ref-label', html: richHtml(`{${w.reference[0]}/${w.reference[1]}}`) }))
    : null;
  const denomBtns = w.denoms
    ? h('div', { class: 'fs-denoms' }, h('span', null, 'Equal parts: '),
        w.denoms.map((n) => h('button', { class: 'btn btn-small btn-ghost', dataset: { d: n }, onClick: (e) => {
          if (locked) return;
          d = n; shaded = new Set(); sfx.tap();
          [...e.target.parentNode.querySelectorAll('button')].forEach((b) => b.classList.toggle('active', b === e.target));
          draw(); onChange();
        } }, String(n))))
    : null;
  draw();
  const targetVal = w.equal ? w.equal[0] / w.equal[1] : null;
  return {
    el: h('div', { class: 'widget w-fraction' }, ref, denomBtns, barWrap, readout),
    ready: () => d && shaded.size > 0 || (w.allowZero && d),
    check: () => {
      if (targetVal !== null) return { ok: Math.abs(shaded.size / d - targetVal) < 1e-9 && (!w.d || d === w.d) };
      return { ok: shaded.size === w.target };
    },
    showAnswer() {
      if (w.denoms && w.equal) {
        // pick a denominator that works
        const good = w.denoms.find((n) => Math.abs(Math.round(targetVal * n) - targetVal * n) < 1e-9 && n !== w.reference?.[1]) || w.denoms[0];
        d = good;
        shaded = new Set(Array.from({ length: Math.round(targetVal * d) }, (_, i) => i));
      } else {
        const t = w.target ?? Math.round(targetVal * d);
        shaded = new Set(Array.from({ length: t }, (_, i) => i));
      }
      draw();
    },
    solve() { this.showAnswer(); onChange(); },
    lock() { locked = true; },
    unlock() { locked = false; },
  };
}

// ---------------- Grid: draw a rectangle ----------------
function gridDraw(w, color, onChange) {
  const rows = w.rows || 8, cols = w.cols || 10;
  const cell = Math.min(44, Math.floor(460 / cols));
  const W = cols * cell + 4, H = rows * cell + 4;
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: 'vis-svg interactive grid-draw' });
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
    svg.appendChild(s('rect', { x: 2 + c * cell, y: 2 + r * cell, width: cell, height: cell, fill: '#fff', stroke: '#E4E0D5' }));
  const rect = s('rect', { fill: color + '55', stroke: color, 'stroke-width': 3, rx: 2, style: 'display:none' });
  svg.appendChild(rect);
  const readout = h('div', { class: 'fs-readout' }, 'Drag across the grid to draw a rectangle.');
  let start = null, sel = null, dragging = false, locked = false;
  const cellAt = (e) => {
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    return [Math.max(0, Math.min(rows - 1, Math.floor((p.y - 2) / cell))), Math.max(0, Math.min(cols - 1, Math.floor((p.x - 2) / cell)))];
  };
  const update = (a, b) => {
    const r0 = Math.min(a[0], b[0]), r1 = Math.max(a[0], b[0]);
    const c0 = Math.min(a[1], b[1]), c1 = Math.max(a[1], b[1]);
    sel = { w: c1 - c0 + 1, h: r1 - r0 + 1 };
    rect.style.display = '';
    rect.setAttribute('x', 2 + c0 * cell); rect.setAttribute('y', 2 + r0 * cell);
    rect.setAttribute('width', sel.w * cell); rect.setAttribute('height', sel.h * cell);
    readout.innerHTML = richHtml(`**${sel.w}** wide × **${sel.h}** tall = **${sel.w * sel.h}** squares`);
  };
  svg.addEventListener('pointerdown', (e) => {
    if (locked) return;
    dragging = true; start = cellAt(e); update(start, start);
    svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener('pointermove', (e) => { if (dragging && !locked) update(start, cellAt(e)); });
  svg.addEventListener('pointerup', () => { if (dragging) { dragging = false; sfx.tap(); onChange(); } });
  const ok = (sw, sh) => {
    if (w.width && w.height) return (sw === w.width && sh === w.height) || (sw === w.height && sh === w.width);
    if (w.area && w.width) return sw * sh === w.area && (sw === w.width || sh === w.width);
    return sw * sh === w.area && (!w.notSquare || sw !== sh) && (!w.notLine || (sw > 1 && sh > 1));
  };
  const answerDims = () => {
    if (w.width && w.height) return [w.width, w.height];
    if (w.width) return [w.width, w.area / w.width];
    for (let a = 2; a <= cols; a++) if (w.area % a === 0 && w.area / a <= rows && ok(a, w.area / a)) return [a, w.area / a];
    return [w.area, 1];
  };
  return {
    el: h('div', { class: 'widget w-grid' }, svg, readout),
    ready: () => !!sel,
    check: () => ({ ok: ok(sel.w, sel.h) }),
    showAnswer() { const [a, b] = answerDims(); update([0, 0], [b - 1, a - 1]); },
    solve() { this.showAnswer(); onChange(); },
    lock() { locked = true; },
    unlock() { locked = false; },
  };
}

// ---------------- Coordinate plane: plot a point ----------------
function coordPlot(w, color, onChange) {
  const sc = coordSvg({ ...w, points: w.given || [] }, color, { returnScale: true });
  const { svg, X, Y } = sc;
  svg.classList.add('interactive');
  let pt = null, locked = false;
  const ghost = s('circle', { r: 8, fill: color, opacity: 0.25, style: 'display:none' });
  const dot = s('g', { style: 'display:none' }, s('circle', { r: 9, fill: color, stroke: '#fff', 'stroke-width': 3 }), s('text', { x: 12, y: -12, 'font-size': 15, 'font-weight': 800, fill: color }));
  const ans = s('circle', { r: 10, fill: 'none', stroke: '#2F9E44', 'stroke-width': 4, style: 'display:none' });
  svg.append(ghost, dot, ans);
  const toPt = (e) => {
    const p0 = svg.createSVGPoint();
    p0.x = e.clientX; p0.y = e.clientY;
    const p = p0.matrixTransform(svg.getScreenCTM().inverse());
    const x = Math.round((p.x - sc.pad) / sc.cell + sc.xmin);
    const y = Math.round(sc.ymax - (p.y - sc.pad) / sc.cell);
    return [Math.max(sc.xmin, Math.min(sc.xmax, x)), Math.max(sc.ymin, Math.min(sc.ymax, y))];
  };
  const place = ([x, y]) => {
    pt = [x, y];
    dot.style.display = '';
    dot.setAttribute('transform', `translate(${X(x)},${Y(y)})`);
    const sgn = (v) => (v < 0 ? '−' + -v : String(v));
    dot.querySelector('text').textContent = `(${sgn(x)}, ${sgn(y)})`;
    onChange();
  };
  svg.addEventListener('pointermove', (e) => {
    if (locked) return;
    const [x, y] = toPt(e);
    ghost.style.display = '';
    ghost.setAttribute('cx', X(x)); ghost.setAttribute('cy', Y(y));
  });
  svg.addEventListener('pointerleave', () => { ghost.style.display = 'none'; });
  svg.addEventListener('pointerdown', (e) => { if (!locked) { sfx.tap(); place(toPt(e)); } });
  return {
    el: h('div', { class: 'widget w-coord' }, svg, h('div', { class: 'widget-tip' }, `${tap()} where the point goes.`)),
    ready: () => !!pt,
    check: () => ({ ok: pt[0] === w.target[0] && pt[1] === w.target[1] }),
    showAnswer() { ans.style.display = ''; ans.setAttribute('cx', X(w.target[0])); ans.setAttribute('cy', Y(w.target[1])); },
    solve() { place(w.target); },
    lock() { locked = true; ghost.style.display = 'none'; },
    unlock() { locked = false; },
  };
}

// ---------------- Order of operations: click the next operation ----------------
function oopWidget(w, color, onChange) {
  let tokens = w.tokens.slice();
  let mistakes = 0;
  let locked = false;
  const line = h('div', { class: 'oop-line' });
  const history = h('div', { class: 'oop-history' });
  const msg = h('div', { class: 'oop-msg' }, `${tap()} the operation you should do first.`);
  const tokenText = (t) => (typeof t === 'number' ? fmt(t) : t);
  const render = (flash) => {
    line.replaceChildren();
    tokens.forEach((t, i) => {
      if (typeof t === 'string' && PREC[t] && tokens.length > 1) {
        if (t === '^') {
          return; // exponent shown as superscript on the number before
        }
        line.appendChild(h('button', { class: 'oop-op', onClick: () => pick(i) }, t));
      } else if (typeof t === 'number' && tokens[i - 1] === '^') {
        // skip: printed as superscript
      } else if (typeof t === 'number' && tokens[i + 1] === '^') {
        const expBtn = h('button', { class: 'oop-op oop-pow', onClick: () => pick(i + 1), title: 'exponent' }, fmt(t), h('sup', null, fmt(tokens[i + 2])));
        line.appendChild(expBtn);
      } else {
        line.appendChild(h('span', { class: 'oop-tok' + (flash === i ? ' oop-new' : ''), style: flash === i ? { color } : null }, tokenText(t)));
      }
    });
  };
  const hintFor = (i) => {
    const allowed = allowedOps(tokens);
    const t = allowed[0];
    const insideParens = tokens.includes('(');
    if (insideParens && !isInsideParens(i)) return 'Not yet! Do the work inside the parentheses ( ) first.';
    if (tokens[t] === '^') return 'Exponents come before × ÷ + −.';
    if (PREC[tokens[i]] < PREC[tokens[t]]) return 'Multiply and divide before you add and subtract.';
    return 'Same level? Go from left to right.';
  };
  const isInsideParens = (i) => {
    let depth = 0;
    for (let k = 0; k < i; k++) { if (tokens[k] === '(') depth++; if (tokens[k] === ')') depth--; }
    return depth > 0;
  };
  const pick = (i) => {
    if (locked) return;
    const allowed = allowedOps(tokens);
    if (!allowed.includes(i)) {
      mistakes++;
      sfx.wrong();
      msg.textContent = hintFor(i);
      msg.className = 'oop-msg bad';
      line.classList.remove('shake'); void line.offsetWidth; line.classList.add('shake');
      return;
    }
    sfx.tap();
    const before = tokens.map(tokenText).join(' ').replace(/ \^ (\S+)/g, '^$1');
    tokens = doOp(tokens, i);
    history.appendChild(h('div', { class: 'oop-step', html: richHtml(before) }));
    const newIndex = Math.max(0, i - 1 - (tokens.length < 3 ? 0 : 0));
    msg.className = 'oop-msg';
    msg.textContent = tokens.length === 1 ? `Done! The answer is ${fmt(tokens[0])}.` : 'Nice. What comes next?';
    render(newIndex);
    onChange();
  };
  render();
  return {
    el: h('div', { class: 'widget w-oop' }, history, line, msg),
    ready: () => tokens.length === 1,
    check: () => ({ ok: true, mistakes }),
    showAnswer() {},
    solve() {
      while (tokens.length > 1) {
        const i = allowedOps(tokens)[0];
        tokens = doOp(tokens, i);
      }
      render();
      onChange();
    },
    lock() { locked = true; },
    unlock() { locked = false; },
  };
}

// ---------------- Column arithmetic with digit boxes ----------------
function columnWidget(w, color, onChange) {
  const result = w.op === '+' ? w.a + w.b : w.op === '−' ? w.a - w.b : w.a * w.b;
  const a = String(w.a), b = String(w.b), r = String(result);
  const width = Math.max(a.length, b.length + 1, r.length + (w.op === '+' ? 0 : 0));
  const grid = h('div', { class: 'vis-column col-widget', style: { gridTemplateColumns: `repeat(${width}, 1fr)` } });
  const cells = [];
  let locked = false;
  // scratch row for carries/borrows
  for (let i = 0; i < width; i++) {
    grid.appendChild(h('input', { class: 'col-carry-in', maxlength: 2, inputmode: 'numeric', 'aria-label': 'carry', title: 'Scratch box for carrying / regrouping' }));
  }
  for (const ch of a.padStart(width, ' ')) grid.appendChild(h('span', { class: 'col-cell' }, ch.trim()));
  for (const ch of (w.op + b.padStart(width - 1, ' '))) grid.appendChild(h('span', { class: 'col-cell' }, ch.trim()));
  for (let i = 0; i < width; i++) grid.appendChild(h('span', { class: 'col-line' }));
  for (let i = 0; i < width; i++) {
    const inp = h('input', { class: 'col-in', maxlength: 1, inputmode: 'numeric', 'aria-label': `answer digit ${width - i}` });
    inp.addEventListener('input', () => {
      inp.value = inp.value.replace(/\D/g, '').slice(-1);
      if (inp.value && i > 0) cells[i - 1].focus();
      onChange();
    });
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !inp.value && i < width - 1) cells[i + 1].focus();
      if (e.key === 'ArrowLeft' && i > 0) cells[i - 1].focus();
      if (e.key === 'ArrowRight' && i < width - 1) cells[i + 1].focus();
    });
    cells.push(inp);
    grid.appendChild(inp);
  }
  const value = () => cells.map((c) => c.value || ' ').join('').trim();
  setTimeout(() => cells[width - 1]?.focus(), 50);
  return {
    el: h('div', { class: 'widget w-column' }, grid, h('div', { class: 'widget-tip' }, 'Type the answer from right to left. Little boxes on top are for carrying or regrouping.')),
    ready: () => /^\d+$/.test(value().replace(/\s/g, '')) && value().length > 0,
    check: () => ({ ok: Number(value().replace(/\s/g, '')) === result && !/\s/.test(value()) }),
    showAnswer() {
      const rr = r.padStart(width, ' ');
      cells.forEach((c, i) => { c.value = rr[i].trim(); c.classList.add('shown'); });
    },
    solve() { this.showAnswer(); onChange(); },
    lock() { locked = true; cells.forEach((c) => (c.disabled = true)); },
    unlock() { locked = false; cells.forEach((c) => (c.disabled = false)); },
    focus() { cells[width - 1]?.focus(); },
    get locked() { return locked; },
  };
}

// ---------------- Sort into bins ----------------
function binsWidget(w, color, onChange) {
  const placement = new Map(); // item index -> bin index
  let selected = null;
  let locked = false;
  const tray = h('div', { class: 'bins-tray' });
  const binEls = w.bins.map((name, bi) =>
    h('div', { class: 'bin', dataset: { bin: bi }, onClick: () => dropInto(bi) },
      h('div', { class: 'bin-title', html: richHtml(name) }), h('div', { class: 'bin-items' })));
  const chips = w.items.map((it, i) => {
    const chip = h('button', { class: 'chip chip-big', draggable: 'true', html: richHtml(String(it.label)), onClick: (e) => { e.stopPropagation(); select(i); } });
    chip.addEventListener('dragstart', (e) => { selected = i; e.dataTransfer.setData('text/plain', String(i)); });
    return chip;
  });
  binEls.forEach((b, bi) => {
    b.addEventListener('dragover', (e) => e.preventDefault());
    b.addEventListener('drop', (e) => { e.preventDefault(); dropInto(bi); });
  });
  tray.addEventListener('dragover', (e) => e.preventDefault());
  tray.addEventListener('drop', (e) => { e.preventDefault(); if (selected !== null) { placement.delete(selected); selected = null; layout(); } });
  const select = (i) => {
    if (locked) return;
    selected = selected === i ? null : i;
    sfx.tap();
    layout();
  };
  const dropInto = (bi) => {
    if (locked || selected === null) return;
    placement.set(selected, bi);
    selected = null;
    sfx.tap();
    layout();
    onChange();
  };
  const layout = () => {
    tray.replaceChildren();
    binEls.forEach((b) => b.querySelector('.bin-items').replaceChildren());
    chips.forEach((c, i) => {
      c.classList.toggle('selected', selected === i);
      c.classList.remove('wrong', 'right');
      if (placement.has(i)) binEls[placement.get(i)].querySelector('.bin-items').appendChild(c);
      else tray.appendChild(c);
    });
    binEls.forEach((b) => b.classList.toggle('armed', selected !== null));
    if (!tray.children.length) tray.appendChild(h('span', { class: 'bins-done' }, 'All sorted! Press Check.'));
  };
  layout();
  return {
    el: h('div', { class: 'widget w-bins' }, tray, h('div', { class: 'bins', style: { gridTemplateColumns: `repeat(${w.bins.length}, 1fr)` } }, binEls),
      h('div', { class: 'widget-tip' }, `${tap()} a card, then ${tap(true)} the box it belongs in.${isTouch() ? '' : ' (You can also drag.)'}`)),
    ready: () => placement.size === w.items.length,
    check: () => {
      let ok = true;
      chips.forEach((c, i) => {
        const good = placement.get(i) === w.items[i].bin;
        c.classList.toggle('wrong', !good);
        c.classList.toggle('right', good);
        if (!good) ok = false;
      });
      return { ok };
    },
    showAnswer() {
      w.items.forEach((it, i) => placement.set(i, it.bin));
      layout();
      chips.forEach((c) => c.classList.add('right'));
    },
    solve() { w.items.forEach((it, i) => placement.set(i, it.bin)); layout(); onChange(); },
    lock() { locked = true; },
    unlock() { locked = false; },
  };
}

// ---------------- Build a dot plot ----------------
function dotPlotBuild(w, color, onChange) {
  const counts = {};
  const added = []; // values in the order they were added, for Undo
  let locked = false;
  const target = {};
  w.data.forEach((v) => { target[v] = (target[v] || 0) + 1; });
  const holder = h('div', { class: 'dp-holder' });
  const draw = () => {
    const data = [];
    Object.entries(counts).forEach(([k, n]) => { for (let i = 0; i < n; i++) data.push(Number(k)); });
    const { svg, X, gap, H } = dotPlotSvg({ min: w.min, max: w.max, data, labels: w.labels }, color, { returnScale: true, maxStack: Math.max(...Object.values(target)) + 1 });
    svg.classList.add('interactive');
    for (let v = w.min; v <= w.max; v++) {
      const zone = s('rect', { x: X(v) - gap / 2 + 2, y: 0, width: gap - 4, height: H - 30, fill: 'transparent', class: 'dp-zone' });
      zone.addEventListener('pointerdown', (e) => {
        if (locked) return;
        sfx.tap();
        if (e.button === 2 || e.shiftKey) {
          if (counts[v]) { counts[v]--; const k = added.lastIndexOf(v); if (k >= 0) added.splice(k, 1); }
        } else { counts[v] = (counts[v] || 0) + 1; added.push(v); }
        draw();
        onChange();
      });
      zone.addEventListener('contextmenu', (e) => e.preventDefault());
      svg.appendChild(zone);
    }
    holder.replaceChildren(svg);
  };
  draw();
  const undo = h('button', { class: 'btn btn-small btn-ghost', onClick: () => {
    if (locked || !added.length) return;
    const v = added.pop();
    counts[v] = Math.max(0, (counts[v] || 0) - 1);
    sfx.tap(); draw(); onChange();
  } }, '↶ Undo');
  const clear = h('button', { class: 'btn btn-small btn-ghost', onClick: () => { if (!locked) { for (const k in counts) delete counts[k]; added.length = 0; draw(); onChange(); } } }, 'Clear');
  return {
    el: h('div', { class: 'widget w-dotplot' }, holder, h('div', { class: 'widget-tip' }, `${tap()} above a number to add a dot.${isTouch() ? '' : ' Right-click to remove one.'} `, undo, ' ', clear)),
    ready: () => Object.values(counts).some((n) => n > 0),
    check: () => {
      for (let v = w.min; v <= w.max; v++) if ((counts[v] || 0) !== (target[v] || 0)) return { ok: false };
      return { ok: true };
    },
    showAnswer() { for (const k in counts) delete counts[k]; Object.assign(counts, target); added.length = 0; draw(); },
    solve() { this.showAnswer(); onChange(); },
    lock() { locked = true; },
    unlock() { locked = false; },
  };
}

const WIDGETS = {
  numberline: numberLinePlace,
  fraction: fractionShade,
  grid: gridDraw,
  coord: coordPlot,
  oop: oopWidget,
  column: columnWidget,
  bins: binsWidget,
  dotplot: dotPlotBuild,
};

export function makeWidget(spec, color, onChange) {
  const fn = WIDGETS[spec.type];
  if (!fn) throw new Error('Unknown widget ' + spec.type);
  return fn(spec, color, onChange);
}

export const WIDGET_TYPES = Object.keys(WIDGETS);
