import { learn, example, choice, input, widget, mcq, LEN_UNITS } from './helpers.js';

function countCubesGen(r) {
  const l = r.int(2, 4), w = r.int(1, 3), hgt = r.int(1, 3);
  return input('Each cube is **1 cubic unit**. How many cubes make this box? (Count the hidden ones too!)', l * w * hgt, `${l} × ${w} = ${l * w} cubes in each layer, and there ${hgt === 1 ? 'is 1 layer' : `are ${hgt} layers`}: **${l * w * hgt} cubic units**.`, { suffix: 'cubes', visual: { kind: 'cubes', l, w, h: hgt }, hint: 'Count the cubes on the bottom layer, then multiply by the number of layers.' });
}

function unitsGen(r) {
  const qs = [
    () => mcq(r, 'Which unit could measure **volume**?', 'cubic centimeters', ['centimeters', 'square centimeters', 'kilograms'], 'Volume uses **cubic** units, like cm³.'),
    () => mcq(r, 'Which is the best unit for the volume of a **shoebox**?', 'cubic inches', ['cubic miles', 'square inches', 'inches'], 'A shoebox is small enough for **cubic inches**.'),
    () => mcq(r, 'Which is the best unit for the volume of a **swimming pool**?', 'cubic meters', ['cubic centimeters', 'square meters', 'meters'], 'A pool is big, so **cubic meters** work well.'),
    () => mcq(r, 'What does **cm³** mean?', 'cubic centimeters', ['square centimeters', 'centimeters', '3 centimeters'], 'The little ³ means **cubic**: a cube 1 cm on each edge.'),
    () => mcq(r, 'What does **15 ft²** measure?', 'area', ['length', 'volume', 'weight'], '**Square** units (ft²) measure **area**.'),
    () => mcq(r, 'What does **15 ft³** measure?', 'volume', ['length', 'area', 'weight'], '**Cubic** units (ft³) measure **volume**.'),
  ];
  return r.pick(qs)();
}

function formulaGen(r) {
  const U = r.pick(LEN_UNITS), unit = U.ab, name = U.name;
  const l = r.int(2, 10), w = r.int(2, 6), hgt = r.int(2, 8);
  const kind = r.int(0, 2);
  if (kind === 0) return input(`A box is **${l} ${name}** long, **${w} ${name}** wide and **${hgt} ${name}** tall. What is its volume?`, l * w * hgt, `V = l × w × h = ${l} × ${w} × ${hgt} = **${l * w * hgt} cubic ${name}**.`, { suffix: `${unit}³`, visual: { kind: 'cubes', l, w, h: hgt, labels: true, unit }, hint: 'Multiply all three: length × width × height.' });
  if (kind === 1) {
    const s = r.int(2, 6);
    return input(`A cube has edges of **${s} ${name}**. What is its volume?`, s * s * s, `${s} × ${s} × ${s} = **${s ** 3} cubic ${name}**.`, { suffix: `${unit}³`, visual: { kind: 'cubes', l: s, w: s, h: s } });
  }
  return input(`A box has a volume of **${l * w * hgt} ${unit}³**. It is **${l} ${name}** long and **${w} ${name}** wide. How tall is it?`, hgt, `Bottom layer: ${l} × ${w} = ${l * w}. Then ${l * w * hgt} ÷ ${l * w} = **${hgt} ${name}**.`, { suffix: unit, hint: 'Find length × width first, then divide the volume by that.' });
}

