import { learn, example, choice, input, match, widget, mcq, near, n } from './helpers.js';
import { allowedOps, doOp } from '../ui/widgets-logic.js';

function fact(r) {
  const a = r.int(3, 12), b = r.int(3, 12);
  return input(`**${a} × ${b}** = [?]`, a * b, `${a} × ${b} = **${a * b}**.`, { hint: b > 2 ? `Think of ${a} × ${b - 1} = ${a * (b - 1)}, then add one more ${a}.` : undefined });
}

function vocab(r) {
  const a = r.int(3, 12), b = r.int(3, 12);
  const ask = r.pick(['product', 'factor']);
  if (ask === 'product') return mcq(r, `In **${a} × ${b} = ${a * b}**, which number is the **product**?`, a * b, [a, b], `The product is the answer to a multiplication: **${a * b}**.`, { count: 3 });
  return mcq(r, `In **${a} × ${b} = ${a * b}**, which number is a **factor**?`, a, [a * b, a + b], `The factors are the numbers being multiplied: ${a} and ${b}.`, { count: 3 });
}

function areaModel1(r) {
  const tens = r.int(2, 9) * 10, ones = r.int(1, 9), m = r.int(3, 9);
  const t = tens + ones;
  return input(`Use the area model to find **${t} × ${m}**.`, t * m, `${tens} × ${m} = ${tens * m} and ${ones} × ${m} = ${ones * m}. Add them: **${t * m}**.`,
    { visual: { kind: 'areamodel', a: [tens, ones], b: [m], showProducts: false }, hint: `Find ${tens} × ${m} and ${ones} × ${m}, then add.` });
}

function columnMul(minD, maxD) {
  return (r) => {
    const d = r.int(minD, maxD);
    const a = r.int(10 ** (d - 1) + 1, 10 ** d - 1);
    const b = r.int(3, 9);
    return widget(`Multiply: **${n(a)} × ${b}**`, { type: 'column', a, b, op: '×' }, `${n(a)} × ${b} = **${n(a * b)}**.`,
      { hint: `Multiply ${b} by each digit, starting with the ones. Carry the tens digit to the next column.` });
  };
}

function mulStory(r) {
  const a = r.int(105, 1450), b = r.int(3, 9);
  const stories = [
    [`A pilot flies **${n(a)}** miles each day for **${b}** days. How many miles is that?`, 'miles'],
    [`A factory makes **${n(a)}** bottles an hour. How many bottles does it make in **${b}** hours?`, 'bottles'],
    [`Each box holds **${n(a)}** paper clips. How many paper clips are in **${b}** boxes?`, 'paper clips'],
  ];
  const [t, unit] = r.pick(stories);
  return input(t, a * b, `${n(a)} × ${b} = **${n(a * b)}** ${unit}.`, { suffix: unit, hint: '“Each” and “for every” are clues to multiply.' });
}

function twoDigit(r) {
  const big = r.chance(0.4);
  const a = big ? r.int(101, 499) : r.int(12, 98);
  const b = r.int(11, 49);
  const bt = Math.floor(b / 10) * 10, bo = b % 10;
  return input(`Multiply: **${n(a)} × ${b}**`, a * b,
    `Split ${b} into ${bt} + ${bo}.\n${n(a)} × ${bo} = ${n(a * bo)}\n${n(a)} × ${bt} = ${n(a * bt)}\n${n(a * bo)} + ${n(a * bt)} = **${n(a * b)}**`,
    { hint: `Find ${n(a)} × ${bo} and ${n(a)} × ${bt}, then add the two answers.`, visual: big ? null : { kind: 'areamodel', a: [Math.floor(a / 10) * 10, a % 10].filter(Boolean), b: [bt, bo].filter(Boolean), showProducts: false } });
}

function tens(r) {
  const base = r.pick([3, 4, 5, 6, 7, 8, 9, 12, 15, 25, 36, 48, 64, 120, 305]);
  const p = r.pick([10, 100, 1000]);
  const kind = r.int(0, 2);
  if (kind === 0) return input(`**${n(base)} × ${n(p)}** = [?]`, base * p, `Multiplying by ${n(p)} moves each digit ${String(p).length - 1} place${p > 10 ? 's' : ''} to the left. **${n(base * p)}**.`, { hint: `How many zeros does ${n(p)} have?` });
  const a = r.int(2, 9) * 10, b = r.int(2, 9) * r.pick([10, 100]);
  return input(`**${n(a)} × ${n(b)}** = [?]`, a * b, `Multiply the front digits (${a / 10} × ${b / (b >= 100 ? 100 : 10)}), then add all the zeros: **${n(a * b)}**.`, { hint: 'Multiply the non-zero digits first, then count the zeros.' });
}

