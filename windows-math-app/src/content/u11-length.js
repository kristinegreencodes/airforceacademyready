import { learn, example, choice, input, match, mcq, pickFrom, n } from './helpers.js';

function chooseUnitGen(r) {
  const items = [
    ['the length of a pencil', 'centimeters', ['kilometers', 'meters', 'millimeters']],
    ['the distance between two cities', 'kilometers', ['centimeters', 'meters', 'millimeters']],
    ['the height of a door', 'meters', ['kilometers', 'millimeters', 'centimeters']],
    ['the thickness of a coin', 'millimeters', ['kilometers', 'meters', 'centimeters']],
    ['the length of a soccer field', 'meters', ['millimeters', 'centimeters', 'kilometers']],
    ['the width of your hand', 'inches', ['miles', 'yards', 'feet']],
    ['the height of a giraffe', 'feet', ['miles', 'inches', 'yards']],
    ['the length of a hiking trail', 'miles', ['inches', 'feet', 'yards']],
    ['the length of a football field', 'yards', ['inches', 'miles', 'feet']],
    ['the length of an ant', 'millimeters', ['meters', 'kilometers', 'centimeters']],
  ];
  const [thing, ans, wrongs] = r.pick(items);
  return mcq(r, `Which unit is **best** for measuring **${thing}**?`, ans, wrongs, `For ${thing}, **${ans}** give numbers that are not too big and not too small.`);
}

const METRIC = [
  ['m', 'cm', 100], ['cm', 'mm', 10], ['km', 'm', 1000], ['m', 'mm', 1000],
];
function metricGen(r) {
  const [big, small, f] = r.pick(METRIC);
  if (r.chance(0.6)) {
    const v = r.int(2, f === 10 ? 40 : 15);
    return input(`**${v} ${big}** = how many **${small}**?`, v * f, `1 ${big} = ${n(f)} ${small}, so ${v} ${big} = ${v} × ${n(f)} = **${n(v * f)} ${small}**.`, { suffix: small, hint: `How many ${small} are in 1 ${big}? Multiply.` });
  }
  const v = r.int(2, 15);
  return input(`**${n(v * f)} ${small}** = how many **${big}**?`, v, `${n(v * f)} ÷ ${n(f)} = **${v} ${big}**.`, { suffix: big, hint: `Going to a bigger unit, you divide by ${n(f)}.` });
}

const CUSTOMARY = [['ft', 'in', 12, 'feet', 'inches'], ['yd', 'ft', 3, 'yards', 'feet'], ['yd', 'in', 36, 'yards', 'inches']];
function customaryGen(r) {
  const [, , f, bigName, smallName] = r.pick(CUSTOMARY);
  const kind = r.int(0, 2);
  const v = r.int(2, 9);
  if (kind === 0) return input(`**${v} ${bigName}** = how many **${smallName}**?`, v * f, `1 ${bigName.replace(/s$/, '').replace('feet', 'foot')} = ${f} ${smallName}, so ${v} × ${f} = **${v * f} ${smallName}**.`, { suffix: smallName, hint: 'Bigger unit → smaller unit: multiply.' });
  if (kind === 1) return input(`**${v * f} ${smallName}** = how many **${bigName}**?`, v, `${v * f} ÷ ${f} = **${v} ${bigName}**.`, { suffix: bigName, hint: 'Smaller unit → bigger unit: divide.' });
  const extra = r.int(1, f - 1);
  return input(`**${v} ${bigName} ${extra} ${smallName}** = how many **${smallName}** in all?`, v * f + extra, `${v} × ${f} = ${v * f}, plus ${extra} = **${v * f + extra} ${smallName}**.`, { suffix: smallName });
}

function rulerCmGen(r) {
  const whole = r.int(2, 9), mm = r.int(0, 9);
  const len = whole + mm / 10;
  if (r.chance(0.5)) return input('How long is the bar, in **centimeters**?', len, `It ends ${mm ? `${mm} small marks past ${whole}` : `right at ${whole}`}: **${len} cm**.`, { suffix: 'cm', visual: { kind: 'ruler', unit: 'cm', length: len }, hint: 'Each small mark is 1 millimeter, or 0.1 cm.' });
  return input('How long is the bar, in **millimeters**?', whole * 10 + mm, `${len} cm = ${whole} × 10 + ${mm} = **${whole * 10 + mm} mm**.`, { suffix: 'mm', visual: { kind: 'ruler', unit: 'cm', length: len }, hint: 'Each centimeter has 10 millimeters.' });
}

function rulerInGen(r) {
  const whole = r.int(1, 5);
  const den = r.pick([2, 4, 8]);
  let num = r.int(1, den - 1);
  if (den === 4 && num === 2) num = 3;
  if (den === 8 && num % 2 === 0) num += 1;
  const len = whole + num / den;
  return input('How long is the bar, in **inches**? Write a mixed number.', [num, den, whole], `It ends at **{${whole} ${num}/${den}}** inches.`, { kind: 'fraction', mixed: true, visual: { kind: 'ruler', unit: 'in', length: len }, hint: den === 8 ? 'Each tiny mark is {1/8} inch.' : den === 4 ? 'The medium marks are quarter inches.' : 'The middle mark between two numbers is {1/2} inch.' });
}

