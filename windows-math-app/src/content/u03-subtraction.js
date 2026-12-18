import { learn, example, choice, input, widget, mcq, n } from './helpers.js';
import { roundTo } from '../lib/math.js';

function columnSub(minD, maxD, needRegroup = true) {
  return (r) => {
    const da = r.int(minD, maxD);
    let a, b, tries = 0;
    do {
      a = r.int(10 ** (da - 1) * 2, 10 ** da - 1);
      b = r.int(10 ** (da - 2), a - 10 ** (da - 2));
      tries++;
    } while (needRegroup && !hasBorrow(a, b) && tries < 30);
    return widget(`Subtract. Type the answer in the boxes.\n\n**${n(a)} − ${n(b)}**`, { type: 'column', a, b, op: '−' },
      `${n(a)} − ${n(b)} = **${n(a - b)}**. Check: ${n(a - b)} + ${n(b)} = ${n(a)}.`, { hint: 'Start with the ones. If the top digit is smaller, regroup from the next place.' });
  };
}

function hasBorrow(a, b) {
  const sa = String(a), sb = String(b).padStart(sa.length, '0');
  for (let i = 0; i < sa.length; i++) if (Number(sa[i]) < Number(sb[i])) return true;
  return false;
}

function acrossZeros(r) {
  const top = r.pick([1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000]) + r.pick([0, 0, 1, 2, 3, 4, 5, 6, 20, 30, 40]);
  const b = r.int(Math.floor(top / 10), top - 100);
  return widget(`Subtract across zeros:\n\n**${n(top)} − ${n(b)}**`, { type: 'column', a: top, b, op: '−' },
    `${n(top)} − ${n(b)} = **${n(top - b)}**.`, { hint: 'When you need to regroup but the next place is 0, keep going left until you find a digit to borrow from.' });
}

function estimateDiff(r) {
  const place = r.pick([100, 1000]);
  const a = r.int(place * 5, place * 9) + r.int(1, place - 1);
  const b = r.int(place * 1, place * 4) + r.int(1, place - 1);
  const est = roundTo(a, place) - roundTo(b, place);
  return mcq(r, `Estimate by rounding each number to the nearest **${n(place)}**:\n\n**${n(a)} − ${n(b)}**`, est, [est + place, est - place, roundTo(a, place) + roundTo(b, place), est + 2 * place],
    `${n(a)} ≈ ${n(roundTo(a, place))} and ${n(b)} ≈ ${n(roundTo(b, place))}. The difference is about **${n(est)}**.`, { hint: 'Round each number first, then subtract.' });
}

function subStory(r) {
  const a = r.int(3000, 9999), b = r.int(1000, a - 500);
  const stories = [
    [`A plane is flying at **${n(a)}** feet. It goes down **${n(b)}** feet. How high is it now?`, 'feet'],
    [`A school wants to raise **$${n(a)}**. It has **$${n(b)}** so far. How much more does it need?`, 'dollars'],
    [`A game level has **${n(a)}** coins. You collected **${n(b)}**. How many coins are left?`, 'coins'],
  ];
  const [t, unit] = r.pick(stories);
  return input(t, a - b, `${n(a)} − ${n(b)} = **${n(a - b)}**.`, { suffix: unit, hint: '“How much more” and “how many left” mean subtract.' });
}

