import { learn, example, choice, input, multi, order, widget, mcq, pickFrom, near, n, words, PLACES } from './helpers.js';
import { factors, gcd, lcm, isPrime, roundTo, placeValue } from '../lib/math.js';

// ---------- practice generators ----------
function digitValue(minDigits, maxDigits) {
  return (r) => {
    const len = r.int(minDigits, maxDigits);
    let num;
    do num = r.int(10 ** (len - 1), 10 ** len - 1); while (new Set(String(num)).size < len - 1);
    const p = r.int(0, len - 1);
    const digit = Math.floor(num / 10 ** p) % 10;
    if (digit === 0) return digitValue(minDigits, maxDigits)(r);
    const val = digit * 10 ** p;
    const wrongs = [0, 1, 2, 3, 4, 5, 6].filter((q) => q !== p && q < len + 1).map((q) => digit * 10 ** q);
    return mcq(r, `What is the value of the **${digit}** in **${n(num)}**?`, val, r.shuffle(wrongs),
      `The ${digit} is in the **${PLACES[10 ** p]}** place, so it is worth ${digit} × ${n(10 ** p)} = **${n(val)}**.`,
      { visual: { kind: 'placevalue', n: num, highlight: p, groups: len > 3 }, hint: 'Count places from the right: ones, tens, hundreds, thousands…' });
  };
}

function expanded(minDigits, maxDigits) {
  return (r) => {
    const len = r.int(minDigits, maxDigits);
    const num = r.int(10 ** (len - 1), 10 ** len - 1);
    const parts = [];
    for (let p = len - 1; p >= 0; p--) { const v = placeValue(num, p); if (v) parts.push(n(v)); }
    return input(`Write the number:\n\n**${parts.join(' + ')}**`, num, `Put each digit in its place. Any missing place gets a 0. The number is **${n(num)}**.`, { hint: 'Start with the biggest place. If a place is missing, it needs a 0.' });
  };
}

function rounding(places, minDigits, maxDigits) {
  return (r) => {
    const place = r.pick(places);
    const len = r.int(Math.max(minDigits, String(place).length + 1), maxDigits);
    const num = r.int(10 ** (len - 1), 10 ** len - 1);
    if (num % place === 0) return rounding(places, minDigits, maxDigits)(r);
    const ans = roundTo(num, place);
    const look = Math.floor((num % place) / (place / 10));
    return input(`Round **${n(num)}** to the nearest **${n(place)}**.`, ans,
      `Look at the digit to the right of the ${PLACES[place]} place: it’s **${look}**. ${look >= 5 ? '5 or more → round up.' : '4 or less → round down.'} So ${n(num)} rounds to **${n(ans)}**.`,
      { hint: `Find the ${PLACES[place]} digit, then look at the digit just to its right.` });
  };
}

function compareGen(r) {
  const len = r.int(4, 6);
  const a = r.int(10 ** (len - 1), 10 ** len - 1);
  let b;
  const kind = r.int(0, 3);
  if (kind === 0) b = a;
  else if (kind === 1) b = a + r.pick([1, 10, 100, 1000]) * r.pick([1, -1]);
  else { const s = String(a).split(''); const i = r.int(1, s.length - 1); s[i] = String((Number(s[i]) + r.int(1, 8)) % 10); b = Number(s.join('')); }
  const sym = a > b ? '>' : a < b ? '<' : '=';
  return pickFrom(`Which symbol makes this true?\n\n**${n(a)}** [?] **${n(b)}**`, ['<', '>', '='], sym,
    sym === '=' ? 'They are the same number, so they are equal.' : `Compare digits from the left. The first place where they differ decides it. ${n(a)} ${sym} ${n(b)}.`,
    { hint: 'The open side of < or > faces the bigger number.' });
}

function orderGen(r) {
  const len = r.int(4, 5);
  const base = r.int(10 ** (len - 1), 10 ** len - 1);
  const set = new Set([base]);
  while (set.size < 4) set.add(Number(String(base).split('').map((d, i) => (i === 0 ? d : r.int(0, 9))).join('')));
  const items = [...set].sort((x, y) => x - y).map(n);
  return order('Put these numbers in order from **least** to **greatest**.', items, `In order: ${items.join(', ')}. Compare place by place from the left.`);
}

