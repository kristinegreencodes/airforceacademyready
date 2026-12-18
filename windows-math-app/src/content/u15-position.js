import { learn, example, choice, input, widget, mcq, pickFrom, n } from './helpers.js';

const PLACES = [
  { x: 2, y: 6, label: '🏫 School', name: 'the school' },
  { x: 7, y: 5, label: '🌳 Park', name: 'the park' },
  { x: 5, y: 2, label: '🏠 Home', name: 'home' },
  { x: 1, y: 1, label: '📚 Library', name: 'the library' },
  { x: 8, y: 8, label: '🏊 Pool', name: 'the pool' },
];
const MAP = { kind: 'coord', xmin: 0, xmax: 10, ymin: 0, ymax: 10, cell: 34, points: PLACES.map(({ x, y, label }) => ({ x, y, label })) };

function mapGen(r) {
  const kind = r.int(0, 2);
  const p = r.pick(PLACES);
  if (kind === 0) return input(`On the map, what are the coordinates of **${p.name}**?`, [p.x, p.y], `${p.name[0].toUpperCase() + p.name.slice(1)} is ${p.x} across and ${p.y} up: **(${p.x}, ${p.y})**.`, { kind: 'pair', visual: MAP, hint: 'Across first, then up.' });
  if (kind === 1) return mcq(r, `What is at **(${p.x}, ${p.y})** on the map?`, p.label.slice(3), PLACES.filter((q) => q !== p).map((q) => q.label.slice(3)), `Go ${p.x} across and ${p.y} up. You reach **${p.label.slice(3)}**.`, { visual: MAP });
  let x = r.int(0, 10), y = r.int(0, 10);
  if (PLACES.some((q) => q.x === x && q.y === y)) x = (x + 1) % 11;
  return widget(`A new store opens at **(${x}, ${y})**. Plot it on the grid.`, { type: 'coord', xmin: 0, xmax: 10, ymin: 0, ymax: 10, target: [x, y] }, `Go ${x} across, then ${y} up.`);
}

function rectVertexGen(r) {
  const x1 = r.int(-4, 0), x2 = r.int(1, 4), y1 = r.int(-4, 0), y2 = r.int(1, 4);
  const corners = [[x1, y1], [x2, y1], [x2, y2], [x1, y2]];
  const miss = r.int(0, 3);
  const given = corners.filter((_, i) => i !== miss).map(([x, y], i) => ({ x, y, label: 'ABC'[i] }));
  const [mx, my] = corners[miss];
  return widget('A, B and C are three corners of a **rectangle**. Plot the fourth corner.', { type: 'coord', xmin: -5, xmax: 5, ymin: -5, ymax: 5, target: [mx, my], given }, `The missing corner is at **(${n(mx)}, ${n(my)})**: it lines up across from one corner and up/down from another.`, { hint: 'The fourth corner must line up with the other corners, straight across and straight up or down.' });
}

function distanceGen(r) {
  const horiz = r.chance(0.5);
  const fixed = r.int(-4, 4);
  let a = r.int(-5, 5), b = r.int(-5, 5);
  if (Math.abs(a - b) < 2) b = a + r.int(2, 4) * (a > 0 ? -1 : 1);
  const P = horiz ? [a, fixed] : [fixed, a];
  const Q = horiz ? [b, fixed] : [fixed, b];
  const d = Math.abs(a - b);
  const across = a * b < 0;
  return input(`How far apart are **(${n(P[0])}, ${n(P[1])})** and **(${n(Q[0])}, ${n(Q[1])})**?`, d,
    across ? `They are on opposite sides of the axis: ${Math.abs(a)} + ${Math.abs(b)} = **${d} units**.` : `They share ${horiz ? 'a y-value' : 'an x-value'}, so count the units between ${n(a)} and ${n(b)}: **${d} units**.`,
    { suffix: 'units', visual: { kind: 'coord', xmin: -6, xmax: 6, ymin: -6, ymax: 6, cell: 28, segments: [[P, Q]], points: [{ x: P[0], y: P[1], label: 'P' }, { x: Q[0], y: Q[1], label: 'Q' }] }, hint: across ? 'Count from each point to the axis, then add.' : 'Count the grid units between the points.' });
}

const neg = (v) => (v < 0 ? `(${n(v)})` : n(v));

function perimeterGen(r) {
  const x1 = r.int(-5, 0), x2 = r.int(1, 5), y1 = r.int(-5, 0), y2 = r.int(1, 5);
  const w = x2 - x1, hgt = y2 - y1;
  const poly = [[x1, y1], [x2, y1], [x2, y2], [x1, y2]];
  const area = r.chance(0.5);
  return input(`What is the **${area ? 'area' : 'perimeter'}** of the rectangle?`, area ? w * hgt : 2 * (w + hgt),
    `Width: ${n(x2)} − ${neg(x1)} = ${w}. Height: ${n(y2)} − ${neg(y1)} = ${hgt}. ${area ? `Area = ${w} × ${hgt} = **${w * hgt} square units**.` : `Perimeter = ${w} + ${hgt} + ${w} + ${hgt} = **${2 * (w + hgt)} units**.`}`,
    { suffix: area ? 'sq. units' : 'units', visual: { kind: 'coord', xmin: -6, xmax: 6, ymin: -6, ymax: 6, cell: 28, polygon: poly }, hint: 'Count the grid squares along the bottom and up the side.' });
}

