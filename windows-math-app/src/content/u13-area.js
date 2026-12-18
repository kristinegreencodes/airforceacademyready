import { learn, example, choice, input, widget, mcq, LEN_UNITS } from './helpers.js';
import { factorPairs } from '../lib/math.js';

function randomShape(r) {
  const rows = r.int(3, 5), cols = r.int(4, 7);
  let cells;
  let count = 0;
  do {
    cells = [];
    count = 0;
    for (let i = 0; i < rows; i++) {
      const start = r.int(0, 2), end = r.int(Math.max(start + 1, cols - 3), cols);
      let line = '';
      for (let j = 0; j < cols; j++) { const on = j >= start && j < end; line += on ? '#' : '.'; if (on) count++; }
      cells.push(line);
    }
  } while (count < 6);
  return { cells, count };
}

function countGen(r) {
  const { cells, count } = randomShape(r);
  return input('Each square is **1 square unit**. What is the **area** of the shaded shape?', count, `Count the shaded squares: **${count} square units**.`, { suffix: 'sq. units', visual: { kind: 'gridshape', cells }, hint: 'Count row by row so you don’t miss any.' });
}

function drawGen(r) {
  const area = r.pick([6, 8, 10, 12, 15, 16, 18, 20, 24]);
  const pairs = factorPairs(area).filter(([a, b]) => a <= 8 && b <= 10 && a > 1);
  if (r.chance(0.5) && pairs.length) {
    return widget(`Draw a rectangle with an area of **${area} square units**.`, { type: 'grid', rows: 8, cols: 10, area, notLine: true }, `Any rectangle with ${area} squares works, like ${pairs.map(([a, b]) => `${a} × ${b}`).join(' or ')}.`, { hint: 'Think: which two numbers multiply to make ' + area + '?' });
  }
  const w = r.int(2, 7), hgt = r.int(2, 6);
  return widget(`Draw a rectangle that is **${w} units wide** and **${hgt} units tall**. Then look at its area.`, { type: 'grid', rows: 8, cols: 10, width: w, height: hgt }, `${w} × ${hgt} = ${w * hgt} square units.`);
}

function rectGen(r) {
  const U = r.pick(LEN_UNITS), unit = U.ab, name = U.name;
  const w = r.int(3, 15), hgt = r.int(2, 12);
  const kind = r.int(0, 3);
  const vis = { kind: 'rect', w, h: hgt, unit };
  if (kind === 0) return input('What is the **area** of the rectangle?', w * hgt, `Area = length × width = ${w} × ${hgt} = **${w * hgt} square ${name}**.`, { suffix: `sq. ${unit}`, visual: vis, hint: 'Multiply length × width.' });
  if (kind === 1) return input('What is the **perimeter** of the rectangle?', 2 * (w + hgt), `Perimeter = all the way around: ${w} + ${hgt} + ${w} + ${hgt} = **${2 * (w + hgt)} ${name}**.`, { suffix: unit, visual: vis, hint: 'Add all four sides.' });
  if (kind === 2) {
    const s = r.int(2, 12);
    return input(`A square has sides of **${s} ${name}**. What is its area?`, s * s, `${s} × ${s} = **${s * s} square ${name}**.`, { suffix: `sq. ${unit}`, visual: { kind: 'rect', w: s, h: s, unit } });
  }
  return input(`A rectangle has an area of **${w * hgt} square ${name}**. One side is **${w} ${name}**. How long is the other side?`, hgt, `${w * hgt} ÷ ${w} = **${hgt} ${name}**.`, { suffix: unit, visual: { kind: 'rect', w, h: hgt, unit, hLabel: '?' }, hint: 'Area ÷ the side you know.' });
}

