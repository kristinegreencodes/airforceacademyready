import { learn, example, choice, input, widget, mcq, pickFrom, order } from './helpers.js';
import { gcd, lcm, simplify } from '../lib/math.js';

const fr = (a, b) => `{${a}/${b}}`;

function missingEquiv(r) {
  const d = r.pick([2, 3, 4, 5, 6, 8, 10]);
  const nn = r.int(1, d - 1);
  const k = r.int(2, 5);
  const top = r.chance(0.5);
  if (top) return input(`Fill in the missing number:\n\n${fr(nn, d)} = ${fr('?', d * k)}`, nn * k, `The bottom was multiplied by ${k} (${d} × ${k} = ${d * k}), so multiply the top by ${k} too: ${nn} × ${k} = **${nn * k}**.`, { hint: `What did you multiply ${d} by to get ${d * k}?` });
  return input(`Fill in the missing number:\n\n${fr(nn, d)} = ${fr(nn * k, '?')}`, d * k, `The top was multiplied by ${k}, so multiply the bottom by ${k} too: **${d * k}**.`, { hint: `What did you multiply ${nn} by to get ${nn * k}?` });
}

function simplifyGen(r) {
  let a, b;
  do { b = r.pick([4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 24]); a = r.int(1, b - 1); } while (gcd(a, b) === 1);
  const [sa, sb] = simplify(a, b);
  return input(`Write ${fr(a, b)} in **simplest form**.`, [sa, sb], `Divide the top and bottom by ${gcd(a, b)}: ${fr(a, b)} = **${fr(sa, sb)}**.`, { kind: 'fraction', simplest: true, hint: 'Find the biggest number that divides both the top and the bottom.' });
}

function compareGen(r) {
  const kind = r.int(0, 2);
  let a, b, c, d;
  if (kind === 0) { b = d = r.pick([5, 6, 7, 8, 9, 10, 12]); a = r.int(1, b - 1); c = r.int(1, b - 1); }
  else if (kind === 1) { a = c = r.int(1, 4); b = r.int(a + 1, 12); d = r.int(a + 1, 12); }
  else { b = r.pick([2, 3, 4, 5, 6]); d = r.pick([3, 4, 6, 8, 10, 12].filter((x) => x !== b)); a = r.int(1, b - 1); c = r.int(1, d - 1); }
  const v = a * d - c * b;
  const sym = v > 0 ? '>' : v < 0 ? '<' : '=';
  const why = kind === 0 ? 'Same denominator, so compare the tops.' : kind === 1 && a === c ? 'Same top number: smaller pieces (bigger bottom number) means a smaller fraction.' : `Use a common denominator of ${lcm(b, d)}: ${fr(a * lcm(b, d) / b, lcm(b, d))} and ${fr(c * lcm(b, d) / d, lcm(b, d))}.`;
  return pickFrom(`${fr(a, b)} [?] ${fr(c, d)}`, ['<', '>', '='], sym, `${why} So ${fr(a, b)} ${sym} ${fr(c, d)}.`, { hint: 'Can you make the denominators the same?' });
}

function properGen(r) {
  const d = r.int(2, 9);
  const nn = r.int(1, d * 2 + 1);
  const ans = nn >= d ? 'Improper' : 'Proper';
  return pickFrom(`Is ${fr(nn, d)} a proper or an improper fraction?`, ['Proper', 'Improper'], ans,
    ans === 'Proper' ? `The top (${nn}) is smaller than the bottom (${d}), so it is less than 1: **proper**.` : `The top (${nn}) is ${nn === d ? 'equal to' : 'bigger than'} the bottom (${d}), so it is 1 or more: **improper**.`);
}

function placeFracGen(r) {
  const d = r.pick([2, 3, 4, 5, 6, 8]);
  const nn = r.int(1, d * 2 - 1);
  if (nn % d === 0) return placeFracGen(r);
  return widget(`Place ${fr(nn, d)} on the number line.`, { type: 'numberline', min: 0, max: 2, step: 1 / d, fractions: d, target: nn / d, showValue: true },
    `Each whole is split into ${d} parts. Count ${nn} parts from 0.`, { hint: `Each tick mark is ${fr(1, d)}.` });
}

function toMixed(r) {
  const d = r.int(2, 9), w = r.int(1, 5), rem = r.int(1, d - 1);
  const nn = w * d + rem;
  return input(`Write ${fr(nn, d)} as a **mixed number**.`, [rem, d, w], `${nn} ÷ ${d} = ${w} R ${rem}. So ${fr(nn, d)} = **{${w} ${rem}/${d}}**.`, { kind: 'fraction', mixed: true, hint: `How many whole groups of ${d} are in ${nn}? The leftover goes on top.` });
}