function factorsGen(r) {
  const num = r.pick([12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48]);
  const fs = factors(num);
  const non = [];
  for (let k = 2; k < num && non.length < 6; k++) if (num % k) non.push(k);
  const wrong = r.pick(non);
  const shown = r.shuffle(r.sample(fs.slice(1, -1), Math.min(3, fs.length - 2)).concat([wrong])).concat([]);
  return mcq(r, `Which number is **NOT** a factor of **${num}**?`, wrong, shown.filter((x) => x !== wrong),
    `${num} ÷ ${wrong} leaves a remainder, so ${wrong} is not a factor. The factors of ${num} are ${fs.join(', ')}.`,
    { hint: 'A factor divides the number with nothing left over.' });
}

function factorsMulti(r) {
  const num = r.pick([6, 8, 10, 12, 14, 15, 16, 18, 20, 21, 24]);
  const items = [];
  for (let k = 1; k <= Math.min(num, 12); k++) items.push(k);
  const fs = factors(num);
  return multi(`Select **all** the factors of **${num}**.`, items, items.map((v, i) => (num % v === 0 ? i : -1)).filter((i) => i >= 0),
    `The factors of ${num} are ${fs.join(', ')}.`, { hint: `Try dividing ${num} by each number. If there’s no remainder, it’s a factor.` });
}

function gcfGen(r) {
  const g = r.pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 12]);
  let a, b;
  do { a = g * r.int(1, 6); b = g * r.int(2, 8); } while (a === b || gcd(a, b) !== g);
  return input(`What is the **greatest common factor (GCF)** of **${a}** and **${b}**?`, g,
    `Factors of ${a}: ${factors(a).join(', ')}.\nFactors of ${b}: ${factors(b).join(', ')}.\nThe biggest number in both lists is **${g}**.`,
    { hint: 'List the factors of each number. Find the biggest one they share.' });
}

function gcfWord(r) {
  const g = r.pick([3, 4, 5, 6, 8]);
  let a, b;
  do { a = g * r.int(2, 6); b = g * r.int(2, 7); } while (a === b || gcd(a, b) !== g);
  const [x, y] = r.pick([['red markers', 'blue markers'], ['apples', 'oranges'], ['stickers', 'pencils'], ['cookies', 'brownies']]);
  return input(`You have **${a} ${x}** and **${b} ${y}**. You want to make identical gift bags with nothing left over. What is the **greatest** number of bags you can make?`, g,
    `The number of bags must be a factor of both ${a} and ${b}. The greatest common factor is **${g}**.`, { hint: 'This is a GCF question.' });
}

function multipleGen(r) {
  const k = r.int(3, 9);
  const ans = k * r.int(3, 9);
  const wrongs = near(r, ans, 4, 6, 1).filter((w) => w % k !== 0);
  return mcq(r, `Which number is a **multiple of ${k}**?`, ans, wrongs, `${ans} = ${k} × ${ans / k}, so it is a multiple of ${k}.`, { hint: `Count by ${k}s: ${k}, ${2 * k}, ${3 * k}, …` });
}

function skipGen(r) {
  const k = r.int(3, 12);
  const start = r.int(1, 4);
  const seq = [0, 1, 2, 3, 4].map((i) => k * (start + i));
  const miss = r.int(1, 4);
  const shown = seq.map((v, i) => (i === miss ? '[?]' : n(v))).join(', ');
  return input(`These are multiples of ${k}. What number is missing?\n\n**${shown}**`, seq[miss], `Add ${k} each time: the missing number is **${seq[miss]}**.`, { hint: `Each number is ${k} more than the one before.` });
}

function lcmGen(r) {
  let a, b;
  do { a = r.int(2, 10); b = r.int(2, 12); } while (a === b || lcm(a, b) > 72);
  const L = lcm(a, b);
  const ma = [1, 2, 3, 4, 5, 6].map((i) => a * i).filter((v) => v <= L).join(', ');
  return input(`What is the **least common multiple (LCM)** of **${a}** and **${b}**?`, L,
    `Multiples of ${a}: ${ma}…\nThe first one that is also a multiple of ${b} is **${L}**.`, { hint: 'Count by the bigger number until you reach a number the smaller one also goes into.' });
}

