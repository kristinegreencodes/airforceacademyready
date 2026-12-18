import { learn, example, choice, input, match, order, widget, mcq, pickFrom } from './helpers.js';
import { dec } from '../lib/util.js';

const show = (v) => String(dec(v, 6));

function fracToDec(r) {
  const d = r.pick([10, 100, 1000]);
  const nn = r.int(1, d - 1);
  const v = dec(nn / d);
  return input(`Write **{${nn}/${d}}** as a decimal.`, v, `${d === 10 ? 'Tenths use one' : d === 100 ? 'Hundredths use two' : 'Thousandths use three'} decimal place${d === 10 ? '' : 's'}: **${show(v)}**.`, { hint: d === 10 ? 'One digit after the point.' : d === 100 ? 'Two digits after the point. You may need a 0 first.' : 'Three digits after the point.' });
}

function gridGen(r) {
  const k = r.int(5, 95);
  return input('What decimal does the shaded part show?', dec(k / 100), `${k} out of 100 squares are shaded: {${k}/100} = **${show(k / 100)}**.`, { visual: { kind: 'hundredgrid', n: k }, hint: 'Each little square is one hundredth (0.01).' });
}

function digitValueDec(r) {
  const s = `${r.int(1, 9)}.${r.int(1, 9)}${r.int(1, 9)}${r.int(1, 9)}`;
  const p = r.int(1, 3);
  const digit = Number(s[1 + p]);
  const val = dec(digit / 10 ** p);
  const names = { 1: 'tenths', 2: 'hundredths', 3: 'thousandths' };
  return mcq(r, `What is the value of the digit **${digit}** in **${s}**? (It’s the ${p === 1 ? 'first' : p === 2 ? 'second' : 'third'} digit after the point.)`, val, [digit, dec(digit / 10), dec(digit / 100), dec(digit / 1000)].filter((x) => x !== val),
    `The ${digit} is in the **${names[p]}** place, so it’s worth **${show(val)}**.`, { show, visual: { kind: 'placevalue', n: s, highlight: -p } });
}

function compareDec(r) {
  const a = dec(r.int(1, 999) / 1000);
  let b = dec(r.chance(0.5) ? Math.round(a * 100) / 100 + r.pick([0.01, -0.01, 0.1]) : r.int(1, 99) / 100);
  if (b <= 0) b = 0.5;
  const fa = show(a), fb = show(b);
  const sym = a > b ? '>' : a < b ? '<' : '=';
  return pickFrom(`**${fa}** [?] **${fb}**`, ['<', '>', '='], sym, `Line up the decimal points and add zeros so they have the same number of digits: ${a.toFixed(3)} and ${b.toFixed(3)}. So ${fa} ${sym} ${fb}.`, { hint: 'Add zeros to the end so both numbers have 3 decimal places.' });
}

function expandedDec(r) {
  const w = r.int(1, 9), t = r.int(0, 9), hnd = r.int(0, 9), th = r.int(1, 9);
  const v = dec(w + t / 10 + hnd / 100 + th / 1000);
  const parts = [String(w), t ? show(t / 10) : null, hnd ? show(hnd / 100) : null, show(th / 1000)].filter(Boolean);
  return input(`Write as one decimal:\n\n**${parts.join(' + ')}**`, v, `Put each digit in its place (use 0 for an empty place): **${v.toFixed(3)}**.`, { hint: 'Tenths, hundredths, thousandths. An empty place needs a 0.' });
}

function addSubDec(r) {
  const add = r.chance(0.5);
  const a = dec(r.int(100, 2000) / (r.chance(0.5) ? 10 : 100));
  const b = dec(r.int(50, add ? 1500 : Math.floor(a * 100) - 10) / 100);
  if (!add && b >= a) return addSubDec(r);
  const ans = dec(add ? a + b : a - b);
  return input(`**${show(a)} ${add ? '+' : '−'} ${show(b)}** = [?]`, ans, `Line up the decimal points (add zeros if needed): ${a.toFixed(2)} ${add ? '+' : '−'} ${b.toFixed(2)} = **${show(ans)}**.`, { hint: 'Line up the decimal points, then add or subtract like whole numbers.' });
}

