import { learn, example, choice, input, multi, match, widget, mcq, pickFrom } from './helpers.js';
import { simplify } from '../lib/math.js';

const COLORS = { red: '#FA5252', blue: '#339AF0', green: '#40C057', yellow: '#FCC419', purple: '#BE4BDB' };

function likelihoodGen(r) {
  const total = r.int(6, 12);
  const red = r.pick([0, r.int(1, Math.floor(total / 3)), Math.round(total / 2), total - r.int(1, 2), total]);
  const blue = total - red;
  const p = red / total;
  const word = p === 0 ? 'Impossible' : p === 1 ? 'Certain' : p === 0.5 ? 'Even chance' : p < 0.5 ? 'Unlikely' : 'Likely';
  const items = [{ color: COLORS.red, count: red }, { color: COLORS.blue, count: blue }].filter((x) => x.count);
  return pickFrom(`A bag has **${red} red** and **${blue} blue** marbles. You pick one without looking. How likely is it to be **red**?`, ['Impossible', 'Unlikely', 'Even chance', 'Likely', 'Certain'], word,
    `${red} out of ${total} marbles are red. That makes red **${word.toLowerCase()}**.`, { visual: { kind: 'bag', items } });
}

function outcomesGen(r) {
  const kind = r.int(0, 2);
  if (kind === 0) {
    const s = r.int(3, 8);
    return input(`A spinner has **${s}** equal sections, numbered 1 to ${s}. How many possible outcomes are there?`, s, `Each section is one outcome: **${s}** outcomes.`, { visual: { kind: 'spinner', sections: Array.from({ length: s }, (_, i) => ({ label: String(i + 1), color: Object.values(COLORS)[i % 5] })) } });
  }
  const a = r.int(2, 5), b = r.int(2, 4);
  const things = r.pick([['shirts', 'pairs of pants', 'outfits'], ['kinds of bread', 'kinds of filling', 'sandwiches'], ['ice cream flavors', 'toppings', 'sundaes']]);
  return input(`You have **${a} ${things[0]}** and **${b} ${things[1]}**. How many different ${things[2]} can you make (one of each)?`, a * b, `Each of the ${a} can go with each of the ${b}: ${a} × ${b} = **${a * b}**.`, { hint: 'Multiply the number of choices.' });
}

function equalProbGen(r) {
  const kind = r.int(0, 2);
  if (kind === 0) {
    const events = [['an even number', 3], ['a number greater than 4', 2], ['a 6', 1], ['a number less than 3', 2], ['an odd number', 3], ['a number greater than 1', 5]];
    const [ev, k] = r.pick(events);
    return input(`You roll a fair 6-sided die. What is the probability of rolling **${ev}**?`, [k, 6], `${k} of the 6 outcomes work, so P = **{${k}/6}**${simplify(k, 6)[1] !== 6 ? ` = {${simplify(k, 6).join('/')}}` : ''}.`, { kind: 'fraction', visual: { kind: 'dice' }, hint: 'Count the outcomes that work. Put that over the total number of outcomes.' });
  }
  const s = r.pick([4, 5, 8, 10]);
  const t = r.int(1, s - 1);
  return input(`A spinner has **${s}** equal sections numbered 1 to ${s}. What is the probability of spinning a number **greater than ${t}**?`, [s - t, s], `${s - t} numbers are greater than ${t}, out of ${s}: P = **{${s - t}/${s}}**.`, { kind: 'fraction', hint: `List the numbers bigger than ${t}. How many are there?` });
}

function bagProbGen(r) {
  const cols = r.sample(['red', 'blue', 'green', 'yellow'], 3);
  const counts = cols.map(() => r.int(1, 6));
  const total = counts.reduce((a, b) => a + b, 0);
  const i = r.int(0, 2);
  const kind = r.int(0, 1);
  const visual = { kind: 'bag', items: cols.map((c, k) => ({ color: COLORS[c], count: counts[k] })) };
  if (kind === 0) {
    return input(`A bag has ${cols.map((c, k) => `**${counts[k]} ${c}**`).join(', ')} marbles. What is the probability of picking **${cols[i]}**?`, [counts[i], total], `${counts[i]} ${cols[i]} out of ${total} marbles: P = **{${counts[i]}/${total}}**.`, { kind: 'fraction', visual, hint: 'Probability = number of that color ÷ total number of marbles.' });
  }
  if (new Set(counts).size < 3) return bagProbGen(r);
  const most = cols[counts.indexOf(Math.max(...counts))];
  return mcq(r, `A bag has ${cols.map((c, k) => `**${counts[k]} ${c}**`).join(', ')} marbles. Which color are you **most likely** to pick?`, most, cols.filter((c) => c !== most), `There are more ${most} marbles than any other color, so ${most} is most likely.`, { visual, count: 3 });
}