function intHopGen(r) {
  const start = r.int(-5, 5);
  const move = r.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
  const end = start + move;
  if (end < -8 || end > 8) return intHopGen(r);
  return widget(`Start at **${n(start)}**. Move **${Math.abs(move)} ${move > 0 ? 'forward (right)' : 'back (left)'}**. Place a point where you land.`,
    { type: 'numberline', min: -8, max: 8, target: end, given: [{ v: start, label: 'start', color: '#868E96' }] },
    `${n(start)} ${move > 0 ? '+' : '−'} ${Math.abs(move)} = **${n(end)}**.`, { hint: 'Right is the positive direction. Left is the negative direction.' });
}

function intCompare(r) {
  let a = r.int(-12, 12), b = r.int(-12, 12);
  if (a === b) b = a - 3;
  const big = Math.max(a, b);
  return mcq(r, `Which number is **greater**: ${n(a)} or ${n(b)}?`, big, [Math.min(a, b)],
    `On a number line, ${n(big)} is further to the **right**, so it is greater.`, { count: 2, hint: 'Picture a number line. Numbers get bigger as you go right.' });
}

function primeGen(r) {
  const num = r.int(2, 50);
  const ans = num === 1 ? 'neither' : isPrime(num) ? 'Prime' : 'Composite';
  const fs = factors(num);
  return pickFrom(`Is **${num}** prime or composite?`, ['Prime', 'Composite'], ans,
    ans === 'Prime' ? `${num} has only two factors: 1 and ${num}. That makes it **prime**.` : `${num} has more than two factors (${fs.join(', ')}), so it is **composite**.`,
    { hint: 'Can you split it into equal rows in more than one way?' });
}