function mulDec(r) {
  const kind = r.int(0, 2);
  let a, b;
  if (kind === 0) { a = dec(r.int(2, 9) / 10); b = r.int(2, 9); }
  else if (kind === 1) { a = dec(r.int(11, 49) / 10); b = r.int(2, 9); }
  else { a = dec(r.int(11, 39) / 10); b = dec(r.int(2, 9) / 10); }
  const ans = dec(a * b);
  const places = (show(a).split('.')[1] || '').length + (show(b).split('.')[1] || '').length;
  return input(`**${show(a)} × ${show(b)}** = [?]`, ans, `Multiply without the points: ${Math.round(a * 10 ** ((show(a).split('.')[1] || '').length))} × ${Math.round(b * 10 ** ((show(b).split('.')[1] || '').length))}. Then count ${places} decimal place${places === 1 ? '' : 's'}: **${show(ans)}**.`, { hint: 'Multiply like whole numbers, then count the decimal places in both numbers.' });
}

function divDec(r) {
  const byDecimal = r.chance(0.4);
  if (byDecimal) {
    const b = dec(r.int(2, 9) / 10), q = r.int(2, 9);
    const a = dec(b * q);
    return input(`**${show(a)} ÷ ${show(b)}** = [?]`, q, `Multiply both by 10 to make the divisor whole: ${show(a * 10)} ÷ ${show(b * 10)} = **${q}**.`, { hint: 'Move the decimal point one place right in BOTH numbers.' });
  }
  const b = r.int(2, 9), q = dec(r.int(11, 99) / 10);
  const a = dec(b * q);
  return input(`**${show(a)} ÷ ${b}** = [?]`, q, `${show(a)} ÷ ${b} = **${show(q)}**. Check: ${b} × ${show(q)} = ${show(a)}.`, { hint: 'Divide like whole numbers and put the decimal point straight up into the answer.' });
}

function powersGen(r) {
  const base = dec(r.int(11, 999) / r.pick([10, 100]));
  const p = r.pick([10, 100, 1000]);
  const mul = r.chance(0.5);
  const ans = dec(mul ? base * p : base / p);
  const k = String(p).length - 1;
  return input(`**${show(base)} ${mul ? '×' : '÷'} ${p.toLocaleString('en-US')}** = [?]`, ans, `${mul ? 'Multiplying' : 'Dividing'} by ${p.toLocaleString('en-US')} moves the digits ${k} place${k > 1 ? 's' : ''} to the ${mul ? 'left' : 'right'} (the decimal point seems to jump ${k} to the ${mul ? 'right' : 'left'}): **${show(ans)}**.`, { hint: `${mul ? '×' : '÷'} ${p.toLocaleString('en-US')} → move the point ${k} place${k > 1 ? 's' : ''} ${mul ? 'right' : 'left'}.` });
}

function percentOf(r) {
  const pct = r.pick([10, 20, 25, 50, 75, 5, 30]);
  const base = r.pick([20, 40, 60, 80, 100, 120, 200, 240, 400]);
  const ans = (pct * base) / 100;
  if (!Number.isInteger(ans)) return percentOf(r);
  const tip = { 10: 'divide by 10', 20: 'find 10% and double it', 25: 'divide by 4', 50: 'divide by 2', 75: 'find 25% and times it by 3', 5: 'find 10% and halve it', 30: 'find 10% and times it by 3' }[pct];
  return input(`What is **${pct}%** of **${base}**?`, ans, `To find ${pct}%, ${tip}: **${ans}**.`, { hint: `Shortcut: ${tip}.` });
}

function pctGrid(r) {
  const k = r.int(3, 97);
  return input('What **percent** of the grid is shaded?', k, `${k} out of 100 squares: **${k}%**.`, { visual: { kind: 'hundredgrid', n: k }, suffix: '%', hint: 'Percent means “out of 100.” Count the shaded squares.' });
}

const FDP = [[1, 2, 0.5, 50], [1, 4, 0.25, 25], [3, 4, 0.75, 75], [1, 5, 0.2, 20], [2, 5, 0.4, 40], [3, 5, 0.6, 60], [4, 5, 0.8, 80], [1, 10, 0.1, 10], [3, 10, 0.3, 30], [7, 10, 0.7, 70], [9, 10, 0.9, 90], [1, 20, 0.05, 5], [1, 100, 0.01, 1]];
function fdpGen(r) {
  const [a, b, d, p] = r.pick(FDP);
  const kind = r.int(0, 2);
  if (kind === 0) return input(`Write **{${a}/${b}}** as a **percent**.`, p, `{${a}/${b}} = {${(a * 100) / b}/100} = **${p}%**.`, { suffix: '%', hint: `Make an equivalent fraction out of 100.` });
  if (kind === 1) return input(`Write **${p}%** as a **decimal**.`, d, `${p}% = {${p}/100} = **${show(d)}**.`, { hint: 'Percent means out of 100. Divide by 100.' });
  return input(`Write **${show(d)}** as a **percent**.`, p, `${show(d)} = {${p}/100} = **${p}%**.`, { suffix: '%', hint: 'Multiply by 100.' });
}

