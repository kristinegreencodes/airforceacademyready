// All units, in the same order as the workbook's chapters.
import whole from './u01-whole.js';
import addition from './u02-addition.js';
import subtraction from './u03-subtraction.js';
import multiplication from './u04-multiplication.js';
import division from './u05-division.js';
import fractions from './u06-fractions.js';
import decimals from './u07-decimals.js';
import algebra from './u08-algebra.js';
import probability from './u09-probability.js';
import data from './u10-data.js';
import length from './u11-length.js';
import shapes from './u12-shapes.js';
import area from './u13-area.js';
import volume from './u14-volume.js';
import position from './u15-position.js';

const RAW = [whole, addition, subtraction, multiplication, division, fractions, decimals, algebra, probability, data, length, shapes, area, volume, position];

export const UNITS = RAW.map((u, i) => ({
  ...u,
  number: i + 1,
  lessons: u.lessons.map((l) => ({ ...l, id: `${u.id}.${l.id}` })),
}));

export const ALL_LESSONS = UNITS.flatMap((unit) => unit.lessons.map((lesson) => ({ unit, lesson })));

export function findLesson(id) {
  const hit = ALL_LESSONS.find((x) => x.lesson.id === id);
  if (!hit) throw new Error('No lesson ' + id);
  return hit;
}
