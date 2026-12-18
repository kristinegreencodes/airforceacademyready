import { learn, example, choice, input, widget, mcq, n } from './helpers.js';
import { roundTo } from '../lib/math.js';

function columnAdd(minD, maxD) {
  return (r) => {
    const da = r.int(minD, maxD), db = r.int(minD, maxD);
    const a = r.int(10 ** (da - 1), 10 ** da - 1);
    const b = r.int(10 ** (db - 1), 10 ** db - 1);
    return widget(`Add. Type the answer in the boxes.\n\n**${n(a)} + ${n(b)}**`, { type: 'column', a, b, op: '+' },
      `${n(a)} + ${n(b)} = **${n(a + b)}**.`, { hint: 'Start with the ones. If a column adds to 10 or more, write the ones digit and carry the 1.' });
  };
}

const PLACES_STORIES = [
  ['A stadium sold **{a}** tickets on Saturday and **{b}** on Sunday. How many tickets were sold in all?', 'tickets'],
  ['A pilot flew **{a}** miles in March and **{b}** miles in April. How many miles is that altogether?', 'miles'],
  ['A library has **{a}** fiction books and **{b}** nonfiction books. How many books is that in total?', 'books'],
  ['A game had **{a}** players on Friday and **{b}** players on Saturday. How many players in all?', 'players'],
];

function addStory(r) {
  const a = r.int(10000, 49999), b = r.int(10000, 49999);
  const [t, unit] = r.pick(PLACES_STORIES);
  return input(t.replace('{a}', n(a)).replace('{b}', n(b)), a + b, `${n(a)} + ${n(b)} = **${n(a + b)}** ${unit}.`, { hint: 'In all / altogether / in total means add.', suffix: unit });
}

function estimateSum(r) {
  const place = r.pick([100, 1000]);
  const a = r.int(place * 2, place * 9) + r.int(1, place - 1);
  const b = r.int(place * 1, place * 8) + r.int(1, place - 1);
  const est = roundTo(a, place) + roundTo(b, place);
  return mcq(r, `Estimate by rounding each number to the nearest **${n(place)}**:\n\n**${n(a)} + ${n(b)}**`, est, [est + place, est - place, a + b + place * 3, est + 2 * place],
    `${n(a)} ≈ ${n(roundTo(a, place))} and ${n(b)} ≈ ${n(roundTo(b, place))}. So the sum is about **${n(est)}**.`, { hint: 'Round each number first, then add the rounded numbers.' });
}

function reasonable(r) {
  const a = r.int(2000, 6000), b = r.int(1000, 4000);
  const right = r.chance(0.5);
  const claim = right ? a + b : a + b + r.pick([1000, 2000, -1000, 10000]);
  return mcq(r, `Jordan says **${n(a)} + ${n(b)} = ${n(claim)}**. Use estimation: is that answer reasonable?`, right ? 'Yes, it’s close to the estimate' : 'No, it’s too far from the estimate',
    [right ? 'No, it’s too far from the estimate' : 'Yes, it’s close to the estimate'],
    `Estimate: about ${n(roundTo(a, 1000))} + ${n(roundTo(b, 1000))} = ${n(roundTo(a, 1000) + roundTo(b, 1000))}. The real answer is ${n(a + b)}.`, { fixed: true, count: 2 });
}