export default {
  id: 'position',
  title: 'Position',
  subtitle: 'Maps, shapes and distance on a grid',
  description: 'Use coordinates to find places on a map, draw shapes, and measure distances on the coordinate plane.',
  color: '#862E9C',
  lessons: [
    {
      id: 'map',
      title: 'Coordinate maps',
      short: 'Find places on a grid',
      blurb: 'Coordinates are like an address for every spot on a map.',
      steps: [
        learn('A town on a grid', 'Here’s a map of a town on a coordinate grid. Every place has an address: an ordered pair **(x, y)**.\n\nThe school is at **(2, 6)**: 2 across, 6 up.', { visual: MAP }),
        input('What are the coordinates of the **park**?', [7, 5], 'The park is 7 across and 5 up: **(7, 5)**.', { kind: 'pair', visual: MAP, hint: 'Across first, then up.' }),
        choice('What is at **(5, 2)**?', ['School', 'Home', 'Library', 'Pool'], 1, '5 across, 2 up: that’s **home**. 🏠', { visual: MAP }),
        widget('A new café opens at **(9, 3)**. Plot it!', { type: 'coord', xmin: 0, xmax: 10, ymin: 0, ymax: 10, target: [9, 3], given: MAP.points }, '9 across, 3 up.'),
        pickFrom('From home (5, 2), you walk **3 units up**. Where are you now?', ['(8, 2)', '(5, 5)', '(2, 5)', '(5, −1)'], '(5, 5)', 'Going up changes only the **y** number: 2 + 3 = 5. You’re at **(5, 5)**.', { visual: MAP }),
      ],
      practice: [mapGen],
    },
    {
      id: 'shapes',
      title: 'Shapes on the plane',
      short: 'Connect the dots',
      blurb: 'Plot the corners of a shape and connect them.',
      steps: [
        learn('Corners have coordinates', 'Connect the points (−3, −2), (3, −2), (3, 2) and (−3, 2) and you get a **rectangle**!', { visual: { kind: 'coord', xmin: -5, xmax: 5, ymin: -5, ymax: 5, polygon: [[-3, -2], [3, -2], [3, 2], [-3, 2]], points: [{ x: -3, y: -2, label: '(−3, −2)' }, { x: 3, y: -2, label: '(3, −2)' }, { x: 3, y: 2, label: '(3, 2)' }, { x: -3, y: 2, label: '(−3, 2)' }] } }),
        widget('A, B and C are three corners of a **square**. Plot the fourth corner.', { type: 'coord', xmin: -5, xmax: 5, ymin: -5, ymax: 5, target: [-2, -3], given: [{ x: -2, y: 1, label: 'A' }, { x: 2, y: 1, label: 'B' }, { x: 2, y: -3, label: 'C' }] }, 'The square is 4 units on each side. The last corner is below A and left of C: **(−2, −3)**.', { hint: 'It must be straight below A and straight across from C.' }),
        input('What is the **perimeter** of this rectangle?', 20, 'Width: 3 − (−3) = 6. Height: 2 − (−2) = 4. Perimeter = 6 + 4 + 6 + 4 = **20 units**.', { suffix: 'units', visual: { kind: 'coord', xmin: -5, xmax: 5, ymin: -5, ymax: 5, polygon: [[-3, -2], [3, -2], [3, 2], [-3, 2]] }, hint: 'Count the grid squares along each side.' }),
      ],
      practice: [rectVertexGen, perimeterGen],
    },
    {
      id: 'distance',
      title: 'Distance on the plane',
      short: 'How far apart?',
      blurb: 'When two points line up, count the units between them.',
      steps: [
        learn('Same row or column', 'Points (1, 3) and (5, 3) have the **same y**, so they’re on the same row.\n\nCount across: from 1 to 5 is **4 units**. (5 − 1 = 4)', { visual: { kind: 'coord', xmin: -1, xmax: 6, ymin: -1, ymax: 5, segments: [[[1, 3], [5, 3]]], points: [{ x: 1, y: 3, label: 'A' }, { x: 5, y: 3, label: 'B' }] } }),
        input('How far apart are **(2, 1)** and **(2, 6)**?', 5, 'Same x, so count up: 6 − 1 = **5 units**.', { suffix: 'units', visual: { kind: 'coord', xmin: -1, xmax: 6, ymin: -1, ymax: 7, segments: [[[2, 1], [2, 6]]], points: [{ x: 2, y: 1 }, { x: 2, y: 6 }] } }),
        example('Crossing an axis', 'How far apart are (−3, 2) and (4, 2)?', ['From −3 to 0 is **3** units.', 'From 0 to 4 is **4** units.', 'Total: 3 + 4 = **7 units**.'], { visual: { kind: 'coord', xmin: -5, xmax: 5, ymin: -2, ymax: 4, segments: [[[-3, 2], [4, 2]]], points: [{ x: -3, y: 2, label: '(−3, 2)' }, { x: 4, y: 2, label: '(4, 2)' }] }, tip: 'When the points are on opposite sides of an axis, **add** their distances from the axis.' }),
        input('How far apart are **(1, −4)** and **(1, 3)**?', 7, 'From −4 up to 0 is 4, and 0 up to 3 is 3. Total: **7 units**.', { suffix: 'units', hint: 'Count from each point to the x-axis, then add.' }),
      ],
      practice: [distanceGen],
    },
  ],
};
