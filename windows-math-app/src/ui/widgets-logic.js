// Order-of-operations rules, kept free of any screen code so tests can use them.
export const PREC = { '^': 3, '×': 2, '÷': 2, '+': 1, '−': 1 };
function applyOp(a, op, b) {
  if (op === '+') return a + b;
  if (op === '−') return a - b;
  if (op === '×') return a * b;
  if (op === '÷') return a / b;
  if (op === '^') return a ** b;
  throw new Error(op);
}
/** Indices of operator tokens that are allowed to be done next. */
export function allowedOps(tokens) {
  // innermost parenthesis groups (no parens inside)
  const groups = [];
  const stack = [];
  tokens.forEach((t, i) => {
    if (t === '(') stack.push(i);
    if (t === ')') {
      const open = stack.pop();
      const inner = tokens.slice(open + 1, i);
      if (!inner.includes('(')) groups.push([open + 1, i - 1]);
    }
  });
  if (!groups.length) groups.push([0, tokens.length - 1]);
  const allowed = [];
  groups.forEach(([a, b]) => {
    const ops = [];
    for (let i = a; i <= b; i++) if (typeof tokens[i] === 'string' && PREC[tokens[i]]) ops.push(i);
    if (!ops.length) return;
    const top = Math.max(...ops.map((i) => PREC[tokens[i]]));
    ops.forEach((i, k) => {
      if (PREC[tokens[i]] !== top) return;
      if (top === 3) { allowed.push(i); return; }
      // leftmost in its chain of same-level operations
      const prev = ops[k - 1];
      if (prev === undefined || PREC[tokens[prev]] !== top) allowed.push(i);
    });
  });
  return allowed;
}
export function doOp(tokens, i) {
  const res = applyOp(tokens[i - 1], tokens[i], tokens[i + 1]);
  const out = [...tokens.slice(0, i - 1), res, ...tokens.slice(i + 2)];
  // remove parentheses around a single number
  for (let k = 1; k < out.length - 1; k++) {
    if (out[k - 1] === '(' && out[k + 1] === ')' && typeof out[k] === 'number') {
      out.splice(k + 1, 1);
      out.splice(k - 1, 1);
      k = 0;
    }
  }
  return out;
}