function aboutGen(r) {
  const qs = [
    () => { const k = r.int(2, 10); return input(`A mile is about **1.6 km**. About how many km is **${k} miles**?`, Math.round(k * 16) / 10, `${k} × 1.6 = **${Math.round(k * 16) / 10} km**.`, { suffix: 'km' }); },
    () => { const k = r.int(2, 10); return input(`An inch is about **2.5 cm**. About how many cm is **${k} inches**?`, k * 2.5, `${k} × 2.5 = **${k * 2.5} cm**.`, { suffix: 'cm' }); },
    () => pickFrom('Which is **longer**?', ['1 meter', '1 yard'], '1 meter', 'A meter is a little longer than a yard (about 39 inches vs. 36 inches).'),
    () => pickFrom('Which is **longer**?', ['1 kilometer', '1 mile'], '1 mile', 'A mile is about 1.6 km, so a mile is longer.'),
    () => pickFrom('Which is **longer**?', ['1 inch', '1 centimeter'], '1 inch', 'An inch is about 2.5 cm, so an inch is longer.'),
    () => pickFrom('Which is **longer**?', ['1 foot', '1 meter'], '1 meter', 'A meter is about 3.3 feet.'),
  ];
  return r.pick(qs)();
}

export default {
  id: 'length',
  title: 'Length',
  subtitle: 'Metric and customary units',
  description: 'Measure with rulers, choose good units, and convert between centimeters, meters, inches, feet and more.',
  color: '#E67700',
  lessons: [
    {
      id: 'units',
      title: 'Choosing units',
      short: 'How long is a meter?',
      blurb: 'Learn how big each unit is by comparing it to everyday things.',
      steps: [
        learn('Two systems', 'There are two families of length units:\n\n**Metric:** millimeter (mm), centimeter (cm), meter (m), kilometer (km)\n\n**Customary** (used in the U.S.): inch (in.), foot (ft), yard (yd), mile (mi)'),
        learn('Picture the sizes', '📎 A **millimeter** is about the thickness of a paper clip wire.\n\n💅 A **centimeter** is about the width of your pinky fingernail.\n\n🚪 A **meter** is about the width of a door.\n\n🚶 A **kilometer** is about a 10-to-15-minute walk.'),
        learn('Customary sizes', '👍 An **inch** is about the length of the top part of your thumb.\n\n📏 A **foot** is the length of a school ruler (12 inches).\n\n⚾ A **yard** is about the length of a baseball bat (3 feet).\n\n🚗 A **mile** is about 20 minutes of walking.'),
        match('Match each thing to a good estimate.', [['Width of a door', '1 meter'], ['Width of a fingernail', '1 centimeter'], ['A school ruler', '1 foot'], ['A long walk to town', '1 mile']], 'Compare each one to the benchmark sizes.'),
        choice('Which unit is best for measuring the **length of a swimming pool**?', ['millimeters', 'centimeters', 'meters', 'kilometers'], 2, 'A pool is about 25 or 50 **meters** long. Centimeters would give a huge number, kilometers a tiny one.'),
      ],
      practice: [chooseUnitGen],
    },
    {
      id: 'metric',
      title: 'Metric conversions',
      short: 'mm, cm, m and km',
      blurb: 'Metric units are based on 10, 100 and 1,000, so converting is quick.',
      steps: [
        learn('The metric ladder', '**1 cm** = 10 mm\n**1 m** = 100 cm\n**1 km** = 1,000 m\n\nMetric units go up by **powers of 10**, just like place value!', { visual: { kind: 'ruler', unit: 'cm', max: 6 } }),
        example('Big to small: multiply', 'How many centimeters are in 4 meters?', ['Each meter is 100 cm.', '4 × 100 = **400 cm**.'], { tip: 'Going to a **smaller** unit, you need **more** of them, so multiply.' }),
        input('**7 m** = how many **cm**?', 700, '7 × 100 = **700 cm**.', { suffix: 'cm' }),
        example('Small to big: divide', 'How many meters is 3,000 cm?', ['Every 100 cm makes 1 meter.', '3,000 ÷ 100 = **30 m**.']),
        input('**5,000 m** = how many **km**?', 5, '5,000 ÷ 1,000 = **5 km**.', { suffix: 'km', hint: 'There are 1,000 meters in a kilometer.' }),
        input('**45 mm** = how many **cm**?', 4.5, '45 ÷ 10 = **4.5 cm**.', { suffix: 'cm' }),
      ],
      practice: [metricGen],
    },
    {
      id: 'customary',
      title: 'Customary conversions',
      short: 'Inches, feet, yards, miles',
      blurb: 'Learn the key facts: 12 inches in a foot, 3 feet in a yard.',
      steps: [
        learn('Facts to know', '**1 foot** = 12 inches\n**1 yard** = 3 feet = 36 inches\n**1 mile** = 5,280 feet', { visual: { kind: 'ruler', unit: 'in', max: 6 } }),
        input('**4 feet** = how many **inches**?', 48, '4 × 12 = **48 inches**.', { suffix: 'inches', hint: '1 foot = 12 inches.' }),
        input('**15 feet** = how many **yards**?', 5, '15 ÷ 3 = **5 yards**.', { suffix: 'yards', hint: '3 feet make 1 yard.' }),
        example('Mixed measurements', 'Sam is 4 feet 7 inches tall. How many inches is that?', ['4 feet = 4 × 12 = 48 inches.', '48 + 7 = **55 inches**.']),
        input('**2 feet 9 inches** = how many inches?', 33, '2 × 12 = 24, and 24 + 9 = **33 inches**.', { suffix: 'inches' }),
      ],
      practice: [customaryGen],
    },
    {
      id: 'ruler-cm',
      title: 'Measuring in cm and mm',
      short: 'Read a metric ruler',
      blurb: 'Each centimeter on a ruler is split into 10 millimeters.',
      steps: [
        learn('Reading a metric ruler', 'The numbers on this ruler are **centimeters**. The tiny marks between them are **millimeters**: 10 in each centimeter.\n\nThis bar ends 3 marks past 5, so it’s **5.3 cm** (or 53 mm).', { visual: { kind: 'ruler', unit: 'cm', length: 5.3 } }),
        input('How long is this bar, in **cm**?', 7, 'It ends right at 7: **7 cm**.', { suffix: 'cm', visual: { kind: 'ruler', unit: 'cm', length: 7 } }),
        input('How long is this bar, in **cm**?', 3.6, '6 small marks past 3: **3.6 cm**.', { suffix: 'cm', visual: { kind: 'ruler', unit: 'cm', length: 3.6 }, hint: 'Count the small marks past the last number.' }),
        input('How long is that same bar, in **mm**?', 36, '3.6 cm = 3 × 10 + 6 = **36 mm**.', { suffix: 'mm', visual: { kind: 'ruler', unit: 'cm', length: 3.6 } }),
      ],
      practice: [rulerCmGen],
    },
    {
      id: 'ruler-in',
      title: 'Measuring in inches',
      short: 'Halves, quarters, eighths',
      blurb: 'Inch rulers split each inch into halves, quarters and eighths.',
      steps: [
        learn('Reading an inch ruler', 'Each inch is split into **8** equal parts.\n\nThe **longest** middle mark is {1/2}.\nThe medium marks are **quarters**: {1/4}, {3/4}.\nThe tiniest marks are **eighths**: {1/8}, {3/8}, {5/8}, {7/8}.', { visual: { kind: 'ruler', unit: 'in', max: 4 } }),
        input('How long is this bar? Write a mixed number.', [1, 2, 2], 'It ends at the half-inch mark after 2: **{2 1/2}** inches.', { kind: 'fraction', mixed: true, visual: { kind: 'ruler', unit: 'in', length: 2.5, max: 4 } }),
        input('How long is this bar? Write a mixed number.', [3, 4, 1], 'Past 1, it ends at the third quarter mark: **{1 3/4}** inches.', { kind: 'fraction', mixed: true, visual: { kind: 'ruler', unit: 'in', length: 1.75, max: 4 }, hint: 'Count the quarter marks past 1.' }),
        input('How long is this bar? Write a mixed number.', [3, 8, 2], 'Past 2 it ends at the 3rd tiny mark: **{2 3/8}** inches.', { kind: 'fraction', mixed: true, visual: { kind: 'ruler', unit: 'in', length: 2.375, max: 4 }, hint: 'Count eighths: each tiny mark is {1/8} inch.' }),
      ],
      practice: [rulerInGen],
    },
    {
      id: 'compare',
      title: 'Metric vs. customary',
      short: 'About how long?',
      blurb: 'Compare the two systems: an inch is about 2.5 cm, a mile is about 1.6 km.',
      steps: [
        learn('Close cousins', '1 inch ≈ **2.5 cm** (≈ means “about”)\n1 meter ≈ **39 inches** (a bit more than a yard)\n1 mile ≈ **1.6 km**'),
        pickFrom('Which is longer?', ['1 kilometer', '1 mile'], '1 mile', '1 mile is about 1.6 km, so the **mile** is longer.'),
        input('A mile is about 1.6 km. About how many **km** is **3 miles**?', 4.8, '3 × 1.6 = **4.8 km**. Fun fact: that means a 5 km race is a little **more** than 3 miles!', { suffix: 'km', hint: 'Multiply 3 × 1.6.' }),
        choice('A pencil is 18 cm long. About how many **inches** is that?', ['about 4 inches', 'about 7 inches', 'about 18 inches', 'about 45 inches'], 1, 'Each inch is about 2.5 cm. 18 ÷ 2.5 is about **7 inches**.'),
      ],
      practice: [aboutGen],
    },
  ],
};