function toImproper(r) {
  const d = r.int(2, 9), w = r.int(1, 5), rem = r.int(1, d - 1);
  const nn = w * d + rem;
  return input(`Write **{${w} ${rem}/${d}}** as an **improper fraction**.`, [nn, d], `${w} × ${d} + ${rem} = ${nn}. So {${w} ${rem}/${d}} = **${fr(nn, d)}**.`, { kind: 'fraction', simplest: gcd(nn, d) === 1, hint: `Multiply the whole number by the bottom, then add the top: ${w} × ${d} + ${rem}.` });
}

function likeGen(r) {
  const d = r.pick([5, 6, 7, 8, 9, 10, 12]);
  const add = r.chance(0.5);
  let a = r.int(1, d - 1), b = r.int(1, d - 1);
  if (!add && a < b) [a, b] = [b, a];
  if (!add && a === b) a = Math.min(d - 1, a + 1);
  const res = add ? a + b : a - b;
  if (res === 0) return likeGen(r);
  return input(`${fr(a, d)} ${add ? '+' : '−'} ${fr(b, d)} = ?`, [res, d], `Same denominator: ${add ? 'add' : 'subtract'} the tops and keep the bottom. ${a} ${add ? '+' : '−'} ${b} = ${res}, so the answer is **${fr(res, d)}**${res >= d ? ` (that’s more than 1 whole!)` : ''}.`,
    { kind: 'fraction', hint: 'Keep the bottom number the same. Only the tops change.' });
}

function unlikeGen(r) {
  const pairs = [[2, 4], [2, 3], [3, 4], [2, 6], [3, 6], [4, 8], [2, 5], [3, 5], [4, 6], [5, 10], [2, 8], [3, 9], [4, 12], [6, 8]];
  let [b, d] = r.pick(pairs);
  const add = r.chance(0.55);
  let a = r.int(1, b - 1), c = r.int(1, d - 1);
  const L = lcm(b, d);
  let x = a * (L / b), y = c * (L / d);
  if (!add && x <= y) { if (x === y) return unlikeGen(r); [a, b, c, d] = [c, d, a, b]; [x, y] = [y, x]; }
  const res = add ? x + y : x - y;
  const [sn, sd] = simplify(res, L);
  return input(`${fr(a, b)} ${add ? '+' : '−'} ${fr(c, d)} = ?`, [sn, sd], `Use the common denominator ${L}: ${fr(x, L)} ${add ? '+' : '−'} ${fr(y, L)} = ${fr(res, L)}${sn !== res ? ` = ${fr(sn, sd)}` : ''}.`,
    { kind: 'fraction', hint: `Change both fractions to ${L}ths first.` });
}

