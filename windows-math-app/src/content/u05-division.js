import { learn, example, choice, input, match, mcq, n } from './helpers.js';
import { simplify } from '../lib/math.js';

function divFact(r) {
  const b = r.int(2, 12), q = r.int(2, 12);
  return input(`**${b * q} ÷ ${b}** = [?]`, q, `Think: ${b} × [?] = ${b * q}. Since ${b} × ${q} = ${b * q}, the answer is **${q}**.`, { hint: `What number times ${b} makes ${b * q}?` });
}

function partsGen(r) {
  const b = r.int(2, 9), q = r.int(2, 9);
  const ask = r.pick(['dividend', 'divisor', 'quotient']);
  const ans = { dividend: b * q, divisor: b, quotient: q }[ask];
  const others = [b * q, b, q].filter((v) => v !== ans);
  const desc = { dividend: 'the number being divided', divisor: 'the number you divide by', quotient: 'the answer' };
  return mcq(r, `In **${b * q} ÷ ${b} = ${q}**, which number is the **${ask}**?`, ans, others, `The ${ask} is ${desc[ask]}: **${ans}**.`, { count: 3 });
}

function sharing(r) {
  const b = r.int(3, 8), q = r.int(11, 24);
  const stories = [
    [`**${b * q}** stickers are shared equally among **${b}** friends. How many stickers does each friend get?`, 'stickers'],
    [`A coach puts **${b * q}** players into **${b}** equal teams. How many players are on each team?`, 'players'],
    [`**${b * q}** pages are read over **${b}** days, the same number each day. How many pages a day?`, 'pages'],
  ];
  const [t, unit] = r.pick(stories);
  return input(t, q, `${b * q} ÷ ${b} = **${q}** ${unit}.`, { suffix: unit, hint: `Split ${b * q} into friendly parts, like ${b * 10} + ${b * q - b * 10}.` });
}

function formsGen(r) {
  const b = r.int(2, 9), q = r.int(2, 9), a = b * q;
  return mcq(r, `Which means the same as **${a} ÷ ${b}**?`, `{${a}/${b}}`, [`{${b}/${a}}`, `${b} ÷ ${a}`, `${a} × ${b}`],
    `A fraction bar means divide: {${a}/${b}} is ${a} ÷ ${b} = ${q}.`, { hint: 'The number being divided goes on top of the fraction bar.' });
}

function remGen(r) {
  const b = r.int(3, 9), q = r.int(3, 12), rem = r.int(1, b - 1);
  const a = b * q + rem;
  return input(`**${a} ÷ ${b}** = ? Write the answer with a remainder.`, [q, rem], `${b} × ${q} = ${b * q}, and ${a} − ${b * q} = ${rem} left over. So **${q} R ${rem}**.`,
    { kind: 'remainder', hint: `How many ${b}s fit into ${a}? What’s left over?` });
}

function longDivGen(r) {
  const b = r.int(2, 9);
  const q = r.int(r.chance(0.5) ? 24 : 112, r.chance(0.5) ? 99 : 999);
  const rem = r.chance(0.3) ? r.int(1, b - 1) : 0;
  const a = b * q + rem;
  if (rem) return input(`Use long division: **${n(a)} ÷ ${b}**`, [q, rem], `${n(a)} ÷ ${b} = **${q} R ${rem}**. Check: ${b} × ${q} + ${rem} = ${n(a)}.`, { kind: 'remainder', hint: 'Divide, Multiply, Subtract, Bring down. Repeat!' });
  return input(`Use long division: **${n(a)} ÷ ${b}**`, q, `${n(a)} ÷ ${b} = **${n(q)}**. Check: ${b} × ${q} = ${n(a)}.`, { visual: { kind: 'longdiv', divisor: b, dividend: n(a) }, hint: 'Divide, Multiply, Subtract, Bring down. Repeat!' });
}

function bigDivisor(r) {
  const three = r.chance(0.3);
  const b = three ? r.int(101, 250) : r.int(12, 48);
  const q = three ? r.int(2, 12) : r.int(4, 35);
  return input(`**${n(b * q)} ÷ ${b}** = [?]`, q, `${b} × ${q} = ${n(b * q)}, so the answer is **${q}**.`, { hint: `Estimate: about how many ${b}s are in ${n(b * q)}? Try a guess, multiply to check, and adjust.` });
}