export default {
  id: 'volume',
  title: 'Volume',
  subtitle: 'Unit cubes and l × w × h',
  description: 'Find how much space is inside a box by counting cubes and using length × width × height.',
  color: '#0B7285',
  lessons: [
    {
      id: 'cubes',
      title: 'Unit cubes',
      short: 'Fill it with cubes',
      blurb: 'Volume is how many cubes fit inside a 3-D shape.',
      steps: [
        learn('What is volume?', '**Volume** is the amount of space **inside** a 3-D object.\n\nWe measure it by counting how many **unit cubes** fill it up. Each cube is **1 cubic unit**.', { visual: { kind: 'cubes', l: 1, w: 1, h: 1, size: 60 } }),
        learn('Layer by layer', 'This box has **3 × 2 = 6** cubes in each layer, and **2 layers**.\n\n6 + 6 = **12 cubic units**.', { visual: { kind: 'cubes', l: 3, w: 2, h: 2 } }),
        input('How many cubes make this box?', 24, 'Bottom layer: 4 × 2 = 8. Three layers: 8 × 3 = **24 cubes**.', { suffix: 'cubes', visual: { kind: 'cubes', l: 4, w: 2, h: 3 }, hint: 'Some cubes are hidden! Count the bottom layer, then multiply by the layers.' }),
        learn('Build your own box', 'Move the sliders to build different boxes. Watch how the number of cubes changes!', { visual: { kind: 'cubes', interactive: true, l: 3, w: 2, h: 2, max: 5 } }),
        choice('Which box holds **more** cubes: 2 × 3 × 4 or 3 × 3 × 3?', ['2 × 3 × 4', '3 × 3 × 3', 'They hold the same'], 1, '2 × 3 × 4 = 24, but 3 × 3 × 3 = **27**.'),
      ],
      practice: [countCubesGen],
    },
    {
      id: 'cubic-units',
      title: 'Cubic units',
      short: 'cm³, in.³, ft³, m³',
      blurb: 'Volume is measured in cubic units, like cubic centimeters.',
      steps: [
        learn('Cubic units', 'A cube that is **1 cm** on every edge has a volume of **1 cubic centimeter** (1 cm³).\n\nOther cubic units: cubic inches (in.³), cubic feet (ft³), cubic meters (m³).', { visual: { kind: 'cubes', l: 1, w: 1, h: 1, labels: [1, 1, 1], unit: 'cm' } }),
        learn('Length, area, volume', '**Length** (1-D): cm, ft\n**Area** (2-D, flat): cm², ft²\n**Volume** (3-D, space inside): cm³, ft³', { tip: 'The little number tells how many directions you measure: ² for 2, ³ for 3.' }),
        widget('Sort each measurement.', { type: 'bins', bins: ['Length', 'Area', 'Volume'], items: [['6 cm', 0], ['20 m²', 1], ['8 ft³', 2], ['12 in.', 0], ['30 cubic cm', 2], ['9 square feet', 1]].map(([label, bin]) => ({ label, bin })) }, 'Plain units = length, square units = area, cubic units = volume.'),
        choice('Which would you use **cubic feet** to measure?', ['How long a hallway is', 'How much air is in a room', 'How much carpet covers a floor'], 1, 'Air fills the **space** inside a room, so that’s volume: cubic feet.'),
      ],
      practice: [unitsGen],
    },
    {
      id: 'formula',
      title: 'Volume = l × w × h',
      short: 'The box formula',
      blurb: 'Multiply length × width × height to find the volume of a box.',
      steps: [
        learn('A quick formula', 'Length × width tells how many cubes are in **one layer**. Height tells **how many layers**.\n\n**V = length × width × height**', { visual: { kind: 'cubes', l: 4, w: 3, h: 2, labels: [4, 3, 2] } }),
        example('Use the formula', 'A box is 5 cm long, 4 cm wide and 3 cm tall.', ['One layer: 5 × 4 = 20 cubes', 'Three layers: 20 × 3 = **60 cm³**']),
        input('What is the volume of this box?', 72, '6 × 3 × 4 = 18 × 4 = **72 cubic inches**.', { suffix: 'in.³', visual: { kind: 'cubes', l: 6, w: 3, h: 4, labels: [6, 3, 4], unit: 'in.' } }),
        input('A fish tank is **10 in.** long, **5 in.** wide and **8 in.** tall. What is its volume?', 400, '10 × 5 × 8 = 50 × 8 = **400 cubic inches**.', { suffix: 'in.³', hint: 'Multiply all three numbers.' }),
        input('A box has a volume of **60 cm³**. Its bottom is **5 cm × 3 cm**. How tall is it?', 4, '5 × 3 = 15 cubes per layer. 60 ÷ 15 = **4 cm** tall.', { suffix: 'cm', hint: 'How many cubes fit in one layer?' }),
      ],
      practice: [formulaGen, countCubesGen],
    },
  ],
};
