// Math helpers used by lessons, generators and answer checking.

export function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

export function lcm(a, b) {
  return (a / gcd(a, b)) * b;
}

export function factors(n) {
  const out = [];
  for (let i = 1; i <= n; i++) if (n % i === 0) out.push(i);
  return out;
}

export function factorPairs(n) {
  const out = [];
  for (let i = 1; i * i <= n; i++) if (n % i === 0) out.push([i, n / i]);
  return out;
}

export function isPrime(n) {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}

export function simplify(n, d) {
  const g = gcd(n, d) || 1;
  return [n / g, d / g];
}

/** Round n to the nearest place (10, 100, 1000, 0.1 ...). Halves round up. */
export function roundTo(n, place) {
  if (place >= 1) return Math.floor(n / place + 0.5) * place;
  const k = Math.round(1 / place);
  return Math.floor(n * k + 0.5 + 1e-9) / k;
}

export function digitsOf(n) {
  return String(n).split('').map(Number);
}

export const PLACE_NAMES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions'];

/** value of the digit at place index p (0 = ones) */
export function placeValue(n, p) {
  return Math.floor(n / 10 ** p) % 10 * 10 ** p;
}

export function mean(arr) {
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

/** Word names for denominators, for reading fractions aloud. */
const ORD = {
  2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['fourth', 'fourths'], 5: ['fifth', 'fifths'],
  6: ['sixth', 'sixths'], 7: ['seventh', 'sevenths'], 8: ['eighth', 'eighths'], 9: ['ninth', 'ninths'],
  10: ['tenth', 'tenths'], 12: ['twelfth', 'twelfths'], 100: ['hundredth', 'hundredths'], 1000: ['thousandth', 'thousandths'],
};

export function fractionWords(n, d) {
  const w = ORD[d];
  if (!w || !/^\d+$/.test(String(n))) return `${n} over ${d}`;
  return `${n} ${Number(n) === 1 ? w[0] : w[1]}`;
}