function remFracGen(r) {
  const asDecimal = r.chance(0.5);
  const b = asDecimal ? r.pick([2, 4, 5, 10]) : r.pick([3, 4, 5, 6, 7, 8]);
  const q = r.int(2, 12), rem = r.int(1, b - 1);
  const a = b * q + rem;
  if (asDecimal) {
    const v = Number((a / b).toFixed(3));
    return input(`Divide and write the answer as a **decimal**: **${a} ÷ ${b}**`, v, `${a} ÷ ${b} = ${q} R ${rem}. The remainder ${rem} ÷ ${b} = ${Number((rem / b).toFixed(3))}. So the answer is **${v}**.`, { hint: `First find ${q} R ${rem}. Then turn {${rem}/${b}} into a decimal.` });
  }
  const [sn, sd] = simplify(rem, b);
  return input(`Divide and write the answer as a **mixed number**: **${a} ÷ ${b}**`, [sn, sd, q], `${a} ÷ ${b} = ${q} R ${rem}. The remainder becomes a fraction: {${rem}/${b}}. So the answer is **{${q} ${sn}/${sd}}**.`,
    { kind: 'fraction', mixed: true, hint: `The remainder goes on top, the divisor on the bottom.` });
}

function meanGen(r) {
  const count = r.int(3, 6);
  const m = r.int(4, 20);
  const vals = Array.from({ length: count }, () => m);
  for (let i = 0; i < count - 1; i++) { const d = r.int(-3, 3); vals[i] += d; vals[count - 1] -= d; }
  if (vals.some((v) => v < 0)) return meanGen(r);
  const sum = vals.reduce((a, b) => a + b, 0);
  return input(`Find the **mean** of: **${vals.join(', ')}**`, m, `Add them: ${vals.join(' + ')} = ${sum}. Divide by how many (${count}): ${sum} ÷ ${count} = **${m}**.`, { hint: 'Add all the numbers, then divide by how many numbers there are.' });
}

function divTens(r) {
  const p = r.pick([10, 100, 1000]);
  const q = r.pick([3, 7, 12, 25, 36, 45, 120, 304]);
  return input(`**${n(q * p)} ÷ ${n(p)}** = [?]`, q, `Dividing by ${n(p)} moves every digit ${String(p).length - 1} place${p > 10 ? 's' : ''} to the right: **${n(q)}**.`, { hint: `Cross off ${String(p).length - 1} zero${p > 10 ? 's' : ''} from the end.` });
}

