import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseNum, check, answerText } from '../src/lib/answers.js';
import { gcd, lcm, simplify, isPrime, roundTo, factors, placeValue, mean } from '../src/lib/math.js';
import { allowedOps, doOp } from '../src/ui/widgets-logic.js';
import { makeRng } from '../src/lib/util.js';
import { richHtml, speechText } from '../src/lib/text.js';
import { words } from '../src/content/helpers.js';

test('parseNum accepts the ways kids type numbers', () => {
  assert.equal(parseNum('1,000'), 1000);
  assert.equal(parseNum(' 42 '), 42);
  assert.equal(parseNum('3.5'), 3.5);
  assert.equal(parseNum('.5'), 0.5);
  assert.equal(parseNum('−7'), -7);
  assert.equal(parseNum('$12'), 12);
  assert.equal(parseNum('25%'), 25);
  assert.equal(parseNum('1,00'), null);
  assert.equal(parseNum('abc'), null);
  assert.equal(parseNum(''), null);
});

test('check: numbers, pairs, remainders, text', () => {
  assert.ok(check({ answer: 12 }, '12').ok);
  assert.ok(!check({ answer: 12 }, '13').ok);
  assert.ok(check({ answer: 0.5 }, '0.50').ok);
  assert.ok(check({ kind: 'pair', answer: [-2, 3] }, ['-2', '3']).ok);
  assert.ok(!check({ kind: 'pair', answer: [-2, 3] }, ['3', '-2']).ok);
  assert.ok(check({ kind: 'remainder', answer: [7, 2] }, ['7', '2']).ok);
  assert.ok(check({ kind: 'text', answer: ['acute'] }, ' Acute ').ok);
});

test('check: fractions', () => {
  const half = { kind: 'fraction', answer: [1, 2] };
  assert.ok(check(half, { n: '2', d: '4' }).ok, 'equivalent fractions are accepted by default');
  assert.ok(!check({ ...half, simplest: true }, { n: '2', d: '4' }).ok, 'simplest wants 1/2');
  assert.ok(check({ ...half, simplest: true }, { n: '1', d: '2' }).ok);
  assert.ok(!check({ ...half, exact: true }, { n: '2', d: '4' }).ok);
  const mixed = { kind: 'fraction', answer: [3, 4, 1], mixed: true };
  assert.ok(check(mixed, { w: '1', n: '3', d: '4' }).ok);
  assert.ok(!check(mixed, { n: '7', d: '4' }).ok, 'mixed wants a whole number part');
  assert.ok(!check(half, { n: '1', d: '0' }).ok);
  assert.equal(answerText(mixed), '{1 3/4}');
});

test('number helpers', () => {
  assert.equal(gcd(12, 18), 6);
  assert.equal(lcm(4, 6), 12);
  assert.deepEqual(simplify(6, 8), [3, 4]);
  assert.ok(isPrime(13) && !isPrime(1) && !isPrime(21));
  assert.equal(roundTo(1250, 100), 1300);
  assert.equal(roundTo(1249, 100), 1200);
  assert.deepEqual(factors(12), [1, 2, 3, 4, 6, 12]);
  assert.equal(placeValue(4567, 2), 500);
  assert.equal(mean([2, 4, 9]), 5);
  assert.equal(words(2050007), 'two million, fifty thousand, seven');
  assert.equal(words(315), 'three hundred fifteen');
});

test('order of operations follows PEMDAS', () => {
  const run = (tokens) => {
    let t = tokens;
    while (t.length > 1) t = doOp(t, allowedOps(t)[0]);
    return Number(t[0]);
  };
  assert.equal(run([3, '+', 4, '×', 2]), 11);
  assert.equal(run(['(', 3, '+', 4, ')', '×', 2]), 14);
  assert.equal(run([20, '−', 8, '÷', 4, '+', 1]), 19);
  assert.equal(run([2, '^', 3, '×', 5]), 40);
  assert.equal(run([10, '−', 4, '−', 3]), 3, 'left to right');
  // multiplication is not allowed before parentheses are done
  const t = ['(', 6, '−', 2, ')', '×', 3];
  const ops = allowedOps(t);
  assert.ok(ops.every((i) => t[i] === '−'));
});

test('seeded random numbers repeat', () => {
  const a = makeRng(42), b = makeRng(42);
  for (let i = 0; i < 20; i++) assert.equal(a.int(1, 100), b.int(1, 100));
});

test('rich text escapes HTML and renders markup', () => {
  const html = richHtml('**Bold** <script> {3/4}');
  assert.ok(html.includes('<b>Bold</b>') || html.includes('<strong>Bold</strong>'));
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('frac'));
  assert.match(speechText('{3/4} of 12'), /3 fourths|three fourths|3 over 4|three quarters/i);
});