export default {
  id: 'addition',
  title: 'Addition',
  subtitle: 'Adding big numbers and estimating',
  description: 'Add 4- and 5-digit numbers by lining up places and regrouping, then check your work with quick estimates.',
  color: '#2F9E44',
  lessons: [
    {
      id: 'regroup',
      title: 'Adding with regrouping',
      short: '4- and 5-digit numbers',
      blurb: 'Line up the places, add from the right, and carry when a column makes 10 or more.',
      steps: [
        learn('Line up the places', 'To add big numbers, stack them so the **ones** are under the ones, **tens** under the tens, and so on. Then add one column at a time, starting on the **right**.',
          { visual: { kind: 'column', a: 2486, b: 1357, op: '+' } }),
        learn('What is regrouping?', 'A column can only hold one digit. When a column adds up to **10 or more**, trade 10 of them for **1** of the next place.\n\n13 ones = 1 ten and 3 ones. Write the **3**, carry the **1**.'),
        example('2,486 + 1,357', null, [
          'Ones: 6 + 7 = **13**. Write 3, carry 1 to the tens.',
          'Tens: 8 + 5 + 1 = **14**. Write 4, carry 1 to the hundreds.',
          'Hundreds: 4 + 3 + 1 = **8**. Write 8.',
          { text: 'Thousands: 2 + 1 = **3**. The answer is **3,843**.', visual: { kind: 'column', a: 2486, b: 1357, op: '+', answer: 3843, carries: '..11.' } },
        ]),
        widget('Your turn! Add **3,275 + 2,148**.', { type: 'column', a: 3275, b: 2148, op: '+' }, '5 + 8 = 13 (carry 1), 7 + 4 + 1 = 12 (carry 1), 2 + 1 + 1 = 4, 3 + 2 = 5 → **5,423**.',
          { hint: 'Ones: 5 + 8 = 13. Write 3 and carry 1.' }),
        widget('Now a 5-digit one: **46,385 + 27,946**.', { type: 'column', a: 46385, b: 27946, op: '+' }, 'Every column carries except the last one: **74,331**.',
          { hint: 'Go one column at a time from the right, and don’t forget the carried 1s.' }),
        input('A stadium sold **18,467** tickets on Saturday and **15,859** on Sunday. How many tickets did it sell in all?', 34326,
          '18,467 + 15,859 = **34,326** tickets.', { suffix: 'tickets', hint: '“In all” means add.' }),
      ],
      practice: [columnAdd(4, 5), addStory],
    },
    {
      id: 'estimate',
      title: 'Rounding to estimate sums',
      short: 'Is my answer close?',
      blurb: 'Round first, then add. A quick estimate tells you if your answer makes sense.',
      steps: [
        learn('About how much?', 'Sometimes you only need to know **about** how much. That’s an **estimate**.\n\nEstimates are also a great way to **check** an exact answer.', { visual: { kind: 'bigtext', text: '≈ means “about”' } }),
        example('Estimate 3,782 + 4,195', 'Round each number to the nearest thousand.', [
          '3,782 rounds to **4,000**.',
          '4,195 rounds to **4,000**.',
          '4,000 + 4,000 = **8,000**.',
          'The exact answer is 7,977. That’s very close to 8,000!',
        ]),
        choice('Estimate **6,812 + 2,409** by rounding to the nearest thousand.', ['8,000', '9,000', '10,000', '9,221'], 1, '6,812 ≈ 7,000 and 2,409 ≈ 2,000. 7,000 + 2,000 = **9,000**.'),
        input('Round each number to the nearest **hundred**, then add:\n\n**438 + 271**', 700, '438 ≈ 400 and 271 ≈ 300. 400 + 300 = **700**.'),
        choice('Maya added **4,906 + 3,021** and got **12,927**. Is her answer reasonable?', ['Yes, it looks right', 'No, it should be about 8,000'], 1,
          '4,906 ≈ 5,000 and 3,021 ≈ 3,000, so the answer should be about **8,000**. She probably made a mistake. (The real answer is 7,927.)'),
        choice('A school needs **$5,000** for a trip. It raised **$2,850** and **$2,410**. About how much is that? Is it enough?', ['About $5,000. Yes, probably enough', 'About $4,000. Not enough', 'About $6,000. Way too much'], 0,
          '$2,850 ≈ $3,000 and $2,410 ≈ $2,000, so about $5,000. (Exactly: $5,260, so yes!)'),
      ],
      practice: [estimateSum, reasonable],
    },
  ],
};
