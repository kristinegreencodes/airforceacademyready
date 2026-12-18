import { learn, example, choice, input, widget, mcq, pickFrom } from './helpers.js';

const THEMES = [
  { title: 'Favorite fruit', col: 'Fruit', cats: ['Apples', 'Bananas', 'Grapes', 'Oranges', 'Mangoes'], unit: 'students' },
  { title: 'Books read this month', col: 'Name', cats: ['Maya', 'Leo', 'Ava', 'Sam', 'Noor'], unit: 'books' },
  { title: 'Pets in our class', col: 'Pet', cats: ['Dogs', 'Cats', 'Fish', 'Birds', 'Hamsters'], unit: 'pets' },
  { title: 'Cans collected', col: 'Class', cats: ['Room 4', 'Room 5', 'Room 6', 'Room 7'], unit: 'cans' },
];

function tableGen(r) {
  const th = r.pick(THEMES);
  const cats = r.sample(th.cats, 4);
  const vals = r.sample(Array.from({ length: 28 }, (_, i) => i + 3), 4);
  const visual = { kind: 'table', caption: th.title, head: [th.col, 'Number'], rows: cats.map((c, i) => [c, vals[i]]) };
  const kind = r.int(0, 2);
  if (kind === 0) {
    const total = vals.reduce((a, b) => a + b, 0);
    return input(`Use the table. How many **${th.unit}** are there **in all**?`, total, `Add them all: ${vals.join(' + ')} = **${total}**.`, { visual, hint: 'Add up every number in the table.' });
  }
  if (kind === 1) {
    const [i, j] = r.sample([0, 1, 2, 3], 2);
    const [a, b] = vals[i] >= vals[j] ? [i, j] : [j, i];
    return input(`How many more **${th.unit}** for **${cats[a]}** than for **${cats[b]}**?`, vals[a] - vals[b], `${vals[a]} − ${vals[b]} = **${vals[a] - vals[b]}**.`, { visual, hint: 'Subtract the smaller number from the bigger one.' });
  }
  const most = r.chance(0.5);
  const target = most ? Math.max(...vals) : Math.min(...vals);
  const ans = cats[vals.indexOf(target)];
  return mcq(r, `Which has the **${most ? 'most' : 'fewest'}** ${th.unit}?`, ans, cats.filter((c) => c !== ans), `${ans} has ${target}, the ${most ? 'biggest' : 'smallest'} number in the table.`, { visual });
}

function twoWayGen(r) {
  const rowsL = r.pick([['Grade 5', 'Grade 6'], ['Boys', 'Girls'], ['Morning', 'Afternoon']]);
  const colsL = r.pick([['Soccer', 'Swimming', 'Art'], ['Pizza', 'Tacos', 'Salad'], ['Walk', 'Bus', 'Car']]);
  const cells = rowsL.map(() => colsL.map(() => r.int(2, 15)));
  const rowT = cells.map((row) => row.reduce((a, b) => a + b, 0));
  const colT = colsL.map((_, j) => cells[0][j] + cells[1][j]);
  const total = rowT[0] + rowT[1];
  const visual = { kind: 'table', twoWay: true, head: ['', ...colsL, 'Total'], rows: [...rowsL.map((rl, i) => [rl, ...cells[i], rowT[i]]), ['Total', ...colT, total]] };
  const kind = r.int(0, 2);
  const i = r.int(0, 1), j = r.int(0, 2);
  if (kind === 0) return input(`How many in **${rowsL[i]}** chose **${colsL[j]}**?`, cells[i][j], `Go across the **${rowsL[i]}** row to the **${colsL[j]}** column: **${cells[i][j]}**.`, { visual, hint: 'Find the row, then slide over to the right column.' });
  if (kind === 1) return input(`How many chose **${colsL[j]}** altogether?`, colT[j], `${cells[0][j]} + ${cells[1][j]} = **${colT[j]}**. (It’s the total at the bottom of that column.)`, { visual });
  // hidden cell version
  const hidden = { ...visual, rows: visual.rows.map((row, ri) => row.map((c, ci) => (ri === i && ci === j + 1 ? '[?]' : c))) };
  return input(`One number is missing. What goes in the box?`, cells[i][j], `The ${rowsL[i]} row adds to ${rowT[i]}. ${rowT[i]} − ${cells[i].filter((_, k) => k !== j).join(' − ')} = **${cells[i][j]}**.`, { visual: hidden, hint: 'Use the total at the end of that row.' });
}