export default {
  id: 'decimals',
  title: 'Decimals',
  subtitle: 'Place value, operations, and percents',
  description: 'Numbers with a decimal point: reading them, adding, multiplying and dividing them, and connecting them to percents.',
  color: '#1C7ED6',
  lessons: [
    {
      id: 'writing',
      title: 'Tenths and hundredths',
      short: 'Writing decimals',
      blurb: 'The digits after the decimal point are parts of a whole: tenths, hundredths…',
      steps: [
        learn('Parts of a whole', 'The **decimal point** separates whole numbers from parts.\n\nCut 1 whole into **10** equal parts. Each part is **one tenth**: {1/10} = **0.1**\n\n3 tenths = {3/10} = **0.3**', { visual: { kind: 'hundredgrid', tenths: true, n: 3, cell: 40 } }),
        learn('Hundredths', 'Cut 1 whole into **100** parts. Each is **one hundredth**: {1/100} = **0.01**\n\n47 hundredths = {47/100} = **0.47**', { visual: { kind: 'hundredgrid', n: 47 } }),
        input('What decimal does the shaded part show?', 0.63, '63 out of 100 squares: **0.63**.', { visual: { kind: 'hundredgrid', n: 63 }, hint: 'Count the full columns of 10, then the extra squares.' }),
        choice('Which decimal equals **{7/10}**?', ['0.07', '0.7', '7.10', '7.0'], 1, 'Seven tenths: one digit after the point → **0.7**.'),
        input('Write **{9/100}** as a decimal.', 0.09, 'Hundredths need two digits after the point: **0.09**. (0.9 would be 9 tenths!)', { hint: 'Two digits after the point. The first one is a 0.' }),
        learn('Place value with decimals', 'Places after the point: **tenths**, **hundredths**, **thousandths**…', { visual: { kind: 'placevalue', n: '23.45' } }),
        choice('What is the value of the **4** in **2.45**?', ['4', '0.4', '0.04', '40'], 1, 'The 4 is in the tenths place: **0.4** (four tenths).'),
      ],
      practice: [gridGen, fracToDec],
    },
    {
      id: 'thousandths',
      title: 'Thousandths',
      short: 'Three places after the point',
      blurb: 'Thousandths are 1,000 tiny parts of a whole: 0.001.',
      steps: [
        learn('Even smaller parts', 'One **thousandth** is {1/1000} = **0.001**. Sprint races are timed in thousandths of a second!\n\nIn **5.274**:', { visual: { kind: 'placevalue', n: '5.274' } }),
        choice('What is the value of the **7** in **5.274**?', ['0.7', '0.07', '0.007', '7'], 1, 'The 7 is in the **hundredths** place: 0.07.'),
        input('Write **{125/1000}** as a decimal.', 0.125, 'Three digits after the point: **0.125**.'),
        learn('Zeros at the end', 'Adding zeros at the **end** of a decimal doesn’t change its value:\n\n**0.5 = 0.50 = 0.500**\n\nThis helps when you compare decimals.'),
        pickFrom('**0.45** [?] **0.405**', ['<', '>', '='], '>', 'Write 0.45 as 0.450. Then 450 thousandths > 405 thousandths, so **0.45 > 0.405**.', { hint: 'Add a zero so both have three decimal places.' }),
        order('Put in order from **least** to **greatest**.', ['0.035', '0.3', '0.305', '0.35'], 'As thousandths: 0.035, 0.300, 0.305, 0.350.', { hint: 'Give every number three decimal places by adding zeros.' }),
      ],
      practice: [digitValueDec, compareDec],
    },
    {
      id: 'decomposing',
      title: 'Decomposing decimals',
      short: 'Expanded form',
      blurb: 'Break a decimal into the value of each digit.',
      steps: [
        learn('Expanded form', 'Break a decimal into the value of each digit:\n\n**3.582 = 3 + 0.5 + 0.08 + 0.002**\n\nor with fractions: 3 + {5/10} + {8/100} + {2/1000}', { visual: { kind: 'placevalue', n: '3.582' } }),
        input('Write as one decimal: **4 + 0.6 + 0.03**', 4.63, '4 ones, 6 tenths, 3 hundredths → **4.63**.'),
        input('Write as one decimal: **7 + 0.09 + 0.004**', 7.094, 'There are no tenths, so put a 0 there: **7.094**.', { hint: 'Is there a tenths part? If not, use 0.' }),
        choice('Which is the expanded form of **2.305**?', ['2 + 0.3 + 0.05', '2 + 0.3 + 0.005', '2 + 0.03 + 0.005', '2 + 3 + 5'], 1, '3 tenths, 0 hundredths, 5 thousandths → 2 + 0.3 + 0.005.'),
        widget('Place **0.7** on the number line.', { type: 'numberline', min: 0, max: 1, step: 0.1, target: 0.7 }, '0.7 is 7 tenths, so 7 ticks past 0.'),
      ],
      practice: [expandedDec],
    },
    {
      id: 'add-sub',
      title: 'Adding and subtracting decimals',
      short: 'Line up the points',
      blurb: 'The secret: line up the decimal points!',
      steps: [
        learn('Line up the points!', 'To add or subtract decimals, **line up the decimal points**. Fill empty places with zeros. Then work like whole numbers.\n\n**3.4 + 2.75** → 3.40 + 2.75 = **6.15**', { visual: { kind: 'column', a: '3.40', b: '2.75', op: '+', answer: '6.15' } }),
        example('12.6 − 4.85', null, ['Line up and add a zero: 12.60 − 4.85', 'Subtract like whole numbers (regroup as needed): 1260 − 485 = 775', 'Put the point back in line: **7.75**']),
        input('**5.6 + 3.25** = [?]', 8.85, '5.60 + 3.25 = **8.85**.'),
        input('**9.2 − 3.45** = [?]', 5.75, '9.20 − 3.45 = **5.75**.', { hint: 'Write 9.2 as 9.20 first.' }),
        input('A book costs **$12.50** and a pen costs **$7.85**. What is the total?', 20.35, '$12.50 + $7.85 = **$20.35**.', { prefix: '$' }),
        input('You ran **2.4 km** on Monday and **3.75 km** on Tuesday. How far did you run in all?', 6.15, '2.40 + 3.75 = **6.15 km**.', { suffix: 'km' }),
      ],
      practice: [addSubDec],
    },
    {
      id: 'multiply',
      title: 'Multiplying decimals',
      short: 'Count the decimal places',
      blurb: 'Multiply like whole numbers, then count decimal places.',
      steps: [
        learn('Multiply, then place the point', '**0.3 × 4**: think 3 × 4 = 12. There is **1** decimal place in 0.3, so the answer has 1 decimal place: **1.2**.', { tip: 'Count the decimal places in BOTH numbers. The answer gets that many places.' }),
        example('2.5 × 1.3', null, ['Ignore the points: 25 × 13 = **325**', 'Decimal places: 2.5 has 1, 1.3 has 1 → total **2**', 'Count 2 places from the right: **3.25**']),
        input('**0.6 × 7** = [?]', 4.2, '6 × 7 = 42 → one decimal place → **4.2**.'),
        input('**1.5 × 0.4** = [?]', 0.6, '15 × 4 = 60 → two decimal places → 0.60 = **0.6**.'),
        input('**3.2 × 2.1** = [?]', 6.72, '32 × 21 = 672 → two decimal places → **6.72**.'),
        choice('Use an estimate to pick the right answer: **4.8 × 2.1**', ['1.008', '10.08', '100.8'], 1, '4.8 × 2.1 is about 5 × 2 = 10, so **10.08** makes sense.'),
      ],
      practice: [mulDec],
    },
    {
      id: 'divide',
      title: 'Dividing decimals',
      short: 'Point goes straight up',
      blurb: 'Divide like whole numbers and put the point straight up into the answer.',
      steps: [
        learn('Decimal ÷ whole number', 'Divide like normal and put the decimal point in the answer **straight above** the point in the number you’re dividing.\n\n**8.4 ÷ 4 = 2.1**', { visual: { kind: 'longdiv', divisor: 4, dividend: '8.4', quotient: '2.1' } }),
        input('**9.6 ÷ 3** = [?]', 3.2, '96 ÷ 3 = 32, so 9.6 ÷ 3 = **3.2**.'),
        input('**7.25 ÷ 5** = [?]', 1.45, '725 ÷ 5 = 145, so **1.45**.'),
        learn('Dividing BY a decimal', 'Make the divisor a whole number by moving the point in **both** numbers the same way.\n\n**3.6 ÷ 0.4** → 36 ÷ 4 = **9**', { tip: 'This works because 3.6 ÷ 0.4 and 36 ÷ 4 are equivalent: you multiplied both by 10.' }),
        input('**4.8 ÷ 0.6** = [?]', 8, '48 ÷ 6 = **8**.', { hint: 'Move the point one place right in both numbers.' }),
        input('**2.5 ÷ 0.5** = [?]', 5, '25 ÷ 5 = **5**. (How many halves are in 2.5? Five!)'),
      ],
      practice: [divDec],
    },
    {
      id: 'powers',
      title: 'Multiplying and dividing by 10, 100, 1,000',
      short: 'Jumping decimal points',
      blurb: 'Multiply or divide by 10, 100 or 1,000 by shifting digits.',
      steps: [
        learn('Shift the digits', '× 10 → digits move **1 place left** (bigger)\n÷ 10 → digits move **1 place right** (smaller)\n\nIt looks like the decimal point jumps!', {
          reveal: ['4.7 × 10 = **47**', '4.7 × 100 = **470**', '4.7 ÷ 10 = **0.47**', '4.7 ÷ 100 = **0.047**'],
        }),
        input('**35.2 ÷ 10** = [?]', 3.52, 'One place: **3.52**.'),
        input('**0.68 × 100** = [?]', 68, 'Two places right: **68**.'),
        input('**125 ÷ 1,000** = [?]', 0.125, 'Three places left: **0.125**.'),
        choice('**6.3 ÷ 100** = ?', ['630', '0.63', '0.063', '0.0063'], 2, 'Point moves two places left: **0.063**.'),
      ],
      practice: [powersGen],
    },
    {
      id: 'percent',
      title: 'Percentages',
      short: 'Out of 100',
      blurb: 'Percent means “out of 100.”',
      steps: [
        learn('Out of 100', '**Percent** means “out of 100.” The sign is **%**.\n\n35 out of 100 squares = **35%** = {35/100} = 0.35', { visual: { kind: 'hundredgrid', n: 35 } }),
        input('What percent of the grid is shaded?', 42, '42 of 100 squares: **42%**.', { visual: { kind: 'hundredgrid', n: 42 }, suffix: '%' }),
        learn('Handy percents', '**50%** = half → divide by 2\n**25%** = a quarter → divide by 4\n**10%** = a tenth → divide by 10\n**100%** = the whole thing'),
        input('What is **50%** of **80**?', 40, 'Half of 80 is **40**.'),
        input('What is **10%** of **250**?', 25, '250 ÷ 10 = **25**.'),
        input('What is **25%** of **60**?', 15, '60 ÷ 4 = **15**.'),
        input('You got **18 out of 20** questions right. What percent is that?', 90, '{18/20} = {90/100} = **90%**.', { suffix: '%', hint: 'Make a fraction out of 100: multiply top and bottom by 5.' }),
      ],
      practice: [percentOf, pctGrid],
    },
    {
      id: 'fdp',
      title: 'Fractions, decimals and percents',
      short: 'Three ways to say it',
      blurb: 'Fractions, decimals and percents are three ways to say the same amount.',
      steps: [
        learn('Three names, one amount', 'Half a pizza can be written three ways:', { visual: { kind: 'table', head: ['Fraction', 'Decimal', 'Percent'], rows: [['{1/2}', '0.5', '50%'], ['{1/4}', '0.25', '25%'], ['{3/4}', '0.75', '75%'], ['{1/10}', '0.1', '10%'], ['{1/5}', '0.2', '20%']] } }),
        match('Match the amounts that are equal.', [['{1/4}', '25%'], ['{3/4}', '0.75'], ['{1/5}', '20%'], ['{1/10}', '0.1']], '{1/4} = 25%, {3/4} = 0.75, {1/5} = 20%, {1/10} = 0.1.'),
        input('Write **{3/5}** as a decimal.', 0.6, '{3/5} = {6/10} = **0.6**.', { hint: 'Make it out of 10 first.' }),
        input('Write **0.07** as a percent.', 7, '0.07 = {7/100} = **7%**.', { suffix: '%' }),
        order('Put in order from **least** to **greatest**.', ['{1/4}', '0.3', '45%', '{1/2}'], 'As decimals: 0.25, 0.3, 0.45, 0.5.', { hint: 'Change them all into decimals first.' }),
      ],
      practice: [fdpGen],
    },
  ],
};