// ---- order of operations ----
function randomExpr(r) {
  const forms = [
    () => { const a = r.int(2, 20), b = r.int(2, 9), c = r.int(2, 9); return [a, '+', b, '×', c]; },
    () => { const a = r.int(2, 9), b = r.int(2, 9), c = r.int(1, a * b - 1); return [a, '×', b, '−', c]; },
    () => { const a = r.int(2, 12), b = r.int(2, 12), c = r.int(2, 6); return ['(', a, '+', b, ')', '×', c]; },
    () => { const c = r.int(2, 6), b = c * r.int(2, 8), a = r.int(b / c + 1, 40); return [a, '−', b, '÷', c]; },
    () => { const b = r.int(2, 6), a = b * r.int(2, 9), c = r.int(2, 5); return [a, '÷', b, '×', c]; },
    () => { const a = r.int(6, 15), b = r.int(1, 5), c = r.int(1, 6), d = r.int(1, 6); return ['(', a, '−', b, ')', '×', '(', c, '+', d, ')']; },
    () => { const a = r.int(2, 6), b = r.int(2, 9), c = r.int(2, 9); return [a, '^', 2, '+', b, '×', c]; },
    () => { const a = r.int(20, 60), b = r.int(2, 5), c = r.int(1, 6), d = r.int(1, 4); return [a, '−', b, '×', '(', c, '+', d, ')']; },
  ];
  return r.pick(forms)();
}

function evalTokens(tokens) {
  let t = tokens.slice();
  while (t.length > 1) t = doOp(t, allowedOps(t)[0]);
  return t[0];
}

function exprText(tokens) {
  return tokens.map(String).join(' ').replace(/\( /g, '(').replace(/ \)/g, ')').replace(/ \^ (\d+)/g, '^$1');
}

function oopWidgetGen(r) {
  const tokens = randomExpr(r);
  return widget('Solve it step by step. Click the operation that comes **first**.', { type: 'oop', tokens }, `The answer is **${evalTokens(tokens)}**.`);
}

function oopInput(r) {
  const tokens = randomExpr(r);
  const v = evalTokens(tokens);
  return input(`Use the order of operations:\n\n**${exprText(tokens)}** = [?]`, v, `Parentheses first, then exponents, then × and ÷, then + and −. The answer is **${v}**.`,
    { hint: 'Do the parentheses first. Then multiply or divide before you add or subtract.' });
}