function pctProbGen(r) {
  const [a, b, d, p] = r.pick([[1, 2, 0.5, 50], [1, 4, 0.25, 25], [3, 4, 0.75, 75], [1, 5, 0.2, 20], [2, 5, 0.4, 40], [1, 10, 0.1, 10], [3, 10, 0.3, 30], [4, 5, 0.8, 80]]);
  if (r.chance(0.5)) return input(`The probability of an event is **{${a}/${b}}**. Write it as a **percent**.`, p, `{${a}/${b}} = {${p}/100} = **${p}%**.`, { suffix: '%' });
  return input(`The probability of an event is **${p}%**. Write it as a **decimal**.`, d, `${p}% = {${p}/100} = **${d}**.`);
}

export default {
  id: 'probability',
  title: 'Probability',
  subtitle: 'Chance, outcomes, fair and unfair games',
  description: 'How likely is it? Describe chance with words and numbers, count outcomes, and spot unfair games.',
  color: '#D6336C',
  lessons: [
    {
      id: 'chance',
      title: 'What is probability?',
      short: 'Impossible to certain',
      blurb: 'Probability tells how likely something is to happen.',
      steps: [
        learn('How likely?', '**Probability** is how likely something is to happen. We can describe it with words on a scale:', { visual: { kind: 'chance' } }),
        choice('“The sun will rise tomorrow.” How likely is that?', ['Impossible', 'Unlikely', 'Even chance', 'Certain'], 3, 'It happens every day: **certain**.'),
        choice('“You roll a **7** on a normal 6-sided die.”', ['Impossible', 'Unlikely', 'Likely', 'Certain'], 0, 'A normal die only has 1 to 6. Rolling a 7 is **impossible**.'),
        choice('“You flip a coin and get **heads**.”', ['Unlikely', 'Even chance', 'Likely', 'Certain'], 1, 'Heads and tails are equally likely: an **even chance**.'),
        widget('Sort each event.', { type: 'bins', bins: ['Impossible', 'Unlikely', 'Likely', 'Certain'], items: [
          ['A cat will fly to the moon', 0], ['It will snow in July in Florida', 1], ['You’ll eat something today', 2], ['Tuesday comes after Monday', 3], ['Picking red from a bag of 9 red, 1 blue', 2], ['Picking blue from a bag of 9 red, 1 blue', 1],
        ].map(([label, bin]) => ({ label, bin })) }, 'Impossible: never. Unlikely: probably not. Likely: probably. Certain: always.'),
        learn('Probability as a number', 'We can also use numbers from **0** to **1**:\n\n**0** = impossible\n**{1/2}** = even chance\n**1** = certain', { visual: { kind: 'chance', marks: [[0, '0'], [0.5, '1/2'], [1, '1']] } }),
      ],
      practice: [likelihoodGen],
    },
    {
      id: 'outcomes',
      title: 'Outcomes',
      short: 'All the things that can happen',
      blurb: 'An outcome is one possible result. List them all!',
      steps: [
        learn('What can happen?', 'An **outcome** is one possible result.\n\nA coin has **2** outcomes: heads or tails.\nA die has **6** outcomes: 1, 2, 3, 4, 5, 6.', { visual: [{ kind: 'coins' }, { kind: 'dice' }] }),
        input('How many possible outcomes does this spinner have?', 5, 'Five sections → **5** outcomes.', { visual: { kind: 'spinner', sections: ['A', 'B', 'C', 'D', 'E'].map((l, i) => ({ label: l, color: Object.values(COLORS)[i] })) } }),
        multi('You roll a normal die. Select **all** the possible outcomes.', ['1', '2', '7', '3', '0', '6', '4'], [0, 1, 3, 5, 6], 'A die can land on 1 to 6. 0 and 7 are not possible.'),
        example('Two things at once', 'You flip a coin **and** roll a die. How many outcomes?', ['Heads can go with 1, 2, 3, 4, 5 or 6 → 6 outcomes.', 'Tails can go with 1, 2, 3, 4, 5 or 6 → 6 more.', 'Total: 2 × 6 = **12** outcomes.']),
        input('You have **3** shirts and **2** pairs of shorts. How many different outfits can you make?', 6, '3 × 2 = **6** outfits.', { hint: 'Each shirt can go with each pair of shorts.' }),
      ],
      practice: [outcomesGen],
    },
    {
      id: 'equally',
      title: 'Equally likely outcomes',
      short: 'Fair chances',
      blurb: 'When every outcome has the same chance, probability is easy to find.',
      steps: [
        learn('Fair means equal', 'On a **fair** coin or die, every outcome has the **same chance**.\n\nProbability = **ways it can happen** ÷ **total outcomes**\n\nP(rolling a 4) = {1/6}', { visual: { kind: 'dice' } }),
        learn('Try it: spin!', 'This spinner has 4 equal parts. Each color should come up about **{1/4}** of the time. Spin it a bunch of times and watch the tally!', { visual: { kind: 'spinner', interactive: true, sections: [{ label: '', name: 'Red', color: COLORS.red }, { label: '', name: 'Blue', color: COLORS.blue }, { label: '', name: 'Green', color: COLORS.green }, { label: '', name: 'Yellow', color: COLORS.yellow }] } }),
        input('You roll a fair die. What is the probability of rolling an **even** number?', [3, 6], 'Even numbers: 2, 4, 6. That’s 3 out of 6: **{3/6}** = {1/2}.', { kind: 'fraction', hint: 'Which numbers on a die are even?' }),
        input('A spinner has **8** equal sections numbered 1 to 8. What is the probability of spinning a number **greater than 5**?', [3, 8], '6, 7 and 8 work: **{3/8}**.', { kind: 'fraction' }),
        choice('Which spinner is **fair** (all colors equally likely)?', [
          { visual: { kind: 'spinner', sections: [{ color: COLORS.red, weight: 2 }, { color: COLORS.blue }, { color: COLORS.green }] } },
          { visual: { kind: 'spinner', sections: [{ color: COLORS.red }, { color: COLORS.blue }, { color: COLORS.green }] } },
          { visual: { kind: 'spinner', sections: [{ color: COLORS.red, weight: 3 }, { color: COLORS.blue }] } },
        ], 1, 'The middle spinner has three **equal** sections, so each color has a {1/3} chance.'),
      ],
      practice: [equalProbGen],
    },
    {
      id: 'unequal',
      title: 'Unequal chances',
      short: 'Some outcomes are more likely',
      blurb: 'When there’s more of something, it’s more likely to be picked.',
      steps: [
        learn('More means more likely', 'This bag has **6 red**, **2 blue** and **1 green** marble. Red is the most likely to be picked, because there are more of them.', { visual: { kind: 'bag', items: [{ color: COLORS.red, count: 6 }, { color: COLORS.blue, count: 2 }, { color: COLORS.green, count: 1 }] } }),
        input('What is the probability of picking **blue** from that bag?', [2, 9], '2 blue out of 9 marbles: **{2/9}**.', { kind: 'fraction', visual: { kind: 'bag', items: [{ color: COLORS.red, count: 6 }, { color: COLORS.blue, count: 2 }, { color: COLORS.green, count: 1 }] }, hint: 'How many marbles are there in all?' }),
        learn('Spin an unfair spinner', 'Red takes up **half** of this spinner. Blue and yellow each take a **quarter**. Spin it and see which comes up most!', { visual: { kind: 'spinner', interactive: true, sections: [{ name: 'Red', color: COLORS.red, weight: 2 }, { name: 'Blue', color: COLORS.blue }, { name: 'Yellow', color: COLORS.yellow }] } }),
        choice('On which spinner are you **most likely** to land on **blue**?', [
          { visual: { kind: 'spinner', sections: [{ color: COLORS.blue }, { color: COLORS.red, weight: 3 }] } },
          { visual: { kind: 'spinner', sections: [{ color: COLORS.blue, weight: 3 }, { color: COLORS.red }] } },
          { visual: { kind: 'spinner', sections: [{ color: COLORS.blue }, { color: COLORS.red }] } },
        ], 1, 'In the middle spinner, blue covers {3/4} of the circle, the biggest share.'),
        choice('A game: you win if a die lands on **1 or 2**. Your friend wins on **3, 4, 5 or 6**. Is the game fair?', ['Yes', 'No, you are more likely to win', 'No, your friend is more likely to win'], 2, 'You have 2 winning outcomes, your friend has 4. Your friend is twice as likely to win!'),
      ],
      practice: [bagProbGen],
    },
    {
      id: 'fdp',
      title: 'Probability as fractions, decimals and percents',
      short: '0 to 1, or 0% to 100%',
      blurb: 'Probability can be written as a fraction, a decimal or a percent.',
      steps: [
        learn('Three ways', 'The chance of picking a red marble from 1 red and 3 blue:\n\n{1/4} = **0.25** = **25%**\n\nWeather reports use percents: “a 70% chance of rain.”', { visual: { kind: 'bag', items: [{ color: COLORS.red, count: 1 }, { color: COLORS.blue, count: 3 }] } }),
        input('What is the probability of a coin landing on heads, as a **decimal**?', 0.5, '{1/2} = **0.5**.'),
        input('A bag has **3 red** and **1 blue** marble. What is the probability of red, as a **percent**?', 75, '{3/4} = **75%**.', { suffix: '%', visual: { kind: 'bag', items: [{ color: COLORS.red, count: 3 }, { color: COLORS.blue, count: 1 }] } }),
        match('Match each probability to the same amount.', [['{1/2}', '50%'], ['{1/10}', '10%'], ['{4/5}', '0.8'], ['1', '100%']], '{1/2} = 50%, {1/10} = 10%, {4/5} = 0.8, 1 = 100% (certain).'),
        choice('The weather report says there’s an **80%** chance of rain. Should you bring an umbrella?', ['No, rain is unlikely', 'Yes, rain is likely', 'It’s impossible to say'], 1, '80% is close to 100%, so rain is **likely**.'),
      ],
      practice: [pctProbGen, likelihoodGen],
    },
  ],
};
