import { learn, example, choice, input, multi, widget, pickFrom, n } from './helpers.js';

function missingGen(r) {
  const forms = [
    () => { const a = r.int(2, 9), b = r.int(2, 9), c = r.int(1, a * b - 1); return [`${a} × ${b} = ${a * b + c} − [?]`, c]; },
    () => { const a = r.int(5, 30), b = r.int(2, 9); const s = a + b; const c = r.int(2, 9); if (s % c) return null; return [`${a} + ${b} = ${c} × [?]`, s / c]; },
    () => { const q = r.int(2, 9), d = r.int(2, 9); const x = r.int(1, q * d - 1); return [`${q * d} ÷ ${d} = ${q + x} − [?]`, x]; },
    () => { const a = r.int(10, 50), b = r.int(1, 9), c = r.int(1, a - b); return [`${a} − ${b} = ${c} + [?]`, a - b - c]; },
  ];
  let f = null;
  while (!f) f = r.pick(forms)();
  const [text, ans] = f;
  return input(`Find the missing number that makes both sides **equal**:\n\n**${text}**`, ans, `Work out the side you can: then find what makes the other side match. The missing number is **${ans}**.`, { hint: 'Work out the side with no box first.' });
}

function trueFalseGen(r) {
  const a = r.int(2, 9), b = r.int(2, 9);
  const right = a * b;
  const isTrue = r.chance(0.5);
  const other = isTrue ? right : right + r.pick([-3, -2, -1, 1, 2, 3]);
  const k = r.int(1, 20);
  return pickFrom(`Is this equation **true**?\n\n**${a} × ${b} = ${other + k} − ${k}**`, ['True', 'False'], isTrue ? 'True' : 'False',
    `Left side: ${a} × ${b} = ${right}. Right side: ${other + k} − ${k} = ${other}. ${isTrue ? 'Both are equal, so it’s true.' : 'They are different, so it’s false.'}`, { hint: 'Work out each side separately. Are they the same?' });
}

function solveGen(r) {
  const kind = r.int(0, 3);
  const x = r.int(2, 15);
  const v = r.pick(['n', 'x', 'm', 'k', 'y']);
  if (kind === 0) { const a = r.int(2, 30); return input(`Solve: **${v} + ${a} = ${x + a}**\n\nWhat is ${v}?`, x, `${v} = ${x + a} − ${a} = **${x}**. Check: ${x} + ${a} = ${x + a} ✓`, { hint: `What number plus ${a} makes ${x + a}?` }); }
  if (kind === 1) { const a = r.int(2, 20); return input(`Solve: **${v} − ${a} = ${x}**\n\nWhat is ${v}?`, x + a, `${v} = ${x} + ${a} = **${x + a}**. Check: ${x + a} − ${a} = ${x} ✓`, { hint: `Undo the subtraction by adding ${a}.` }); }
  if (kind === 2) { const a = r.int(2, 9); return input(`Solve: **${a}${v} = ${a * x}** (${a}${v} means ${a} × ${v})\n\nWhat is ${v}?`, x, `${v} = ${a * x} ÷ ${a} = **${x}**.`, { hint: `What number times ${a} makes ${a * x}?` }); }
  const a = r.int(2, 9); return input(`Solve: **${v} ÷ ${a} = ${x}**\n\nWhat is ${v}?`, x * a, `${v} = ${x} × ${a} = **${x * a}**.`, { hint: `Undo the division by multiplying by ${a}.` });
}

function evalGen(r) {
  const v = r.pick(['a', 'n', 'x', 'b']);
  const val = r.int(2, 9), m = r.int(2, 9), c = r.int(1, 12);
  const plus = r.chance(0.5);
  const ans = plus ? m * val + c : m * val - c;
  if (ans < 0) return evalGen(r);
  return input(`If **${v} = ${val}**, what is **${m}${v} ${plus ? '+' : '−'} ${c}**?`, ans, `${m}${v} means ${m} × ${v} = ${m} × ${val} = ${m * val}. Then ${m * val} ${plus ? '+' : '−'} ${c} = **${ans}**.`, { hint: `Replace ${v} with ${val}. Remember ${m}${v} means ${m} × ${v}.` });
}