function compositeGen(r) {
  // L-shape: big rectangle W×H minus a corner rectangle
  const W = r.int(6, 10), H = r.int(5, 8);
  const cw = r.int(2, W - 3), ch = r.int(2, H - 2);
  const area = W * H - cw * ch;
  const cells = [];
  for (let i = 0; i < H; i++) {
    let line = '';
    for (let j = 0; j < W; j++) line += i < ch && j >= W - cw ? '.' : '#';
    cells.push(line);
  }
  return input('What is the area of this shape? (Each square is 1 square unit.)', area, `Split it into rectangles: ${W - cw} × ${ch} = ${(W - cw) * ch} and ${W} × ${H - ch} = ${W * (H - ch)}. Total: **${area}**.`, { suffix: 'sq. units', visual: { kind: 'gridshape', cells, cell: 28 }, hint: 'Split the shape into two rectangles and add their areas.' });
}

function triGen(r) {
  const U = r.pick(LEN_UNITS), unit = U.ab, name = U.name;
  let b = r.int(3, 14), hgt = r.int(2, 12);
  if ((b * hgt) % 2) b += 1;
  const shape = r.pick(['right', 'acute', 'obtuse']);
  if (r.chance(0.75)) return input('What is the area of the triangle?', (b * hgt) / 2, `Area = {1/2} × base × height = {1/2} × ${b} × ${hgt} = **${(b * hgt) / 2} square ${name}**.`, { suffix: `sq. ${unit}`, visual: { kind: 'trianglearea', base: b, height: hgt, unit, shape }, hint: 'Multiply base × height, then take half.' });
  return mcq(r, `A triangle has base **${b} ${name}** and height **${hgt} ${name}**. Which shows how to find its area?`, `${b} × ${hgt} ÷ 2`, [`${b} × ${hgt}`, `${b} + ${hgt}`, `${b} × ${hgt} × 2`], 'A triangle is half of a rectangle, so multiply base × height, then divide by 2.');
}