export default {
  id: 'multiplication',
  title: 'Multiplication',
  subtitle: 'Area models, the standard algorithm, order of operations',
  description: 'From times tables to multiplying by 2-digit numbers, plus the order of operations rule.',
  color: '#AE3EC9',
  lessons: [
    {
      id: 'words',
      title: 'Products, factors and multiples',
      short: 'Times-table words',
      blurb: 'Learn the words for multiplication, and sharpen your times tables.',
      steps: [
        learn('The words', 'In **6 × 7 = 42**:\n\n**6** and **7** are **factors** (the numbers you multiply).\n**42** is the **product** (the answer).\n42 is also a **multiple** of 6 and of 7.', { visual: { kind: 'array', rows: 6, cols: 7, gap: 26 } }),
        choice('In **8 × 9 = 72**, what is the **product**?', ['8', '9', '72', '17'], 2, 'The product is the answer to a multiplication problem: **72**.'),
        learn('Turn it around', 'You can multiply in any order: **4 × 6 = 6 × 4**. Turn the array sideways and it’s the same dots!', { visual: [{ kind: 'array', rows: 4, cols: 6, gap: 26 }, { kind: 'array', rows: 6, cols: 4, gap: 26 }], tip: 'Knowing 4 × 6 means you also know 6 × 4. That halves the facts you need to remember!' }),
        match('Match each fact to its product.', [['6 × 8', '48'], ['7 × 7', '49'], ['9 × 6', '54'], ['8 × 8', '64']], '6 × 8 = 48, 7 × 7 = 49, 9 × 6 = 54, 8 × 8 = 64.'),
        input('**9 × 7** = [?]', 63, '9 × 7 = **63**. Trick: 10 × 7 = 70, minus one 7 = 63.', { hint: 'Try 10 × 7, then take away one 7.' }),
        input('**12 × 6** = [?]', 72, '12 × 6 = 10 × 6 + 2 × 6 = 60 + 12 = **72**.', { hint: 'Break 12 into 10 + 2.' }),
      ],
      practice: [fact, vocab],
    },
    {
      id: 'area-model',
      title: 'Multiply 2-digit by 1-digit numbers',
      short: 'Break it apart',
      blurb: 'Split the big number into tens and ones, multiply each, then add.',
      steps: [
        learn('Break it apart', 'To find **34 × 6**, split 34 into **30 + 4**. Multiply each part by 6:', { visual: { kind: 'areamodel', a: [30, 4], b: [6] } }),
        example('34 × 6', null, ['30 × 6 = **180**', '4 × 6 = **24**', '180 + 24 = **204**']),
        input('Find **47 × 3**.', 141, '40 × 3 = 120 and 7 × 3 = 21. 120 + 21 = **141**.', { visual: { kind: 'areamodel', a: [40, 7], b: [3], showProducts: false }, hint: 'What is 40 × 3? What is 7 × 3? Add them.' }),
        input('Find **58 × 4**.', 232, '50 × 4 = 200 and 8 × 4 = 32. 200 + 32 = **232**.', { visual: { kind: 'areamodel', a: [50, 8], b: [4], showProducts: false } }),
        input('Find **76 × 5** in your head.', 380, '70 × 5 = 350 and 6 × 5 = 30. 350 + 30 = **380**.'),
      ],
      practice: [areaModel1],
    },
    {
      id: 'algorithm',
      title: 'The standard algorithm',
      short: 'Stack and carry',
      blurb: 'A fast, stacked way to multiply: multiply each digit and carry.',
      steps: [
        learn('Stack it up', 'The **standard algorithm** is the area model squeezed into columns. Multiply the bottom digit by each top digit, starting with the **ones**.'),
        example('68 × 7', null, [
          'Ones: 8 × 7 = **56**. Write 6, carry 5 to the tens.',
          'Tens: 6 × 7 = 42, plus the carried 5 = **47**. Write 47.',
          { text: 'The answer is **476**.', visual: { kind: 'column', a: 68, b: 7, op: '×', answer: 476, carries: '.5.' } },
        ]),
        widget('Your turn: **73 × 6**', { type: 'column', a: 73, b: 6, op: '×' }, '3 × 6 = 18 (write 8, carry 1). 7 × 6 = 42, + 1 = 43 → **438**.', { hint: 'Ones first: 3 × 6 = 18. Write 8 and carry the 1.' }),
        widget('Try **59 × 8**', { type: 'column', a: 59, b: 8, op: '×' }, '9 × 8 = 72 (write 2, carry 7). 5 × 8 = 40, + 7 = 47 → **472**.'),
        choice('Check with an estimate: **59 × 8** is about 60 × 8 = …', ['48', '480', '4,800'], 1, '60 × 8 = **480**, and 472 is close. ✓'),
      ],
      practice: [columnMul(2, 2)],
    },
    {
      id: 'bigger',
      title: 'Multiply 3- and 4-digit numbers by 1-digit',
      short: 'More digits, same steps',
      blurb: 'More digits, same steps: multiply, carry, repeat.',
      steps: [
        example('1,326 × 4', 'Same steps, just more columns.', [
          'Ones: 6 × 4 = 24. Write 4, carry 2.',
          'Tens: 2 × 4 = 8, + 2 = 10. Write 0, carry 1.',
          'Hundreds: 3 × 4 = 12, + 1 = 13. Write 3, carry 1.',
          'Thousands: 1 × 4 = 4, + 1 = 5. Write 5.',
          { text: 'The answer is **5,304**.', visual: { kind: 'column', a: 1326, b: 4, op: '×', answer: 5304, carries: '.112.' } },
        ]),
        widget('Your turn: **245 × 3**', { type: 'column', a: 245, b: 3, op: '×' }, '5 × 3 = 15, 4 × 3 + 1 = 13, 2 × 3 + 1 = 7 → **735**.'),
        widget('Now: **2,718 × 5**', { type: 'column', a: 2718, b: 5, op: '×' }, '**13,590**. Notice the answer has 5 digits!', { hint: '8 × 5 = 40: write 0, carry 4.' }),
        input('A pilot flies **1,275** miles a day for **6** days. How many miles is that?', 7650, '1,275 × 6 = **7,650** miles.', { suffix: 'miles' }),
      ],
      practice: [columnMul(3, 4), mulStory],
    },
    {
      id: 'two-digit',
      title: 'Multiply by 2-digit numbers',
      short: 'Partial products',
      blurb: 'Split the 2-digit number into tens and ones, multiply twice, then add.',
      steps: [
        learn('Area model with two splits', 'For **23 × 14**, split both numbers: 23 = 20 + 3 and 14 = 10 + 4. That makes **4 small boxes**.', { visual: { kind: 'areamodel', a: [20, 3], b: [10, 4] } }),
        learn('Add the boxes', '200 + 30 + 80 + 12 = **322**.\n\nSo 23 × 14 = 322.'),
        example('46 × 32 (the stacked way)', 'Multiply by the ones digit, then by the tens digit, then add.', [
          '46 × **2** = **92**',
          '46 × **30** = **1,380**  (Tip: write a 0 in the ones place, then do 46 × 3.)',
          '92 + 1,380 = **1,472**',
        ]),
        input('Find **35 × 24**.', 840, '35 × 4 = 140 and 35 × 20 = 700. 140 + 700 = **840**.', { visual: { kind: 'areamodel', a: [30, 5], b: [20, 4], showProducts: false }, hint: 'Fill in the four boxes, then add them up.' }),
        input('Find **128 × 23**.', 2944, '128 × 3 = 384 and 128 × 20 = 2,560. 384 + 2,560 = **2,944**.', { hint: 'First 128 × 3, then 128 × 20.' }),
        input('Find **1,204 × 15**.', 18060, '1,204 × 5 = 6,020 and 1,204 × 10 = 12,040. Total: **18,060**.'),
      ],
      practice: [twoDigit],
    },
    {
      id: 'tens',
      title: 'Multiply by 10, 100 and 1,000',
      short: 'Shift the digits',
      blurb: 'Multiplying by 10 shifts every digit one place to the left.',
      steps: [
        learn('Digits shift left', 'Multiplying by 10 makes every digit worth **10 times more**, so each digit moves **one place left**. An empty ones place gets a 0.', {
          reveal: ['37 × 10 = **370**', '37 × 100 = **3,700**', '37 × 1,000 = **37,000**'],
        }),
        input('**54 × 100** = [?]', 5400, 'Shift two places left: **5,400**.'),
        input('**600 × 1,000** = [?]', 600000, '6 × 1 = 6, then add all five zeros (two from 600, three from 1,000): **600,000**.'),
        choice('**40 × 30** = ?', ['120', '1,200', '12,000', '70'], 1, '4 × 3 = 12, and there are two zeros: **1,200**.', { hint: 'Multiply 4 × 3 first, then count the zeros.' }),
        input('**250 × 10** = [?]', 2500, '**2,500**.'),
      ],
      practice: [tens],
    },
    {
      id: 'oop',
      title: 'Order of operations',
      short: 'Which step comes first?',
      blurb: 'When there’s more than one operation, follow the rules to know what comes first.',
      steps: [
        learn('Two answers?', 'What is **3 + 4 × 5**?\n\nIf you add first: 7 × 5 = 35.\nIf you multiply first: 3 + 20 = 23.\n\nMathematicians agreed on rules so everyone gets the **same** answer. The right answer is **23**.'),
        learn('The rules', 'Do the steps in this order:', {
          reveal: [
            '**P**arentheses ( ): do what’s inside first.',
            '**E**xponents: like 4^2 = 4 × 4 = 16.',
            '**M**ultiply and **D**ivide, from left to right.',
            '**A**dd and **S**ubtract, from left to right.',
          ],
          tip: 'Remember **PEMDAS**: “Please Excuse My Dear Aunt Sally.”',
        }),
        widget('Click the operation you should do **first**.', { type: 'oop', tokens: [3, '+', 7, '×', 9] }, 'Multiply first: 7 × 9 = 63. Then 3 + 63 = **66**.'),
        widget('Parentheses first! Click the operations in the right order.', { type: 'oop', tokens: ['(', 12, '+', 9, ')', '×', '(', 20, '÷', 4, ')'] }, '(12 + 9) = 21 and (20 ÷ 4) = 5. Then 21 × 5 = **105**.'),
        widget('Same level? Go **left to right**.', { type: 'oop', tokens: [48, '÷', 6, '×', 2] }, '÷ comes first because it’s on the left: 48 ÷ 6 = 8, then 8 × 2 = **16**.'),
        widget('With an exponent:', { type: 'oop', tokens: [5, '^', 2, '+', 3, '×', '(', 10, '−', 6, ')'] }, '(10 − 6) = 4, 5^2 = 25, 3 × 4 = 12, 25 + 12 = **37**.'),
        input('Now in your head: **20 − 4 × 3 + 1** = [?]', 9, '4 × 3 = 12 first. Then left to right: 20 − 12 = 8, 8 + 1 = **9**.', { hint: 'Multiply first, then go left to right.' }),
      ],
      practice: [oopWidgetGen, oopInput],
    },
  ],
};