function randomData(r, min, max, count) {
  const mode = r.int(min + 1, max - 1);
  const data = [];
  for (let k = 0; k < count; k++) data.push(r.chance(0.35) ? mode : r.int(min, max));
  return data.sort((a, b) => a - b);
}

function dotReadGen(r) {
  const min = r.int(0, 5), max = min + r.int(5, 7);
  const data = randomData(r, min, max, r.int(10, 16));
  const counts = {};
  data.forEach((v) => { counts[v] = (counts[v] || 0) + 1; });
  const ctx = r.pick([['Goals scored in each game', 'games'], ['Hours of sleep', 'students'], ['Letters in each name', 'names'], ['Pets per family', 'families']]);
  const visual = { kind: 'dotplot', min, max, data, title: ctx[0] };
  const kind = r.int(0, 3);
  if (kind === 0) return input(`How many **${ctx[1]}** are shown in the dot plot?`, data.length, `Count every dot: **${data.length}**.`, { visual, hint: 'Each dot is one.' });
  if (kind === 1) {
    const top = Math.max(...Object.values(counts));
    const modes = Object.keys(counts).filter((k) => counts[k] === top);
    if (modes.length > 1) return dotReadGen(r);
    return input('Which value has the **most** dots?', Number(modes[0]), `The tallest stack is above **${modes[0]}**.`, { visual, hint: 'Look for the tallest stack of dots.' });
  }
  if (kind === 2) {
    const v = r.int(min, max - 1);
    const ans = data.filter((x) => x > v).length;
    return input(`How many dots are at values **greater than ${v}**?`, ans, `Count the dots to the right of ${v}: **${ans}**.`, { visual });
  }
  return input('What is the **range** of the data? (biggest value − smallest value)', data[data.length - 1] - data[0], `${data[data.length - 1]} − ${data[0]} = **${data[data.length - 1] - data[0]}**.`, { visual, hint: 'Find the dot farthest right and the dot farthest left.' });
}

function dotBuildGen(r) {
  const min = r.int(1, 4), max = min + 4;
  const data = randomData(r, min, max, r.int(6, 9));
  return widget(`Make a dot plot of this data:\n\n**${r.shuffle(data).join(', ')}**`, { type: 'dotplot', min, max, data }, `Put one dot for each number. There are ${data.length} numbers, so ${data.length} dots.`, { hint: 'Cross each number off as you add its dot.' });
}