function plotGen(r) {
  const four = r.chance(0.6);
  const x = four ? r.int(-5, 5) : r.int(0, 8), y = four ? r.int(-5, 5) : r.int(0, 8);
  if (x === 0 && y === 0) return plotGen(r);
  return widget(`Plot the point **(${n(x)}, ${n(y)})**.`, four ? { type: 'coord', xmin: -5, xmax: 5, ymin: -5, ymax: 5, target: [x, y] } : { type: 'coord', xmin: 0, xmax: 8, ymin: 0, ymax: 8, target: [x, y] },
    `Start at (0, 0). ${x === 0 ? 'x is 0, so don’t move across' : `Go ${Math.abs(x)} ${x > 0 ? 'right' : 'left'}`}. Then ${y === 0 ? 'y is 0, so don’t move up or down' : `go ${Math.abs(y)} ${y > 0 ? 'up' : 'down'}`}.`, { hint: 'x first (across), then y (up or down).' });
}

function quadrantGen(r) {
  let x = r.int(-9, 9), y = r.int(-9, 9);
  if (!x) x = 3;
  if (!y) y = -2;
  const q = x > 0 ? (y > 0 ? 'I' : 'IV') : y > 0 ? 'II' : 'III';
  return pickFrom(`Which quadrant is the point **(${n(x)}, ${n(y)})** in?`, ['I', 'II', 'III', 'IV'], q,
    `x is ${x > 0 ? 'positive (right)' : 'negative (left)'} and y is ${y > 0 ? 'positive (up)' : 'negative (down)'}, so it’s in quadrant **${q}**.`, { visual: { kind: 'coord', xmin: -4, xmax: 4, ymin: -4, ymax: 4, quadrants: true, cell: 26 } });
}

function nameGen(r) {
  const x = r.int(-4, 4), y = r.int(-4, 4);
  if (!x && !y) return nameGen(r);
  return input('What are the coordinates of point **P**?', [x, y], `P is ${Math.abs(x)} ${x >= 0 ? 'right' : 'left'} and ${Math.abs(y)} ${y >= 0 ? 'up' : 'down'}: **(${n(x)}, ${n(y)})**.`,
    { kind: 'pair', visual: { kind: 'coord', xmin: -5, xmax: 5, ymin: -5, ymax: 5, points: [{ x, y, label: 'P' }] }, hint: 'Read across (x) first, then up or down (y).' });
}