export default {
  id: 'subtraction',
  title: 'Subtraction',
  subtitle: 'Regrouping, zeros and estimates',
  description: 'Subtract big numbers by regrouping, even across zeros, and use estimates to check.',
  color: '#E8590C',
  lessons: [
    {
      id: 'regroup',
      title: 'Subtracting with regrouping',
      short: '3- and 4-digit numbers',
      blurb: 'When the top digit is too small, borrow from the next place.',
      steps: [
        learn('Subtract from the right', 'Line up the places and start with the **ones**.\n\nBut what if the top digit is smaller? In **52 − 27**, you can’t take 7 from 2…'),
        learn('Regroup: trade a ten for ten ones', 'Trade **1 ten** for **10 ones**.\n\n52 = 5 tens + 2 ones = **4 tens + 12 ones**.\n\nNow 12 − 7 = 5 and 4 − 2 = 2. So 52 − 27 = **25**.', { visual: { kind: 'icons', text: '🟦🟦🟦🟦🟦 ▪▪  →  🟦🟦🟦🟦 ▪▪▪▪▪▪▪▪▪▪▪▪', small: true, caption: '5 tens, 2 ones → 4 tens, 12 ones' } }),
        example('4,352 − 1,728', null, [
          'Ones: 2 − 8? Too small. Regroup a ten: tens 5 → 4, ones 2 → **12**. 12 − 8 = **4**.',
          'Tens: 4 − 2 = **2**.',
          'Hundreds: 3 − 7? Too small. Regroup a thousand: thousands 4 → 3, hundreds 3 → **13**. 13 − 7 = **6**.',
          'Thousands: 3 − 1 = **2**.',
          { text: 'The answer is **2,624**.', visual: { kind: 'column', a: 4352, b: 1728, op: '−', answer: 2624 } },
        ]),
        widget('Your turn: **826 − 359**', { type: 'column', a: 826, b: 359, op: '−' }, 'Regroup for the ones (16 − 9 = 7) and the tens (11 − 5 = 6), then 7 − 3 = 4 → **467**.', { hint: 'Ones: 6 − 9 is too small. Regroup a ten first.' }),
        widget('Try a 4-digit one: **7,463 − 2,817**', { type: 'column', a: 7463, b: 2817, op: '−' }, '13 − 7 = 6, 5 − 1 = 4, 14 − 8 = 6, 6 − 2 = 4 → **4,646**.'),
        input('Check your work with addition! If 4,352 − 1,728 = 2,624, then 2,624 + 1,728 should equal…', 4352,
          'Adding the answer back always gives the starting number: **4,352**. That’s how you check subtraction.'),
      ],
      practice: [columnSub(3, 4), subStory],
    },
    {
      id: 'zeros',
      title: 'Regrouping across zeros',
      short: 'Borrowing from far away',
      blurb: 'When you need to borrow but the next digit is 0, keep going left.',
      steps: [
        learn('Nothing to borrow?', 'Look at **5,003 − 1,467**. The ones need to borrow, but the tens and hundreds are **0**!\n\nKeep going left until you find a digit you can borrow from: the **5** thousands.'),
        example('5,003 − 1,467', null, [
          'Borrow 1 thousand: 5 → **4**. Now there are 10 hundreds.',
          'Borrow 1 hundred: 10 → **9** hundreds. Now there are 10 tens.',
          'Borrow 1 ten: 10 → **9** tens. Now there are **13** ones.',
          'So 5,003 = 4 thousands, 9 hundreds, 9 tens, 13 ones.',
          { text: '13 − 7 = 6, 9 − 6 = 3, 9 − 4 = 5, 4 − 1 = 3 → **3,536**', visual: { kind: 'column', a: 5003, b: 1467, op: '−', answer: 3536 } },
        ]),
        widget('Your turn: **6,000 − 2,458**', { type: 'column', a: 6000, b: 2458, op: '−' }, '6,000 = 5 thousands, 9 hundreds, 9 tens, 10 ones. Then subtract: **3,542**.', { hint: 'Borrow from the 6. The zeros turn into 9s, and the ones become 10.' }),
        learn('A neat trick', 'Subtracting from a number like 6,000? Take **1** away from **both** numbers first. The difference stays the same!\n\n6,000 − 2,458 = **5,999 − 2,457**\n\nNow no regrouping is needed: 5,999 − 2,457 = **3,542**.', { tip: 'This works because you moved both numbers the same distance on the number line.' }),
        input('Use any method: **3,000 − 1,234**', 1766, '2,999 − 1,233 = **1,766**.'),
        widget('One more: **4,020 − 1,374**', { type: 'column', a: 4020, b: 1374, op: '−' }, '**2,646**. Check: 2,646 + 1,374 = 4,020 ✓'),
      ],
      practice: [acrossZeros],
    },
    {
      id: 'estimate',
      title: 'Rounding to estimate differences',
      short: 'About how much more?',
      blurb: 'Round first, then subtract, to get a quick estimate.',
      steps: [
        example('Estimate 8,912 − 3,105', 'Round to the nearest thousand.', [
          '8,912 ≈ **9,000**',
          '3,105 ≈ **3,000**',
          '9,000 − 3,000 = **6,000**. (Exact: 5,807. Close!)',
        ]),
        choice('Estimate **7,284 − 2,916** by rounding to the nearest thousand.', ['4,000', '5,000', '10,000', '4,368'], 0, '7,000 − 3,000 = **4,000**.'),
        input('Round to the nearest **hundred**, then subtract: **862 − 347**', 600, '900 − 300 = **600**.'),
        choice('A school’s goal is **$8,000**. It has raised **$4,890**. **About** how much more does it need?', ['About $1,000', 'About $3,000', 'About $5,000', 'About $13,000'], 1, '$8,000 − $5,000 = about **$3,000**.'),
        choice('Leo says **9,105 − 4,987 = 5,882**. Is that reasonable?', ['Yes', 'No'], 1, 'Estimate: 9,000 − 5,000 = 4,000. 5,882 is too far off. (Exact: 4,118.)'),
      ],
      practice: [estimateDiff, subStory],
    },
  ],
};