const LINE_THEMES = [
  { labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'], yTitle: 'Plant height (cm)', what: 'plant’s height', when: 'in' },
  { labels: ['8 am', '9 am', '10 am', '11 am', '12 pm'], yTitle: 'Temperature (°F)', what: 'temperature', when: 'at' },
  { labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], yTitle: 'Visitors', what: 'number of visitors', when: 'on' },
  { labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'], yTitle: 'Laps run', what: 'number of laps', when: 'in' },
];

function lineGen(r) {
  const th = r.pick(LINE_THEMES);
  const labels = th.labels;
  const step = r.pick([2, 5, 10]);
  const yMax = step * 10;
  const values = labels.map(() => step * r.int(1, 10));
  const title = [th.yTitle, th.what];
  const visual = { kind: 'linegraph', values, xLabels: labels, yMax, yStep: step, yTitle: title[0] };
  const kind = r.int(0, 2);
  const i = r.int(0, labels.length - 1);
  if (kind === 0) return input(`What was the **${title[1]}** ${th.when} **${labels[i]}**?`, values[i], `Find ${labels[i]} on the bottom, go up to the dot, then across to the left: **${values[i]}**.`, { visual, hint: 'Go up from the label to the dot, then look left.' });
  if (kind === 1) {
    const [a, b] = r.sample(labels.map((_, k) => k), 2).sort((x, y) => x - y);
    return input(`How much did it **change** from **${labels[a]}** to **${labels[b]}**? (Give the difference.)`, Math.abs(values[b] - values[a]), `${Math.max(values[a], values[b])} − ${Math.min(values[a], values[b])} = **${Math.abs(values[b] - values[a])}**.`, { visual });
  }
  const diffs = values.slice(1).map((v, k) => v - values[k]);
  const best = Math.max(...diffs);
  if (best <= 0 || diffs.filter((d) => d === best).length > 1) return lineGen(r);
  const k = diffs.indexOf(best);
  const opts = labels.slice(1).map((l, q) => `${labels[q]} to ${l}`);
  return pickFrom('Between which two points did it go **up the most**?', opts, opts[k], `The steepest climb is from ${labels[k]} to ${labels[k + 1]} (up ${best}).`, { visual, hint: 'Look for the steepest uphill part of the line.' });
}

export default {
  id: 'data',
  title: 'Data',
  subtitle: 'Tables, dot plots and line graphs',
  description: 'Read and build tables, two-way tables, dot plots and line graphs to answer questions.',
  color: '#0CA678',
  lessons: [
    {
      id: 'tables',
      title: 'Reading tables',
      short: 'Facts in rows and columns',
      blurb: 'Tables organize data so it’s easy to find and compare.',
      steps: [
        learn('What’s a table?', 'A **table** puts data into **rows** (across) and **columns** (down). Each column has a heading that tells you what it means.', { visual: { kind: 'table', caption: 'Favorite fruit', head: ['Fruit', 'Students'], rows: [['Apples', 8], ['Bananas', 12], ['Grapes', 5], ['Oranges', 7]] } }),
        input('How many students chose **bananas**?', 12, 'Find Bananas, then read across: **12**.', { visual: { kind: 'table', caption: 'Favorite fruit', head: ['Fruit', 'Students'], rows: [['Apples', 8], ['Bananas', 12], ['Grapes', 5], ['Oranges', 7]] } }),
        input('How many students were asked **in all**?', 32, '8 + 12 + 5 + 7 = **32**.', { visual: { kind: 'table', caption: 'Favorite fruit', head: ['Fruit', 'Students'], rows: [['Apples', 8], ['Bananas', 12], ['Grapes', 5], ['Oranges', 7]] }, hint: 'Add all the numbers.' }),
        choice('How many **more** students chose apples than grapes?', ['3', '13', '8', '5'], 0, '8 − 5 = **3**.', { visual: { kind: 'table', caption: 'Favorite fruit', head: ['Fruit', 'Students'], rows: [['Apples', 8], ['Bananas', 12], ['Grapes', 5], ['Oranges', 7]] } }),
      ],
      practice: [tableGen],
    },
    {
      id: 'two-way',
      title: 'Two-way tables',
      short: 'Two questions at once',
      blurb: 'A two-way table sorts data in two ways at the same time.',
      steps: [
        learn('Two ways to sort', 'Students said which grade they’re in **and** how they get to school. A **two-way table** shows both!\n\nThe **Total** row and column add things up.', { visual: { kind: 'table', twoWay: true, head: ['', 'Walk', 'Bus', 'Total'], rows: [['Grade 5', 6, 9, 15], ['Grade 6', 8, 7, 15], ['Total', 14, 16, 30]] } }),
        input('How many **Grade 6** students take the **bus**?', 7, 'Go across the Grade 6 row to the Bus column: **7**.', { visual: { kind: 'table', twoWay: true, head: ['', 'Walk', 'Bus', 'Total'], rows: [['Grade 5', 6, 9, 15], ['Grade 6', 8, 7, 15], ['Total', 14, 16, 30]] } }),
        input('How many students **walk** altogether?', 14, '6 + 8 = **14**. It’s at the bottom of the Walk column.', { visual: { kind: 'table', twoWay: true, head: ['', 'Walk', 'Bus', 'Total'], rows: [['Grade 5', 6, 9, 15], ['Grade 6', 8, 7, 15], ['Total', 14, 16, 30]] } }),
        example('Find a missing number', 'The totals help you find what’s missing.', ['The Girls row says Total = 20.', 'Girls who like art: 20 − 12 = **8**.'], { visual: { kind: 'table', twoWay: true, head: ['', 'Sports', 'Art', 'Total'], rows: [['Boys', 10, 6, 16], ['Girls', 12, '[?]', 20], ['Total', 22, 14, 36]] } }),
        input('What is the missing number?', 9, 'The Swim column adds to 17, so 17 − 8 = **9**.', { visual: { kind: 'table', twoWay: true, head: ['', 'Run', 'Swim', 'Total'], rows: [['Team A', 5, 8, 13], ['Team B', 7, '[?]', 16], ['Total', 12, 17, 29]] }, hint: 'Use the total at the bottom of the Swim column.' }),
      ],
      practice: [twoWayGen],
    },
    {
      id: 'dot-plots',
      title: 'Dot plots',
      short: 'A dot for every answer',
      blurb: 'Dot plots stack one dot for each piece of data above a number line.',
      steps: [
        learn('Dots on a number line', 'A **dot plot** shows data with **one dot for each answer**, stacked above a number line.\n\nThis one shows how many pets 12 students have.', { visual: { kind: 'dotplot', min: 0, max: 5, data: [0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 4, 5], title: 'Number of pets' } }),
        input('How many students have **1** pet?', 4, 'There are **4** dots above the 1.', { visual: { kind: 'dotplot', min: 0, max: 5, data: [0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 4, 5], title: 'Number of pets' } }),
        input('How many students have **3 or more** pets?', 3, 'One dot at 3, one at 4, one at 5: **3**.', { visual: { kind: 'dotplot', min: 0, max: 5, data: [0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 4, 5], title: 'Number of pets' } }),
        learn('Most common and range', 'The value with the **tallest stack** is the most common (called the **mode**).\n\nThe **range** is how spread out the data is: biggest − smallest. Here, 5 − 0 = **5**.', { visual: { kind: 'dotplot', min: 0, max: 5, data: [0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 4, 5], title: 'Number of pets' } }),
        widget('Your turn! Make a dot plot of these quiz scores:\n\n**3, 5, 4, 5, 2, 5, 4**', { type: 'dotplot', min: 1, max: 5, data: [3, 5, 4, 5, 2, 5, 4] }, 'One dot at 2, one at 3, two at 4, three at 5.', { hint: 'Count how many times each number appears.' }),
      ],
      practice: [dotReadGen, dotBuildGen],
    },
    {
      id: 'line-graphs',
      title: 'Line graphs',
      short: 'Changes over time',
      blurb: 'Line graphs show how something changes over time.',
      steps: [
        learn('Going up, going down', 'A **line graph** shows how something **changes over time**. Time goes along the bottom. The amount goes up the side.\n\nThis graph shows how tall a bean plant grew.', { visual: { kind: 'linegraph', values: [2, 4, 7, 11, 14], xLabels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'], yMax: 16, yStep: 2, yTitle: 'Height (cm)' } }),
        input('How tall was the plant in **Week 3**?', 7, 'Go up from Week 3 to the dot, then left: **7 cm**.', { suffix: 'cm', visual: { kind: 'linegraph', values: [2, 4, 7, 11, 14], xLabels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'], yMax: 16, yStep: 2, yTitle: 'Height (cm)' } }),
        choice('Between which weeks did it grow the **most**?', ['Week 1 to 2', 'Week 2 to 3', 'Week 3 to 4', 'Week 4 to 5'], 2, 'From 7 to 11 is 4 cm, the biggest jump. That’s where the line is **steepest**.', { visual: { kind: 'linegraph', values: [2, 4, 7, 11, 14], xLabels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'], yMax: 16, yStep: 2, yTitle: 'Height (cm)' } }),
        choice('This graph shows the temperature one day. What happened after 2 pm?', ['It got warmer', 'It got cooler', 'It stayed the same'], 1, 'The line goes **down** after 2 pm, so it got cooler.', { visual: { kind: 'linegraph', values: [55, 62, 70, 74, 68, 60], xLabels: ['8 am', '10 am', '12 pm', '2 pm', '4 pm', '6 pm'], yMax: 80, yStep: 10, yTitle: 'Temperature (°F)' } }),
      ],
      practice: [lineGen],
    },
  ],
};