export default {
  id: 'area',
  title: 'Area',
  subtitle: 'Square units, rectangles, triangles',
  description: 'Measure the space inside shapes: count squares, use length × width, and find the area of triangles.',
  color: '#C2255C',
  lessons: [
    {
      id: 'square-units',
      title: 'Square units',
      short: 'Count the squares',
      blurb: 'Area is how many squares it takes to cover a shape.',
      steps: [
        learn('What is area?', '**Area** is the amount of space **inside** a flat shape.\n\nWe measure it in **square units**: how many little squares cover it. This shape covers **10** squares, so its area is 10 square units.', { visual: { kind: 'gridshape', cells: ['##...', '####.', '####.'] } }),
        input('What is the area of this shape?', 9, 'Count the squares: 4 + 3 + 2 = **9 square units**.', { suffix: 'sq. units', visual: { kind: 'gridshape', cells: ['####', '.###', '..##'] }, hint: 'Count row by row.' }),
        learn('Square units have names', 'If each square is 1 cm on each side, it’s **1 square centimeter** (1 sq. cm or 1 cm²).\n\nOther square units: square inches (in.²), square feet (ft²), square meters (m²).', { tip: 'Length uses plain units (cm). Area uses **square** units (cm²).' }),
        widget('Sort each measurement.', { type: 'bins', bins: ['Length', 'Area'], items: [['12 cm', 0], ['30 square feet', 1], ['5 m²', 1], ['8 inches', 0], ['40 sq. units', 1], ['3 miles', 0]].map(([label, bin]) => ({ label, bin })) }, 'If it says “square” or ², it’s an area!'),
        widget('Draw a rectangle with an area of **12 square units**.', { type: 'grid', rows: 8, cols: 10, area: 12 }, '3 × 4, 2 × 6, or 1 × 12: they all cover 12 squares!', { hint: 'Drag across the grid. Watch the number of squares.' }),
      ],
      practice: [countGen, drawGen],
    },
    {
      id: 'rectangles',
      title: 'Area of rectangles',
      short: 'Length × width',
      blurb: 'No need to count every square: multiply length × width!',
      steps: [
        learn('A shortcut', 'This rectangle has **3 rows** of **5 squares**. Instead of counting, multiply!\n\n**Area = length × width**\n5 × 3 = **15 square units**', { visual: { kind: 'rect', w: 5, h: 3, grid: true } }),
        input('What is the area of this rectangle?', 48, '8 × 6 = **48 square cm**.', { suffix: 'sq. cm', visual: { kind: 'rect', w: 8, h: 6, unit: 'cm' } }),
        learn('Area vs. perimeter', '**Area** is the space **inside**: length × width.\n**Perimeter** is the distance **around** the outside: add all the sides.\n\nFor a 5 × 3 rectangle: area = 15 square units, perimeter = 5 + 3 + 5 + 3 = **16 units**.', { visual: { kind: 'rect', w: 5, h: 3, grid: true } }),
        input('What is the **perimeter** of a rectangle that is 7 m long and 4 m wide?', 22, '7 + 4 + 7 + 4 = **22 m**.', { suffix: 'm', visual: { kind: 'rect', w: 7, h: 4, unit: 'm' } }),
        input('A square has sides of **9 ft**. What is its **area**?', 81, '9 × 9 = **81 square feet**.', { suffix: 'sq. ft' }),
        input('A rug has an area of **24 square feet**. It is **6 feet** long. How wide is it?', 4, '24 ÷ 6 = **4 feet**.', { suffix: 'ft', visual: { kind: 'rect', w: 6, h: 4, unit: 'ft', hLabel: '?' }, hint: 'What times 6 makes 24?' }),
      ],
      practice: [rectGen],
    },
    {
      id: 'composite',
      title: 'Shapes made of rectangles',
      short: 'Split and add',
      blurb: 'Split a bigger shape into rectangles, then add the areas.',
      steps: [
        learn('Split it up', 'This L-shaped room isn’t a rectangle. But we can **split** it into two rectangles!', { visual: { kind: 'gridshape', cells: ['###...', '###...', '######', '######'], cell: 34 } }),
        example('Find the area', null, ['Top part: 3 wide × 2 tall = **6**', 'Bottom part: 6 wide × 2 tall = **12**', 'Total: 6 + 12 = **18 square units**'], { visual: { kind: 'gridshape', cells: ['###...', '###...', '######', '######'], cell: 34 } }),
        input('What is the area of this shape?', 20, 'Left part: 2 × 5 = 10. Right part: 5 × 2 = 10. Total: **20 square units**.', { suffix: 'sq. units', visual: { kind: 'gridshape', cells: ['##.....', '##.....', '##.....', '#######', '#######'], cell: 30 }, hint: 'Split it into two rectangles.' }),
      ],
      practice: [compositeGen],
    },
    {
      id: 'triangles',
      title: 'Area of triangles',
      short: 'Half of a rectangle',
      blurb: 'A triangle is exactly half of a rectangle, so its area is ½ × base × height.',
      steps: [
        learn('Half a rectangle', 'Cut a rectangle along its diagonal and you get **two equal triangles**. So a triangle’s area is **half** of the rectangle’s.', { visual: { kind: 'trianglearea', base: 6, height: 4, shape: 'right' } }),
        learn('The formula', '**Area = {1/2} × base × height**\n\nThe **height** is the straight-up distance from the base to the top point (the dashed line), not the slanted side.', { visual: { kind: 'trianglearea', base: 8, height: 5, unit: 'cm', shape: 'acute' } }),
        example('Use the formula', 'Base 8 cm, height 5 cm.', ['Multiply base × height: 8 × 5 = 40', 'Take half: 40 ÷ 2 = **20 square cm**']),
        input('What is the area of this triangle?', 21, '{1/2} × 7 × 6 = 42 ÷ 2 = **21 square m**.', { suffix: 'sq. m', visual: { kind: 'trianglearea', base: 7, height: 6, unit: 'm', shape: 'right' } }),
        input('What is the area of this triangle?', 30, '{1/2} × 10 × 6 = **30 square in.** Even when the top leans out, the height is the straight-up distance.', { suffix: 'sq. in.', visual: { kind: 'trianglearea', base: 10, height: 6, unit: 'in.', shape: 'obtuse' } }),
        choice('A triangle and a rectangle have the **same base and height**. How do their areas compare?', ['They are the same', 'The triangle is half as big', 'The triangle is twice as big'], 1, 'A triangle is half of the matching rectangle.'),
      ],
      practice: [triGen],
    },
  ],
};

