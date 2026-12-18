import { learn, choice, input, multi, match, widget, mcq, pickFrom } from './helpers.js';

const POLY = [['triangle', 3], ['quadrilateral', 4], ['pentagon', 5], ['hexagon', 6], ['heptagon', 7], ['octagon', 8]];
const POLY_SHAPE = { triangle: 'triangle', quadrilateral: 'trapezoid', pentagon: 'pentagon', hexagon: 'hexagon', heptagon: 'heptagon', octagon: 'octagon' };

function polygonGen(r) {
  const [name, sides] = r.pick(POLY);
  if (r.chance(0.5)) {
    return mcq(r, 'What is the name of this polygon?', name, POLY.map((p) => p[0]).filter((x) => x !== name), `It has **${sides}** sides, so it’s a **${name}**.`, { visual: { kind: 'shapes', items: [POLY_SHAPE[name]] }, hint: 'Count the sides.' });
  }
  return input(`How many sides does ${/^[aeiou]/.test(name) ? 'an' : 'a'} **${name}** have?`, sides, `${/^[aeiou]/.test(name) ? 'An' : 'A'} ${name} has **${sides}** sides.`, { hint: 'tri = 3, quad = 4, penta = 5, hexa = 6, hepta = 7, octa = 8' });
}

const QUAD_FACTS = [
  ['square', 'It has 4 equal sides and 4 right angles.'],
  ['rectangle', 'It has 4 right angles, and opposite sides are equal.'],
  ['rhombus', 'It has 4 equal sides, but no right angles.'],
  ['parallelogram', 'It has 2 pairs of parallel sides.'],
  ['trapezoid', 'It has exactly 1 pair of parallel sides.'],
  ['kite', 'It has 2 pairs of equal sides that are next to each other.'],
];
function quadGen(r) {
  const [name, fact] = r.pick(QUAD_FACTS);
  if (r.chance(0.5)) return mcq(r, 'Which quadrilateral is this?', name, QUAD_FACTS.map((q) => q[0]).filter((x) => x !== name), `${fact} It’s a **${name}**.`, { visual: { kind: 'shapes', items: [{ name, marks: true }] } });
  return mcq(r, `Which quadrilateral is described?\n\n“${fact}”`, name, QUAD_FACTS.map((q) => q[0]).filter((x) => x !== name), `That describes a **${name}**.`);
}

const LINE_TYPES = [['parallel', 'parallel lines'], ['perpendicular', 'perpendicular lines'], ['intersecting', 'intersecting lines'], ['line', 'a line'], ['ray', 'a ray'], ['segment', 'a line segment']];
function linesGen(r) {
  const [type, name] = r.pick(LINE_TYPES);
  return mcq(r, 'What does the picture show?', name, LINE_TYPES.map((l) => l[1]).filter((x) => x !== name), {
    parallel: 'The lines never meet. They stay the same distance apart: **parallel**.',
    perpendicular: 'The lines cross and make a square corner (right angle): **perpendicular**.',
    intersecting: 'The lines cross, but not at a square corner: **intersecting**.',
    line: 'Arrows on both ends mean it goes on forever both ways: **a line**.',
    ray: 'One endpoint and one arrow: **a ray**.',
    segment: 'Two endpoints, no arrows: **a line segment**.',
  }[type], { visual: { kind: 'lines', items: [type] } });
}

function triangleGen(r) {
  if (r.chance(0.5)) {
    const t = r.pick(['equilateral', 'isosceles', 'scalene']);
    return pickFrom('Look at the tick marks. What kind of triangle is this?', ['equilateral', 'isosceles', 'scalene'], t, {
      equilateral: 'All 3 sides have the same mark, so all 3 are equal: **equilateral**.',
      isosceles: 'Two sides have the same mark: **isosceles**.',
      scalene: 'Every side has a different mark, so no sides are equal: **scalene**.',
    }[t], { visual: { kind: 'triangles', items: [t] } });
  }
  const t = r.pick(['right', 'acute', 'obtuse']);
  return pickFrom('What kind of angles does this triangle have?', ['right', 'acute', 'obtuse'], t, {
    right: 'It has one square corner: a **right** triangle.',
    acute: 'All three angles are smaller than a square corner: **acute**.',
    obtuse: 'One angle is wider than a square corner: **obtuse**.',
  }[t], { visual: { kind: 'triangles', items: [t] } });
}