export default {
  id: 'division',
  title: 'Division',
  subtitle: 'Sharing, long division, remainders and the mean',
  description: 'Share things equally, master long division, deal with leftovers, and find averages.',
  color: '#1098AD',
  lessons: [
    {
      id: 'words',
      title: 'Dividend, divisor and quotient',
      short: 'Division words',
      blurb: 'Division splits a number into equal groups. Learn the names of its parts.',
      steps: [
        learn('Sharing equally', '**20 cookies** shared equally by **4 friends**: each friend gets **5**.\n\nWe write it as **20 ÷ 4 = 5**.', { visual: { kind: 'icons', text: '🍪🍪🍪🍪🍪\n🍪🍪🍪🍪🍪\n🍪🍪🍪🍪🍪\n🍪🍪🍪🍪🍪', small: true } }),
        learn('The parts have names', 'In **20 ÷ 4 = 5**:\n\n**20** is the **dividend** (the amount being divided)\n**4** is the **divisor** (what you divide by)\n**5** is the **quotient** (the answer)'),
        match('In **36 ÷ 9 = 4**, match each word to its number.', [['dividend', '36'], ['divisor', '9'], ['quotient', '4']], 'Dividend 36, divisor 9, quotient 4.'),
        learn('Division undoes multiplication', 'These four facts are a **fact family**:\n\n4 × 5 = 20    5 × 4 = 20\n20 ÷ 4 = 5    20 ÷ 5 = 4', { tip: 'To divide, think of the multiplication fact: 20 ÷ 4 = ? means 4 × ? = 20.' }),
        choice('Which fact helps you solve **63 ÷ 9**?', ['9 + 7 = 16', '9 × 7 = 63', '63 − 9 = 54', '6 × 3 = 18'], 1, 'Since 9 × 7 = 63, we know 63 ÷ 9 = **7**.'),
        input('**56 ÷ 7** = [?]', 8, '7 × 8 = 56, so 56 ÷ 7 = **8**.'),
      ],
      practice: [divFact, partsGen],
    },
    {
      id: 'sharing',
      title: 'Dividing bigger numbers',
      short: 'Split into friendly parts',
      blurb: 'Split big numbers into friendly parts that are easy to divide.',
      steps: [
        learn('Sharing or grouping?', 'Division answers two kinds of questions:\n\n**Sharing:** 24 stickers for 6 friends → how many each? **4**\n**Grouping:** 24 stickers in packs of 6 → how many packs? **4**\n\nSame math: 24 ÷ 6 = 4.'),
        example('72 ÷ 4', 'Split 72 into parts that 4 divides easily.', ['72 = **40** + **32**', '40 ÷ 4 = **10**', '32 ÷ 4 = **8**', '10 + 8 = **18**. So 72 ÷ 4 = 18.']),
        input('**84 ÷ 3** = [?]', 28, '84 = 60 + 24. 60 ÷ 3 = 20 and 24 ÷ 3 = 8. 20 + 8 = **28**.', { hint: 'Try splitting 84 into 60 + 24.' }),
        input('**96 ÷ 6** = [?]', 16, '96 = 60 + 36. 60 ÷ 6 = 10 and 36 ÷ 6 = 6. Answer: **16**.'),
        input('**105** students get into **5** equal groups. How many students are in each group?', 21, '105 = 100 + 5. 100 ÷ 5 = 20 and 5 ÷ 5 = 1. **21** students.', { suffix: 'students' }),
      ],
      practice: [sharing, divFact],
    },
    {
      id: 'ways',
      title: 'Different ways to write division',
      short: '÷, fraction bar, bracket',
      blurb: 'The ÷ sign, a fraction bar, and a long-division bracket all mean the same thing.',
      steps: [
        learn('Three ways, one meaning', 'All of these mean **18 divided by 3**:', { visual: [{ kind: 'bigtext', text: '18 ÷ 3' }, { kind: 'bigtext', text: '{18/3}' }, { kind: 'longdiv', divisor: 3, dividend: 18 }] }),
        learn('Watch the order', 'In the long division bracket, the **divisor** goes **outside**, and the number being divided goes **inside**. The answer goes on top.', { visual: { kind: 'longdiv', divisor: 3, dividend: 18, quotient: 6 } }),
        choice('Which shows **40 ÷ 8**?', [{ visual: { kind: 'longdiv', divisor: 40, dividend: 8 } }, { visual: { kind: 'longdiv', divisor: 8, dividend: 40 } }, { text: '{8/40}' }], 1, 'The divisor 8 goes outside the bracket and 40 goes inside.'),
        input('What is **{45/9}**?', 5, 'The fraction bar means divide: 45 ÷ 9 = **5**.'),
        choice('Which means the same as **{30/6}**?', ['6 ÷ 30', '30 ÷ 6', '30 × 6', '30 − 6'], 1, 'Top ÷ bottom: 30 ÷ 6 = 5.'),
      ],
      practice: [formsGen],
    },
    {
      id: 'remainders',
      title: 'Division with remainders',
      short: 'Leftovers',
      blurb: 'Sometimes things don’t share out evenly. The leftover part is the remainder.',
      steps: [
        learn('Leftovers', 'Put **17** dots into rows of **5**. You get **3** full rows with **2** left over.\n\nWe write **17 ÷ 5 = 3 R 2**. The R stands for **remainder**.', { visual: { kind: 'array', rows: 3, cols: 5, extra: 2 } }),
        example('29 ÷ 4', null, ['How many 4s fit in 29? 4 × 7 = 28. (4 × 8 = 32 is too big.)', '29 − 28 = **1** left over.', 'So 29 ÷ 4 = **7 R 1**.']),
        input('**53 ÷ 6** = ?', [8, 5], '6 × 8 = 48, and 53 − 48 = 5. So **8 R 5**.', { kind: 'remainder', hint: 'Which 6s fact is closest to 53 without going over?' }),
        choice('Can the remainder be **bigger** than the divisor?', ['Yes', 'No'], 1, 'No! If the remainder were bigger than the divisor, another full group would fit. The remainder is always smaller than the divisor.'),
        choice('**30 students** go on a trip. Each van holds **7** students. How many vans are needed?', ['4', '4 R 2', '5', '7'], 2, '30 ÷ 7 = 4 R 2. Four vans carry 28 students, but 2 students still need a ride, so you need **5** vans.'),
      ],
      practice: [remGen],
    },
    {
      id: 'long',
      title: 'Long division',
      short: 'Divide, Multiply, Subtract, Bring down',
      blurb: 'A step-by-step way to divide big numbers: Divide, Multiply, Subtract, Bring down.',
      steps: [
        learn('Four steps on repeat', 'Long division repeats four steps:\n\n**D**ivide · **M**ultiply · **S**ubtract · **B**ring down', { tip: 'Remember: “**D**oes **M**cDonald’s **S**ell **B**urgers?”' }),
        example('744 ÷ 3', null, [
          'Divide: 7 ÷ 3 = **2**. Multiply: 2 × 3 = 6. Subtract: 7 − 6 = 1.',
          'Bring down the 4 → **14**. Divide: 14 ÷ 3 = **4**. Multiply: 12. Subtract: 2.',
          'Bring down the 4 → **24**. Divide: 24 ÷ 3 = **8**. Multiply: 24. Subtract: 0.',
          { text: 'The answer is **248**.', visual: { kind: 'longdiv', divisor: 3, dividend: 744, quotient: 248 } },
        ]),
        input('**852 ÷ 4** = [?]', 213, '8 ÷ 4 = 2, 5 ÷ 4 = 1 R 1, bring down 2 → 12 ÷ 4 = 3. Answer: **213**.', { visual: { kind: 'longdiv', divisor: 4, dividend: 852 }, hint: 'Start with 8 ÷ 4.' }),
        input('**1,476 ÷ 6** = [?]', 246, '1 is too small, so start with 14 ÷ 6 = 2 R 2. Then 27 ÷ 6 = 4 R 3, then 36 ÷ 6 = 6. Answer: **246**.', { visual: { kind: 'longdiv', divisor: 6, dividend: '1,476' }, hint: '6 doesn’t go into 1, so start with 14.' }),
        input('**538 ÷ 5** = ?', [107, 3], '5 ÷ 5 = 1, 3 ÷ 5 = 0 (bring down 8), 38 ÷ 5 = 7 R 3. Answer: **107 R 3**.', { kind: 'remainder', hint: 'When the divisor doesn’t fit, write 0 in the answer and bring down the next digit.' }),
        learn('Always check', 'Multiply the answer by the divisor (and add any remainder). You should get the starting number.\n\n248 × 3 = 744 ✓\n107 × 5 + 3 = 538 ✓'),
      ],
      practice: [longDivGen],
    },
    {
      id: 'two-digit',
      title: 'Dividing by 2- and 3-digit numbers',
      short: 'Estimate, multiply, adjust',
      blurb: 'With bigger divisors, estimate first, then check and adjust.',
      steps: [
        learn('Guess, check, adjust', 'For **168 ÷ 24**, ask: how many 24s are in 168?\n\nTry 5: 24 × 5 = 120 (too small).\nTry 7: 24 × 7 = **168**. Just right!\n\nSo 168 ÷ 24 = **7**.'),
        example('912 ÷ 38', 'Use long division with an estimate at each step.', [
          '38 doesn’t go into 9, so look at **91**. About 90 ÷ 40 ≈ 2. 38 × 2 = 76. 91 − 76 = 15.',
          'Bring down the 2 → **152**. About 160 ÷ 40 = 4. 38 × 4 = 152. 152 − 152 = 0.',
          'The answer is **24**.',
        ]),
        input('**336 ÷ 16** = [?]', 21, '16 × 20 = 320, and 336 − 320 = 16, which is one more 16. So **21**.', { hint: 'Start with 16 × 20 = 320.' }),
        input('**975 ÷ 25** = [?]', 39, 'There are 4 quarters in 100, so 25 × 40 = 1,000. That’s one 25 too many: **39**.', { hint: '25 × 4 = 100. How many 25s are in 1,000?' }),
        input('**1,476 ÷ 123** = [?]', 12, '123 × 10 = 1,230. 1,476 − 1,230 = 246 = 123 × 2. So **12**.', { hint: 'Try 123 × 10 first.' }),
      ],
      practice: [bigDivisor],
    },
    {
      id: 'rem-frac',
      title: 'Remainders as fractions and decimals',
      short: 'Share the leftovers too',
      blurb: 'Leftovers can be split into parts too. Write them as fractions or decimals.',
      steps: [
        learn('Share the leftover', '**7 pizzas** shared by **2** people: each gets 3 whole pizzas, and **1** pizza is left.\n\nCut that last pizza in half! Each person gets **3{1/2}** pizzas (or **3.5**).', { visual: { kind: 'pie', items: [{ n: 1, d: 1 }, { n: 1, d: 1 }, { n: 1, d: 1 }, { n: 1, d: 2 }], size: 80 } }),
        example('17 ÷ 4', null, ['17 ÷ 4 = 4 R **1**', 'The remainder becomes a fraction: remainder over divisor = {1/4}', 'So 17 ÷ 4 = **{4 1/4}**', 'As a decimal, {1/4} = 0.25, so it’s **4.25**.']),
        input('Write **11 ÷ 3** as a mixed number.', [2, 3, 3], '11 ÷ 3 = 3 R 2 → **{3 2/3}**.', { kind: 'fraction', mixed: true, hint: 'Find the remainder. It goes on top of the fraction; the divisor goes on the bottom.' }),
        input('Write **9 ÷ 2** as a decimal.', 4.5, '9 ÷ 2 = 4 R 1 = {4 1/2} = **4.5**.'),
        input('Write **13 ÷ 4** as a decimal.', 3.25, '13 ÷ 4 = 3 R 1 = {3 1/4} = **3.25**.', { hint: '{1/4} is the same as 0.25.' }),
        choice('**5 friends** share **12 cookies** equally (they can break cookies). How many does each friend get?', ['2 R 2', '{2 2/5}', '2', '{2 1/2}'], 1, '12 ÷ 5 = 2 R 2. The 2 leftover cookies are split 5 ways: {2/5} each. So **{2 2/5}** cookies.'),
      ],
      practice: [remFracGen],
    },
    {
      id: 'mean',
      title: 'Mean (average)',
      short: 'Even it out',
      blurb: 'The mean evens out a set of numbers so they are all the same.',
      steps: [
        learn('Even it out', 'Three towers have **3**, **5** and **7** blocks. Move blocks around until they’re all the same height: each tower has **5**.\n\n5 is the **mean** (or average).', { visual: { kind: 'icons', text: '🟦🟦🟦      🟦🟦🟦🟦🟦      🟦🟦🟦🟦🟦🟦🟦', small: true } }),
        learn('The rule', 'To find the mean:\n\n1. **Add** all the numbers.\n2. **Divide** by how many numbers there are.\n\n(3 + 5 + 7) ÷ 3 = 15 ÷ 3 = **5** ✓'),
        example('Test scores: 80, 90, 85, 75', null, ['Add: 80 + 90 + 85 + 75 = **330**', 'There are **4** scores.', '330 ÷ 4 = **82.5**', 'The mean doesn’t have to be one of the numbers!']),
        input('Find the mean of **4, 8, 6, 10, 7**.', 7, '4 + 8 + 6 + 10 + 7 = 35. 35 ÷ 5 = **7**.'),
        input('Four flights lasted **2, 3, 5** and **6** hours. What was the mean flight time?', 4, '2 + 3 + 5 + 6 = 16. 16 ÷ 4 = **4** hours.', { suffix: 'hours' }),
        choice('The mean of 6, 7 and 8 is 7. If you add the number **31**, what happens to the mean?', ['It goes up', 'It goes down', 'It stays at 7'], 0, 'A big number pulls the mean up. (6 + 7 + 8 + 31 = 52, and 52 ÷ 4 = 13.)'),
      ],
      practice: [meanGen],
    },
    {
      id: 'tens',
      title: 'Dividing by 10, 100 and 1,000',
      short: 'Shift the digits right',
      blurb: 'Dividing by 10 moves every digit one place to the right.',
      steps: [
        learn('Digits shift right', 'Dividing by 10 makes every digit worth **10 times less**, so each digit moves **one place right**.', {
          reveal: ['4,500 ÷ 10 = **450**', '4,500 ÷ 100 = **45**', 'For numbers ending in zeros, just cross off one zero for each zero in 10, 100 or 1,000.'],
        }),
        input('**36,000 ÷ 1,000** = [?]', 36, 'Cross off three zeros: **36**.'),
        input('**7,200 ÷ 100** = [?]', 72, 'Cross off two zeros: **72**.'),
        input('**450 ÷ 10** = [?]', 45, '**45**.'),
        choice('**9,000 ÷ 30** = ?', ['30', '300', '3,000', '270'], 1, 'Cross off one zero from each: 900 ÷ 3 = **300**.', { hint: 'Divide both numbers by 10 first.' }),
      ],
      practice: [divTens],
    },
  ],
};