export default {
  id: 'fractions',
  title: 'Fractions',
  subtitle: 'Equivalent, comparing, mixed numbers, adding and subtracting',
  description: 'What fractions really mean, how to compare them, and how to add and subtract them.',
  color: '#F03E3E',
  lessons: [
    {
      id: 'equivalent',
      title: 'Equivalent fractions',
      short: 'Same amount, different names',
      blurb: 'Different fractions can name the same amount.',
      steps: [
        learn('Same amount, different names', 'All three bars have the **same amount** shaded. So {1/2} = {2/4} = {4/8}. They are **equivalent fractions**.', { visual: { kind: 'fractionbars', bars: [{ n: 1, d: 2 }, { n: 2, d: 4 }, { n: 4, d: 8 }] } }),
        widget('The gray bar shows {1/3}. Shade the bar below (cut into **sixths**) to show the **same amount**.', { type: 'fraction', d: 6, equal: [1, 3], reference: [1, 3] },
          '{1/3} = {2/6}. Each third is cut into 2 sixths.', { hint: 'Line up the shaded part of the gray bar with the pieces below.' }),
        learn('The rule', 'Multiply (or divide) the **top and bottom by the same number**, and you get an equivalent fraction.', { visual: { kind: 'bigtext', text: '{2/3} = {2 × 4/3 × 4} = {8/12}' } }),
        input('{3/5} = {?/10}\n\nWhat is the missing top number?', [6, 10], '5 × 2 = 10, so 3 × 2 = 6. {3/5} = **{6/10}**.', { kind: 'fraction', exact: true, hint: 'The bottom was multiplied by 2. Do the same to the top.' }),
        input('Simplify {6/8}. (Divide the top and bottom by the same number.)', [3, 4], 'Divide both by 2: {6/8} = **{3/4}**.', { kind: 'fraction', simplest: true }),
        choice('Which fraction is **NOT** equal to {1/2}?', ['{3/6}', '{5/10}', '{4/6}', '{6/12}'], 2, 'In {4/6}, 4 is more than half of 6 (half of 6 is 3). So {4/6} is not equal to {1/2}.'),
        widget('Make a fraction equal to {3/4}. Choose how many parts, then shade.', { type: 'fraction', denoms: [2, 3, 8, 12], equal: [3, 4], reference: [3, 4] },
          'With eighths, shade 6: {6/8}. With twelfths, shade 9: {9/12}. Both equal {3/4}.', { hint: 'Fourths can be split into eighths or twelfths.' }),
      ],
      practice: [missingEquiv, simplifyGen],
    },
    {
      id: 'compare',
      title: 'Comparing fractions',
      short: 'Which is bigger?',
      blurb: 'Compare fractions using their tops, their bottoms, or a common denominator.',
      steps: [
        learn('Same bottom number', 'If the denominators are the same, the pieces are the same size. Just compare the **tops**.\n\n{5/8} > {3/8}', { visual: { kind: 'fractionbars', bars: [{ n: 5, d: 8 }, { n: 3, d: 8 }] } }),
        learn('Same top number', 'If the numerators are the same, look at the **piece size**. A bigger bottom number means **smaller** pieces.\n\n{1/3} > {1/5}', { visual: { kind: 'fractionbars', bars: [{ n: 1, d: 3 }, { n: 1, d: 5 }] } }),
        learn('Everything different?', 'Make a **common denominator**. Compare {2/3} and {3/4} using twelfths:\n\n{2/3} = {8/12} and {3/4} = {9/12}\n\nSo {2/3} < {3/4}.', { visual: { kind: 'fractionbars', bars: [{ n: 8, d: 12, label: '{2/3} = {8/12}' }, { n: 9, d: 12, label: '{3/4} = {9/12}' }] } }),
        pickFrom('{5/6} [?] {4/6}', ['<', '>', '='], '>', 'Same denominator: 5 > 4, so {5/6} > {4/6}.'),
        pickFrom('{2/5} [?] {2/3}', ['<', '>', '='], '<', 'Same top: fifths are smaller than thirds, so {2/5} < {2/3}.'),
        pickFrom('{3/4} [?] {6/8}', ['<', '>', '='], '=', '{3/4} = {6/8}. They are equivalent!'),
        order('Put these in order from **least** to **greatest**.', ['{1/4}', '{1/2}', '{2/3}', '{7/8}'], '{1/4} is less than half, {1/2} is half, {2/3} and {7/8} are more than half. {7/8} is almost 1.', { hint: 'Compare each fraction to {1/2}. Is it less than half or more?' }),
      ],
      practice: [compareGen],
    },
    {
      id: 'improper',
      title: 'Proper and improper fractions',
      short: 'Less than 1, or more?',
      blurb: 'Proper fractions are less than 1. Improper fractions are 1 or more.',
      steps: [
        learn('Proper fractions', 'In a **proper** fraction the top is **smaller** than the bottom. It’s less than 1 whole.\n\n{3/4} is proper.', { visual: { kind: 'pie', n: 3, d: 4, size: 120 } }),
        learn('Improper fractions', 'In an **improper** fraction the top is **equal to or bigger** than the bottom. It’s 1 whole or more.\n\n{5/4} is improper: one whole pie and {1/4} more.', { visual: { kind: 'pie', items: [{ n: 4, d: 4 }, { n: 1, d: 4 }], size: 110 } }),
        widget('Sort these fractions.', { type: 'bins', bins: ['Proper (less than 1)', 'Improper (1 or more)'], items: [['{2/3}', 0], ['{7/4}', 1], ['{5/5}', 1], ['{1/8}', 0], ['{9/2}', 1], ['{6/10}', 0]].map(([label, bin]) => ({ label, bin })) },
          'Proper: {2/3}, {1/8}, {6/10}. Improper: {7/4}, {5/5}, {9/2}.', { hint: 'Is the top smaller than the bottom?' }),
        widget('Place {5/4} on the number line.', { type: 'numberline', min: 0, max: 2, step: 0.25, fractions: 4, target: 1.25 }, '{5/4} is one whole and {1/4} more.'),
        choice('Which fraction is equal to **1 whole**?', ['{4/5}', '{5/4}', '{4/4}', '{1/4}'], 2, 'When the top equals the bottom, you have all the pieces: {4/4} = 1.'),
      ],
      practice: [properGen, placeFracGen],
    },
    {
      id: 'mixed',
      title: 'Mixed numbers',
      short: 'Wholes and parts together',
      blurb: 'A mixed number is a whole number and a fraction together, like {2 1/2}.',
      steps: [
        learn('Wholes and parts', 'A **mixed number** has a whole number and a fraction: **{1 3/4}** means 1 whole and {3/4} more.', { visual: { kind: 'pie', items: [{ n: 4, d: 4 }, { n: 3, d: 4 }], size: 110 } }),
        example('Change {11/4} to a mixed number', null, ['How many wholes? 11 ÷ 4 = **2** R **3**.', 'That’s 2 wholes and 3 fourths left.', 'So {11/4} = **{2 3/4}**.']),
        input('Write {7/3} as a mixed number.', [1, 3, 2], '7 ÷ 3 = 2 R 1, so {7/3} = **{2 1/3}**.', { kind: 'fraction', mixed: true, hint: 'How many groups of 3 are in 7? What’s left over?' }),
        example('Change {2 3/5} to an improper fraction', null, ['Each whole has 5 fifths: 2 × 5 = **10** fifths.', 'Add the 3 extra fifths: 10 + 3 = **13**.', 'So {2 3/5} = **{13/5}**.']),
        input('Write **{3 1/4}** as an improper fraction.', [13, 4], '3 × 4 + 1 = 13, so the answer is **{13/4}**.', { kind: 'fraction', simplest: true, hint: 'Multiply the whole by the bottom, then add the top.' }),
        widget('Place **{1 1/2}** on the number line.', { type: 'numberline', min: 0, max: 3, step: 0.5, fractions: 2, target: 1.5 }, '{1 1/2} is halfway between 1 and 2.'),
      ],
      practice: [toMixed, toImproper],
    },
    {
      id: 'like',
      title: 'Add and subtract: same denominators',
      short: 'Same-size pieces',
      blurb: 'When the pieces are the same size, add or subtract the tops and keep the bottom.',
      steps: [
        learn('Same-size pieces', 'In {2/7} + {3/7}, all the pieces are **sevenths**. 2 sevenths + 3 sevenths = **5 sevenths**.\n\n{2/7} + {3/7} = {5/7}', { visual: { kind: 'fractionbars', bars: [{ n: 2, d: 7 }, { n: 3, d: 7 }, { n: 5, d: 7 }] } }),
        learn('Keep the bottom!', 'The bottom number tells the **size** of the pieces. Adding doesn’t change the size of the pieces, so the denominator stays the same.', { tip: '{2/7} + {3/7} is **not** {5/14}! That would mean the pieces got smaller.' }),
        input('{3/8} + {4/8} = ?', [7, 8], '3 + 4 = 7 eighths: **{7/8}**.', { kind: 'fraction' }),
        input('{9/10} − {4/10} = ?', [5, 10], '9 − 4 = 5 tenths: **{5/10}** (which is also {1/2}).', { kind: 'fraction' }),
        input('A pizza has 8 slices. You eat {3/8} and your friend eats {2/8}. What fraction of the pizza did you eat **together**?', [5, 8], '{3/8} + {2/8} = **{5/8}** of the pizza.', { kind: 'fraction' }),
        input('{5/6} + {4/6} = ? (It’s OK if the top number ends up bigger than the bottom.)', [9, 6], '{5/6} + {4/6} = {9/6}. That’s more than 1 whole: it equals {1 3/6}, or {1 1/2}.', { kind: 'fraction' }),
      ],
      practice: [likeGen],
    },
    {
      id: 'unlike',
      title: 'Add and subtract: different denominators',
      short: 'Make the pieces match',
      blurb: 'Before you add halves and thirds, cut them into same-size pieces.',
      steps: [
        learn('Pieces must match', 'You can’t add halves and thirds directly. The pieces are different sizes!\n\nCut both into **sixths** (6 is a multiple of 2 and 3):\n\n{1/2} = {3/6} and {1/3} = {2/6}', { visual: { kind: 'fractionbars', bars: [{ n: 3, d: 6, label: '{1/2} = {3/6}' }, { n: 2, d: 6, label: '{1/3} = {2/6}' }] } }),
        learn('Now add', '{3/6} + {2/6} = **{5/6}**', { visual: { kind: 'fractionbars', bars: [{ n: 5, d: 6 }] } }),
        example('{3/4} − {1/3}', null, ['Common denominator: the LCM of 4 and 3 is **12**.', '{3/4} = {9/12} and {1/3} = {4/12}', '{9/12} − {4/12} = **{5/12}**']),
        input('{1/4} + {1/2} = ?', [3, 4], '{1/2} = {2/4}. {1/4} + {2/4} = **{3/4}**.', { kind: 'fraction', hint: 'Change {1/2} into fourths.' }),
        input('{2/3} + {1/6} = ?', [5, 6], '{2/3} = {4/6}. {4/6} + {1/6} = **{5/6}**.', { kind: 'fraction', hint: 'Change {2/3} into sixths.' }),
        input('{5/6} − {1/4} = ?', [7, 12], 'Use twelfths: {10/12} − {3/12} = **{7/12}**.', { kind: 'fraction', hint: 'Both 6 and 4 go into 12.' }),
      ],
      practice: [unlikeGen],
    },
  ],
};