export default {
  id: 'algebra',
  title: 'Algebra',
  subtitle: 'Equal expressions, variables, the coordinate plane',
  description: 'Balance equations, use letters for unknown numbers, and find your way around the coordinate plane.',
  color: '#7048E8',
  lessons: [
    {
      id: 'equivalent',
      title: 'Equivalent expressions',
      short: 'Balance both sides',
      blurb: 'An equals sign means both sides have the same value, like a balanced scale.',
      steps: [
        learn('= means “same value”', 'The equals sign means **both sides have the same value**. Think of a balance scale.\n\n**4 + 6 = 5 + 5** is true, because both sides equal 10.', { visual: { kind: 'balance', left: '4 + 6', right: '5 + 5' } }),
        learn('Unbalanced', '**3 × 4** and **10 + 3** are **not** equal: 12 and 13. The scale tips!\n\nWe write 3 × 4 ≠ 10 + 3. (≠ means “is not equal to”.)', { visual: { kind: 'balance', left: '3 × 4', right: '10 + 3', tilt: 1 } }),
        choice('Is **7 × 3 = 25 − 4** true?', ['Yes, both sides are 21', 'No, they are different'], 0, '7 × 3 = 21 and 25 − 4 = 21. Balanced! ✓'),
        multi('Select **all** the equations that are **true**.', ['2 × 6 = 15 − 3', '9 + 4 = 3 × 5', '24 ÷ 4 = 2 × 3', '50 − 10 = 8 × 6', '7 + 7 = 2 × 7'], [0, 2, 4],
          '12 = 12 ✓, 13 ≠ 15 ✗, 6 = 6 ✓, 40 ≠ 48 ✗, 14 = 14 ✓.', { hint: 'Work out both sides of each one.' }),
        input('Find the missing number:\n\n**8 × 3 = 30 − [?]**', 6, 'Left side: 8 × 3 = 24. So 30 − [?] must be 24. 30 − **6** = 24.', { visual: { kind: 'balance', left: '8 × 3', right: '30 − ?' }, hint: 'First find 8 × 3. Then what do you take from 30 to get that?' }),
        input('Find the missing number:\n\n**36 ÷ [?] = 2 × 3**', 6, '2 × 3 = 6. So 36 ÷ [?] = 6. 36 ÷ **6** = 6.'),
      ],
      practice: [missingGen, trueFalseGen],
    },
    {
      id: 'variables',
      title: 'Letters for numbers (variables)',
      short: 'Solve for the mystery number',
      blurb: 'A letter can stand for a mystery number. Find it!',
      steps: [
        learn('Mystery numbers', 'In algebra, a **letter** can stand for a number we don’t know yet. It’s called a **variable**.\n\n**n + 5 = 12**\n\nWhat number plus 5 makes 12? **n = 7**.', { tip: 'A variable works just like the [?] box you’ve seen before.' }),
        example('Solve 4 × m = 28', null, ['Ask: what times 4 makes 28?', '4 × 7 = 28, so **m = 7**.', 'Check by putting 7 back in: 4 × 7 = 28 ✓']),
        input('Solve: **x − 9 = 15**\n\nWhat is x?', 24, 'What minus 9 is 15? Add 9 back: 15 + 9 = **24**. Check: 24 − 9 = 15 ✓', { hint: 'Undo the − 9 by adding 9.' }),
        input('Solve: **45 ÷ k = 9**\n\nWhat is k?', 5, '45 ÷ **5** = 9. Check: 9 × 5 = 45 ✓'),
        learn('Variables in expressions', 'A number right next to a letter means **multiply**: **3n** means 3 × n.\n\nIf n = 4, then **3n + 2** = 3 × 4 + 2 = **14**.'),
        input('If **a = 6**, what is **5a − 4**?', 26, '5 × 6 = 30, and 30 − 4 = **26**.'),
        choice('Which expression means “**8 more than** a number n”?', ['8n', 'n − 8', 'n + 8', '8 ÷ n'], 2, '“More than” means add: **n + 8**.'),
      ],
      practice: [solveGen, evalGen],
    },
    {
      id: 'plane',
      title: 'The coordinate plane',
      short: 'Points, axes and quadrants',
      blurb: 'Every point on a grid has an address: an ordered pair (x, y).',
      steps: [
        learn('A map for numbers', 'The **coordinate plane** has two number lines:\n\nThe **x-axis** goes across →\nThe **y-axis** goes up ↑\n\nThey cross at the **origin**, (0, 0).', { visual: { kind: 'coord', xmin: 0, xmax: 6, ymin: 0, ymax: 6, points: [{ x: 0, y: 0, label: 'origin (0, 0)', color: '#868E96' }] } }),
        learn('Ordered pairs', 'A point’s address is an **ordered pair** (x, y). For **(3, 4)**: go **3 across** first, then **4 up**.', { visual: { kind: 'coord', xmin: 0, xmax: 6, ymin: 0, ymax: 6, path: [3, 4], points: [{ x: 3, y: 4, label: '(3, 4)' }] }, tip: 'Remember: you walk across the hall before you climb the stairs. x first, then y!' }),
        widget('Plot the point **(2, 5)**.', { type: 'coord', xmin: 0, xmax: 6, ymin: 0, ymax: 6, target: [2, 5] }, 'Go 2 across, then 5 up.'),
        learn('Four quadrants', 'The axes keep going into **negative** numbers. They split the plane into **four quadrants**, numbered I, II, III, IV counter-clockwise.', { visual: { kind: 'coord', xmin: -5, xmax: 5, ymin: -5, ymax: 5, quadrants: true, points: [{ x: 3, y: 2, label: '(3, 2)' }, { x: -4, y: 1, label: '(−4, 1)' }, { x: -2, y: -3, label: '(−2, −3)' }, { x: 2, y: -4, label: '(2, −4)' }] } }),
        widget('Plot the point **(−3, 2)**.', { type: 'coord', xmin: -5, xmax: 5, ymin: -5, ymax: 5, target: [-3, 2] }, '−3 means 3 to the **left**. Then 2 up.', { hint: 'A negative x means go left.' }),
        pickFrom('Which quadrant is **(4, −3)** in?', ['I', 'II', 'III', 'IV'], 'IV', 'Right (x positive) and down (y negative) is quadrant **IV**.'),
        input('What are the coordinates of point **A**?', [-2, -4], 'A is 2 left and 4 down: **(−2, −4)**.', { kind: 'pair', visual: { kind: 'coord', xmin: -5, xmax: 5, ymin: -5, ymax: 5, points: [{ x: -2, y: -4, label: 'A' }] } }),
      ],
      practice: [plotGen, quadrantGen, nameGen],
    },
  ],
};