// ---------- unit ----------
export default {
  id: 'whole',
  title: 'Whole Numbers',
  subtitle: 'Place value, rounding, factors, multiples and integers',
  description: 'How big numbers are built, how to round them, and the secret life of factors, multiples, primes and negative numbers.',
  color: '#4C6EF5',
  lessons: [
    {
      id: 'place-value',
      title: 'Place value to 99,999',
      short: 'What each digit is worth',
      blurb: 'Every digit has a job. Its **place** tells you how much it’s worth.',
      steps: [
        learn('Every digit has a job', 'In the number **45,312**, each digit sits in a **place**. The place tells you what the digit is worth.',
          { visual: { kind: 'placevalue', n: 45312, groups: true } }),
        example('What is the 5 worth?', 'Let’s find the value of the **5** in 45,312.', [
          'Find the 5. It sits in the **thousands** place.',
          { text: 'So it is worth 5 × 1,000 = **5,000**.', visual: { kind: 'placevalue', n: 45312, highlight: 3, groups: true } },
        ]),
        choice('In **72,814**, what is the value of the **7**?', ['70,000', '7,000', '700', '7'], 0,
          'The 7 is in the **ten thousands** place: 7 × 10,000 = 70,000.', { visual: { kind: 'placevalue', n: 72814, groups: true }, hint: 'Which place is the 7 in? Read the labels on top.' }),
        learn('Expanded form', 'Expanded form stretches a number out to show what every digit is worth:\n\n**45,312 = 40,000 + 5,000 + 300 + 10 + 2**',
          { tip: 'Add the parts back together and you get the number again.' }),
        input('Write this as one number:\n\n**60,000 + 4,000 + 500 + 7**', 64507,
          'There are no tens, so the tens place gets a **0**: 64,507.', { hint: 'Is there a tens part? If not, put a 0 in the tens place.' }),
        input('Write the number with **3** ten thousands, **6** thousands, **0** hundreds, **2** tens and **9** ones.', 36029,
          'Put each digit in its place: 3 | 6 | 0 | 2 | 9 → **36,029**.', { visual: { kind: 'placevalue', n: '     ', minInt: 5 } }),
        learn('Ten times bigger', 'Each place is worth **10 times** the place to its right.\n\n10 ones = 1 ten\n10 tens = 1 hundred\n10 hundreds = 1 thousand',
          { visual: { kind: 'placevalue', n: 4444, groups: true, caption: 'Each 4 is worth 10 times the 4 to its right.' } }),
        choice('The 4 in **4,000** is how many times the value of the 4 in **400**?', ['4', '10', '100', '1,000'], 1,
          '4,000 is 10 times 400. Moving one place left makes a digit worth 10 times as much.'),
      ],
      practice: [digitValue(4, 5), expanded(4, 5)],
    },
    {
      id: 'rounding',
      title: 'Rounding to 100, 1,000 and 10,000',
      short: 'Find the nearest friendly number',
      blurb: 'Rounding makes numbers easier to think about. Find the nearest “friendly” number.',
      steps: [
        learn('What is rounding?', 'Rounding means finding the **nearest friendly number**, like a number ending in 00.\n\nIs **362** closer to 300 or 400?',
          { visual: { kind: 'numberline', min: 300, max: 400, step: 10, labelEvery: 5, points: [{ v: 362, label: '362' }] } }),
        learn('Closer to 400', '362 is **38** away from 400 but **62** away from 300. So 362 rounds to **400**.',
          { visual: { kind: 'numberline', min: 300, max: 400, step: 10, labelEvery: 5, points: [{ v: 362, label: '362' }], highlight: [362, 400] } }),
        learn('The rounding rule', 'You don’t need a number line every time. Use this rule:', {
          reveal: [
            'Find the digit in the place you are rounding to.',
            'Look at the digit just to its **right**.',
            '**0, 1, 2, 3, 4** → round **down** (keep the digit the same).',
            '**5, 6, 7, 8, 9** → round **up** (add 1 to the digit).',
            'Change every digit to the right into **0**.',
          ],
        }),
        example('Round 4,682 to the nearest hundred', null, [
          'The hundreds digit is **6** (4,__6__82).',
          'The digit to its right is **8**. That’s 5 or more, so round **up**.',
          '6 becomes 7, and the digits after it become 0: **4,700**.',
        ]),
        widget('Place **7,350** on the number line.', { type: 'numberline', min: 7000, max: 8000, step: 50, labelEvery: 2, target: 7350 },
          '7,350 is between 7,300 and 7,400, a little less than halfway to 8,000.', { hint: 'Each big tick is 100 more. Find 7,300 first.' }),
        choice('So, to the nearest **thousand**, 7,350 rounds to…', ['7,000', '7,400', '8,000'], 0,
          'Look at the hundreds digit: **3**. That’s 4 or less, so round down to **7,000**.'),
        input('Round **26,453** to the nearest **hundred**.', 26500, 'Hundreds digit: 4. Next digit: **5** → round up. **26,500**.', { hint: 'The digit after the hundreds place is a 5. What does 5 do?' }),
        input('Round **23,518** to the nearest **ten thousand**.', 20000, 'Ten thousands digit: 2. Next digit: **3** → round down. **20,000**.'),
      ],
      practice: [rounding([100, 1000, 10000], 4, 5)],
    },
    {
      id: 'millions',
      title: 'Millions: 6- and 7-digit numbers',
      short: 'Reading really big numbers',
      blurb: 'Commas split big numbers into groups of three, so they are easy to read.',
      steps: [
        learn('Groups of three', 'Big numbers are split by **commas** into groups of three digits.\n\n**3,482,156** → 3 **million**, 482 **thousand**, 156',
          { visual: { kind: 'placevalue', n: 3482156, groups: true } }),
        example('Read it out loud', 'Read each group, then say its name at the comma.', [
          '**3** → “three million”',
          '**482** → “four hundred eighty-two thousand”',
          '**156** → “one hundred fifty-six”',
          'All together: **three million, four hundred eighty-two thousand, one hundred fifty-six**.',
        ]),
        choice('What is the value of the **8** in **3,482,156**?', ['800', '8,000', '80,000', '800,000'], 2,
          'The 8 is in the **ten thousands** place: 8 × 10,000 = 80,000.', { visual: { kind: 'placevalue', n: 3482156, groups: true } }),
        input('Write this number with digits:\n\n**two million, fifty thousand, seven**', 2050007,
          '2 million → 2,___,___. Fifty thousand → 2,050,___. Seven → **2,050,007**.', { hint: 'Each comma group needs three digits. Fill gaps with 0s.' }),
        choice('Which number has a **6** in the **hundred thousands** place?', ['162,840', '1,206,000', '628,410', '4,016,325'], 2,
          'In 628,410 the 6 is the sixth digit from the right: the hundred thousands place.'),
        input('Write as one number:\n\n**400,000 + 30,000 + 2,000 + 900 + 5**', 432905, 'There are no tens, so put a 0 there: **432,905**.'),
      ],
      practice: [digitValue(6, 7), expanded(6, 7), (r) => {
        const v = r.int(1, 9) * 1e6 + r.pick([0, r.int(1, 999)]) * 1000 + r.int(1, 999);
        return input(`Write this number with digits:\n\n**${words(v)}**`, v, `It is written **${n(v)}**.`, { hint: 'Write each group of three digits, separated by commas.' });
      }],
    },
    {
      id: 'compare',
      title: 'Greater than, less than, equal to',
      short: 'Using > < =',
      blurb: 'Use **>**, **<** and **=** to compare numbers. The open side faces the bigger number.',
      steps: [
        learn('Three symbols', '**>** means “is greater than”\n**<** means “is less than”\n**=** means “is equal to”',
          { visual: { kind: 'bigtext', text: '9 > 4     4 < 9     6 = 6' }, tip: 'The **open** side of the symbol always faces the **bigger** number.' }),
        example('Compare 45,872 and 45,927', null, [
          'Same number of digits? Yes, five each.',
          'Compare from the left: ten thousands 4 = 4. Thousands 5 = 5.',
          'Hundreds: **8** and **9**. They’re different, and 9 is bigger!',
          'So **45,872 < 45,927**.',
        ]),
        pickFrom('**38,210** [?] **38,201**', ['<', '>', '='], '>', 'The first difference is in the tens place: 1 ten vs 0 tens. So 38,210 > 38,201.'),
        pickFrom('**9,999** [?] **10,000**', ['<', '>', '='], '<', '10,000 has **more digits**, so it is bigger. 9,999 < 10,000. (With whole numbers, more digits always means a bigger number.)'),
        pickFrom('**400 + 50** [?] **450**', ['<', '>', '='], '=', '400 + 50 = 450, so both sides are equal.'),
        order('Put these in order from **least** to **greatest**.', ['5,999', '25,831', '52,318', '53,128'],
          '5,999 has the fewest digits. Then compare 25,…, 52,… and 53,… by their first digits.'),
      ],
      practice: [compareGen, orderGen],
    },
    {
      id: 'round-big',
      title: 'Rounding to 100,000 and 1,000,000',
      short: 'Round giant numbers',
      blurb: 'The same rounding rule works for giant numbers too.',
      steps: [
        learn('Same rule, bigger numbers', 'Newspapers round big numbers all the time: “About **4 million** people live here.”\n\nThe rule doesn’t change: look one place to the right.'),
        example('Round 3,648,200 to the nearest million', null, [
          'The millions digit is **3**.',
          'Look right: the hundred thousands digit is **6**.',
          '6 is 5 or more, so round **up**: 3 → 4.',
          'Everything after becomes 0: **4,000,000**.',
        ]),
        widget('Place **2,700,000** on the number line.', { type: 'numberline', min: 2000000, max: 3000000, step: 100000, labelEvery: 5, target: 2700000, small: true },
          '2,700,000 is 7 ticks past 2,000,000 because each tick is 100,000.', { hint: 'Each small tick is 100,000.' }),
        choice('To the nearest million, 2,700,000 rounds to…', ['2,000,000', '3,000,000', '2,700,000'], 1, 'It is closer to 3,000,000. (Hundred thousands digit 7 → round up.)'),
        input('Round **451,903** to the nearest **hundred thousand**.', 500000, 'Hundred thousands digit: 4. Next digit: **5** → round up → **500,000**.'),
        input('Round **7,219,500** to the nearest **million**.', 7000000, 'Millions digit: 7. Next digit: **2** → round down → **7,000,000**.'),
        choice('A city has **1,486,322** people. About how many is that, to the nearest **hundred thousand**?', ['1,400,000', '1,500,000', '1,000,000', '2,000,000'], 1,
          'Hundred thousands digit: 4. Next digit: **8** → round up → 1,500,000.'),
      ],
      practice: [rounding([100000, 1000000], 6, 7)],
    },
    {
      id: 'factors',
      title: 'Factors',
      short: 'Numbers that multiply to make a number',
      blurb: 'Factors are numbers you multiply together to make another number.',
      steps: [
        learn('What is a factor?', '**3 × 4 = 12**, so 3 and 4 are **factors** of 12.\n\nYou can see it as 3 rows of 4 dots.', { visual: { kind: 'array', rows: 3, cols: 4 } }),
        learn('Try it: make rows', 'Change the number of rows for **12 dots**. If every row is full with **none left over**, the number of rows is a factor of 12.',
          { visual: { kind: 'arrayexplore', n: 12, rows: 5 } }),
        multi('Select **all** the factors of **12**.', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], [0, 1, 2, 3, 5, 11],
          '12 = 1 × 12 = 2 × 6 = 3 × 4. So the factors are **1, 2, 3, 4, 6, 12**.', { hint: 'Use the dot rows from the last card. Which row numbers had nothing left over?' }),
        example('Find factors in pairs', 'A smart way to find all the factors of **18**: look for pairs.', [
          '1 × 18 = 18 → **1** and **18**',
          '2 × 9 = 18 → **2** and **9**',
          '3 × 6 = 18 → **3** and **6**',
          '4 and 5 don’t work. The next one is 6, which we already have, so we can stop!',
          'The factors of 18 are **1, 2, 3, 6, 9, 18**.',
        ]),
        choice('Which number is **NOT** a factor of **20**?', ['1', '4', '6', '10'], 2, '20 ÷ 6 = 3 remainder 2. So 6 is not a factor. (Factors of 20: 1, 2, 4, 5, 10, 20.)'),
        input('How many factors does **16** have?', 5, 'Pairs: 1 × 16, 2 × 8, 4 × 4. That’s **1, 2, 4, 8, 16**, so 5 factors. (4 only counts once!)', { hint: 'Find factor pairs. Careful: 4 × 4 uses 4 twice, but it only counts once.' }),
      ],
      practice: [factorsGen, factorsMulti],
    },
    {
      id: 'gcf',
      title: 'Greatest common factor (GCF)',
      short: 'The biggest shared factor',
      blurb: 'The GCF is the biggest number that is a factor of both numbers.',
      steps: [
        learn('Common factors', '“Common” means **shared**. Look at the factors of 12 and 18:',
          { visual: { kind: 'table', rows: [['12', '__1__, __2__, __3__, 4, __6__, 12'], ['18', '__1__, __2__, __3__, __6__, 9, 18']], twoWay: true },
            tip: 'The common factors are 1, 2, 3 and 6. The **greatest** common factor is **6**.' }),
        example('GCF of 16 and 24', null, [
          'Factors of 16: 1, 2, 4, 8, 16',
          'Factors of 24: 1, 2, 3, 4, 6, 8, 12, 24',
          'Shared: 1, 2, 4, 8',
          'The greatest one is **8**.',
        ]),
        input('What is the GCF of **10** and **15**?', 5, '10: 1, 2, **5**, 10. 15: 1, 3, **5**, 15. The GCF is **5**.'),
        choice('What is the GCF of **9** and **27**?', ['1', '3', '9', '27'], 2, '9 goes into 27 exactly (27 = 9 × 3). When the smaller number is a factor of the bigger one, the smaller number **is** the GCF.'),
        learn('Why is the GCF useful?', 'It helps you **share things equally**.\n\n12 apples and 18 oranges go into identical bags with nothing left over. The most bags you can make is the GCF: **6 bags**, each with 2 apples and 3 oranges.', { visual: { kind: 'icons', text: '🍎🍎🍊🍊🍊' , small: true, caption: 'One of the 6 bags' } }),
        input('**20 pencils** and **30 erasers** go into identical kits, with nothing left over. What is the greatest number of kits?', 10, 'GCF of 20 and 30 is **10**. Each kit gets 2 pencils and 3 erasers.'),
      ],
      practice: [gcfGen, gcfWord],
    },
    {
      id: 'multiples',
      title: 'Multiples',
      short: 'Skip counting',
      blurb: 'Multiples are what you get when you skip count.',
      steps: [
        learn('Skip counting', 'The **multiples of 4** are what you say when you count by 4s:\n\n**4, 8, 12, 16, 20, 24, …**', {
          visual: { kind: 'numberline', min: 0, max: 24, step: 1, labelEvery: 4, hops: [0, 4, 8, 12, 16, 20].map((v) => ({ from: v, to: v + 4, label: '+4' })) },
        }),
        choice('Which number is a **multiple of 6**?', ['26', '34', '42', '50'], 2, '6 × 7 = 42. The others are not in the 6 times table.'),
        multi('Select **all** the multiples of **5**.', [15, 22, 30, 45, 52, 60], [0, 2, 3, 5], 'Multiples of 5 end in **0** or **5**: 15, 30, 45, 60.'),
        input('Count by 8s: 8, 16, 24, … What is the **7th** number?', 56, '8 × 7 = **56**.', { hint: 'The 7th multiple of 8 is 8 × 7.' }),
        learn('Factors vs. multiples', '**Factors** fit **into** a number: 1, 2, 3, 4, 6, 12 are factors of 12.\n\n**Multiples** grow **out of** a number: 12, 24, 36, 48… are multiples of 12.',
          { tip: 'A number’s factors are never bigger than it. Its multiples are never smaller than it.' }),
        choice('Is **9** a factor or a multiple of **36**?', ['A factor', 'A multiple'], 0, '9 fits into 36 exactly (36 = 9 × 4), so 9 is a **factor** of 36.'),
        choice('Is **36** a factor or a multiple of **9**?', ['A factor', 'A multiple'], 1, 'You reach 36 when you count by 9s, so 36 is a **multiple** of 9.'),
      ],
      practice: [multipleGen, skipGen],
    },
    {
      id: 'lcm',
      title: 'Least common multiple (LCM)',
      short: 'The first shared multiple',
      blurb: 'The LCM is the smallest number that is a multiple of both numbers.',
      steps: [
        learn('Where do the hops meet?', 'Count by **4s** (top) and by **6s** (bottom arcs). Where do they land on the same number first?', {
          visual: { kind: 'numberline', min: 0, max: 24, step: 1, labelEvery: 2,
            hops: [...[0, 4, 8, 12, 16, 20].map((v) => ({ from: v, to: v + 4, color: '#4C6EF5' })), ...[0, 6, 12, 18].map((v) => ({ from: v, to: v + 6, color: '#E8590C' }))] },
        }),
        example('LCM of 4 and 6', null, [
          'Multiples of 4: 4, 8, **12**, 16, 20, **24**…',
          'Multiples of 6: 6, **12**, 18, **24**…',
          'Common multiples: 12, 24, …',
          'The **least** (smallest) is **12**.',
        ]),
        input('What is the LCM of **3** and **5**?', 15, '3, 6, 9, 12, **15** and 5, 10, **15**. The LCM is **15**.'),
        input('What is the LCM of **6** and **8**?', 24, 'Count by 8s: 8, 16, **24**. Is 24 a multiple of 6? Yes! LCM = **24**. Shortcut: count by the bigger number and check each one.', { hint: 'Count by 8s and stop at the first number 6 also goes into.' }),
        choice('Hot dogs come in packs of **8**. Buns come in packs of **6**. What is the smallest number of hot dogs AND buns you can buy so they match?', ['14', '24', '48', '12'], 1,
          'You need a number that is a multiple of both 8 and 6. The least common multiple is **24** (3 packs of hot dogs, 4 packs of buns).'),
      ],
      practice: [lcmGen],
    },
    {
      id: 'integers',
      title: 'Integers: numbers below zero',
      short: 'Negative numbers',
      blurb: 'Integers include numbers below zero, like −5. You see them in temperatures and elevators.',
      steps: [
        learn('Below zero', '**Integers** are whole numbers and their **opposites**: … −3, −2, −1, 0, 1, 2, 3 …\n\nNegative numbers are **less than zero**. You see them in cold temperatures, basement floors, and money you owe.',
          { visual: { kind: 'numberline', min: -6, max: 6, points: [{ v: -4, label: '−4°', color: '#1C7ED6' }, { v: 3, label: '3°', color: '#E8590C' }] } }),
        learn('Not integers', 'Fractions and decimals like {1/2} or 2.5 are **not** integers. Integers have no parts.', { tip: 'The further **right** on the number line, the **greater** the number.' }),
        widget('Place **−4** on the number line.', { type: 'numberline', min: -6, max: 6, target: -4 }, '−4 is 4 steps to the **left** of 0.'),
        widget('Start at **−3**. Go **forward 5** (to the right). Place a point where you land.', { type: 'numberline', min: -6, max: 6, target: 2, given: [{ v: -3, label: 'start', color: '#868E96' }] },
          '−3 → −2 → −1 → 0 → 1 → **2**.', { hint: 'Count 5 hops to the right from −3.' }),
        choice('Which is **greater**, −7 or −2?', ['−7', '−2'], 1, '−2 is further to the right on the number line, so **−2 is greater**. (−2 °F is warmer than −7 °F!)'),
        choice('What is the **opposite** of −8?', ['8', '−8', '0', '1/8'], 0, 'Opposites are the same distance from 0 on different sides. The opposite of −8 is **8**.'),
        order('Put these in order from **least** to **greatest**.', ['−5', '−1', '0', '3', '6'], 'Read the number line from left to right: −5, −1, 0, 3, 6.'),
        multi('Select **all** the integers.', ['−4', '2.5', '0', '17', '{1/2}', '−30'], [0, 2, 3, 5], 'Integers have no fractions or decimals: −4, 0, 17 and −30.'),
      ],
      practice: [intHopGen, intCompare, (r) => {
        const v = r.int(1, 30) * (r.chance(0.5) ? 1 : -1);
        return mcq(r, `What is the opposite of **${n(v)}**?`, -v, [v, 0, -v + 1, -v - 1], `The opposite is the same distance from 0 on the other side: **${n(-v)}**.`);
      }],
    },
    {
      id: 'primes',
      title: 'Prime and composite numbers',
      short: 'Numbers with exactly two factors',
      blurb: 'A prime number has exactly two factors: 1 and itself.',
      steps: [
        learn('Prime numbers', 'A **prime** number has exactly **two** factors: 1 and itself.\n\nTry to arrange **7 dots** into equal rows. Only 1 row of 7 (or 7 rows of 1) works!',
          { visual: { kind: 'arrayexplore', n: 7, rows: 2 } }),
        learn('Composite numbers', 'A **composite** number has **more than two** factors.\n\n**8** is composite: 1 × 8 and also 2 × 4.', { visual: { kind: 'array', rows: 2, cols: 4 } }),
        learn('What about 1?', '**1** has only one factor (itself). So 1 is **neither** prime nor composite. It’s special!',
          { tip: 'The first primes are 2, 3, 5, 7, 11, 13, 17, 19, 23, 29…' }),
        widget('Sort the numbers into **prime** and **composite**.', {
          type: 'bins', bins: ['Prime', 'Composite'],
          items: [2, 9, 11, 15, 17, 21, 23, 27].map((v) => ({ label: v, bin: isPrime(v) ? 0 : 1 })),
        }, 'Prime: 2, 11, 17, 23. Composite: 9 (3 × 3), 15 (3 × 5), 21 (3 × 7), 27 (3 × 9).', { hint: 'For each number, can you find any factor besides 1 and itself?' }),
        choice('Which is the **only even** prime number?', ['2', '4', '0', 'There isn’t one'], 0, 'Every other even number can be divided by 2, so it has more than two factors. **2** is the only even prime.'),
        input('What is the smallest **prime** number greater than **20**?', 23, '21 = 3 × 7, 22 = 2 × 11, but **23** has only factors 1 and 23.'),
      ],
      practice: [primeGen],
    },
  ],
};