export default {
  id: 'shapes',
  title: 'Shapes',
  subtitle: 'Polygons, lines and triangles',
  description: 'Name polygons and quadrilaterals, spot parallel and perpendicular lines, and sort triangles.',
  color: '#5C940D',
  lessons: [
    {
      id: 'polygons',
      title: 'Polygons',
      short: 'Shapes with straight sides',
      blurb: 'A polygon is a closed shape made of straight sides. Its name tells how many sides it has.',
      steps: [
        learn('What is a polygon?', 'A **polygon** is a flat, closed shape with **straight sides**.\n\nA circle is **not** a polygon (it’s curved). A shape with a gap is not a polygon either.', { visual: { kind: 'shapes', items: [{ name: 'pentagon', label: 'polygon ✅' }, { name: 'circle', label: 'not a polygon ❌' }] } }),
        learn('Names count sides', '**tri**angle: 3 · **quad**rilateral: 4 · **penta**gon: 5\n**hexa**gon: 6 · **hepta**gon: 7 · **octa**gon: 8', { visual: { kind: 'shapes', size: 92, items: [{ name: 'triangle', label: '3' }, { name: 'square', label: '4' }, { name: 'pentagon', label: '5' }, { name: 'hexagon', label: '6' }, { name: 'heptagon', label: '7' }, { name: 'octagon', label: '8' }] } }),
        choice('A stop sign has **8** sides. What shape is it?', ['hexagon', 'pentagon', 'octagon', 'heptagon'], 2, '**Octa** means 8, like an **octo**pus with 8 arms. 🐙'),
        multi('Select **all** the polygons.', ['triangle', 'circle', 'hexagon', 'oval', 'square'], [0, 2, 4], 'Triangles, hexagons and squares have straight sides. Circles and ovals are curved.'),
        input('How many sides does a **hexagon** have?', 6, '**Hexa** means 6. Honeycomb cells are hexagons!'),
      ],
      practice: [polygonGen],
    },
    {
      id: 'quadrilaterals',
      title: 'Quadrilaterals',
      short: 'Squares, rhombuses, trapezoids…',
      blurb: 'Quadrilaterals have 4 sides, but they come in lots of types.',
      steps: [
        learn('Four sides, many types', 'Every **quadrilateral** has 4 sides. Here’s the family:', { visual: { kind: 'shapes', size: 100, items: [{ name: 'square', marks: true, label: 'square' }, { name: 'rectangle', marks: true, label: 'rectangle' }, { name: 'rhombus', label: 'rhombus' }, { name: 'parallelogram', label: 'parallelogram' }, { name: 'trapezoid', label: 'trapezoid' }, { name: 'kite', label: 'kite' }] } }),
        learn('What makes each one special', '**Square:** 4 equal sides, 4 right angles\n**Rectangle:** 4 right angles\n**Rhombus:** 4 equal sides\n**Parallelogram:** 2 pairs of parallel sides\n**Trapezoid:** exactly 1 pair of parallel sides\n**Kite:** 2 pairs of equal sides next to each other', { tip: 'A square is a special rectangle **and** a special rhombus. It has everything!' }),
        choice('Which shape has 4 equal sides but **no** right angles?', ['square', 'rhombus', 'rectangle', 'trapezoid'], 1, 'A **rhombus** looks like a tilted square: 4 equal sides, no square corners.'),
        choice('Which quadrilateral is this?', ['parallelogram', 'trapezoid', 'kite', 'rectangle'], 1, 'Only the top and bottom are parallel, so it’s a **trapezoid**.', { visual: { kind: 'shapes', items: ['trapezoid'] } }),
        pickFrom('True or false: **every square is a rectangle**.', ['True', 'False'], 'True', 'A rectangle needs 4 right angles. A square has 4 right angles, so it **is** a rectangle (a special one).'),
      ],
      practice: [quadGen],
    },
    {
      id: 'lines',
      title: 'Lines, rays and segments',
      short: 'Parallel and perpendicular',
      blurb: 'Lines can go on forever, stop at one end, or stop at both ends.',
      steps: [
        learn('Line, ray, segment', 'A **line** goes on forever in both directions (arrows on both ends).\nA **ray** starts at a point and goes on forever one way.\nA **line segment** has two endpoints.', { visual: { kind: 'lines', items: [{ type: 'line', label: 'line' }, { type: 'ray', label: 'ray' }, { type: 'segment', label: 'segment' }] } }),
        learn('Pairs of lines', '**Parallel** lines never meet, like train tracks. 🛤️\n**Perpendicular** lines meet at a square corner (right angle).\n**Intersecting** lines cross each other.', { visual: { kind: 'lines', items: [{ type: 'parallel', label: 'parallel' }, { type: 'perpendicular', label: 'perpendicular' }, { type: 'intersecting', label: 'intersecting' }] } }),
        choice('What does this show?', ['a line', 'a ray', 'a line segment'], 1, 'One endpoint and one arrow: a **ray**. Think of a ray of sunlight starting at the sun.', { visual: { kind: 'lines', items: ['ray'] } }),
        widget('Sort the examples.', { type: 'bins', bins: ['Parallel', 'Perpendicular'], items: [['Train tracks', 0], ['The corner of a book', 1], ['Lines on notebook paper', 0], ['A plus sign +', 1], ['The two sides of a ladder', 0], ['The letter L', 1]].map(([label, bin]) => ({ label, bin })) }, 'Parallel lines never meet. Perpendicular lines make a square corner.'),
        pickFrom('Are perpendicular lines also intersecting lines?', ['Yes', 'No'], 'Yes', 'Perpendicular lines do cross, so they **are** intersecting. They’re a special kind that makes right angles.'),
      ],
      practice: [linesGen],
    },
    {
      id: 'triangles',
      title: 'Triangles',
      short: 'Sort by sides and angles',
      blurb: 'Triangles can be sorted by their sides or by their angles.',
      steps: [
        learn('Sort by sides', 'Tick marks show which sides are **equal**.\n\n**Equilateral:** all 3 sides equal\n**Isosceles:** 2 sides equal\n**Scalene:** no sides equal', { visual: { kind: 'triangles', items: [{ type: 'equilateral', label: 'equilateral' }, { type: 'isosceles', label: 'isosceles' }, { type: 'scalene', label: 'scalene' }] } }),
        learn('Sort by angles', '**Right:** one square corner (90°)\n**Acute:** all angles smaller than a square corner\n**Obtuse:** one angle bigger than a square corner', { visual: { kind: 'triangles', items: [{ type: 'right', label: 'right' }, { type: 'acute', label: 'acute' }, { type: 'obtuse', label: 'obtuse' }] }, tip: '“Acute” sounds like “a cute” little angle. 😊' }),
        choice('What kind of triangle has **no** equal sides?', ['equilateral', 'isosceles', 'scalene'], 2, '**Scalene** triangles have 3 different side lengths.'),
        choice('What kind of triangle is this?', ['right', 'acute', 'obtuse'], 2, 'One angle is wider than a square corner, so it’s **obtuse**.', { visual: { kind: 'triangles', items: ['obtuse'] } }),
        match('Match each triangle to its description.', [['Equilateral', '3 equal sides'], ['Isosceles', '2 equal sides'], ['Right', 'One 90° angle'], ['Obtuse', 'One wide angle']], 'Equilateral = all equal; isosceles = two equal; right = square corner; obtuse = wide angle.'),
      ],
      practice: [triangleGen],
    },
  ],
};
