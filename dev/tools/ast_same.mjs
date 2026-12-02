// بيتأكد إنه ملفين إلهم نفس الشجرة البرمجية (AST) بالضبط — يعني نفس السلوك، والفرق بس بالشكل.
// الاستثناء الوحيد المسموح: قالب `...` انقسم لقوالب موصولة بـ + (بنجمعهم ونقارن النص).
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire('/opt/node-tools/node_modules/');
const acorn = require('acorn');
const [, , aF, bF] = process.argv;
const P = f => acorn.parse(fs.readFileSync(f, 'utf8'), { ecmaVersion: 'latest', sourceType: 'script' });
const SKIP = new Set(['start', 'end', 'loc', 'range', 'raw', 'extra', 'parenthesized']);
let bad = 0, merged = 0;
const fail = (p, m) => { if (bad++ < 10) console.log('DIFF at', p, m); };

// قالب أو سلسلة قوالب موصولة بـ + → [quasis cooked, expressions]
function flat(n, out) {
  if (n.type === 'TemplateLiteral') {
    n.quasis.forEach((q, i) => {
      if (out.q.length > out.e.length) out.q[out.q.length - 1] += q.value.cooked; else out.q.push(q.value.cooked);
      if (i < n.expressions.length) out.e.push(n.expressions[i]);
    });
    return true;
  }
  if (n.type === 'Literal' && typeof n.value === 'string') {
    if (out.q.length > out.e.length) out.q[out.q.length - 1] += n.value; else out.q.push(n.value);
    return true;
  }
  if (n.type === 'BinaryExpression' && n.operator === '+') return flat(n.left, out) && flat(n.right, out);
  return false;
}

function cmp(a, b, p) {
  if (a === b) return;
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') {
    if (a !== b) fail(p, JSON.stringify(a) + ' ≠ ' + JSON.stringify(b));
    return;
  }
  if (Array.isArray(a)) {
    // الجمل الفاضية (;) ما إلها أي أثر
    const ne = x => x.filter(n => !(n && n.type === 'EmptyStatement'));
    a = ne(a); if (Array.isArray(b)) b = ne(b);
    if (!Array.isArray(b) || a.length !== b.length) return fail(p, 'array length');
    a.forEach((x, i) => cmp(x, b[i], p + '[' + i + ']'));
    return;
  }
  if ((a.type === 'TemplateLiteral' || (a.type === 'Literal' && typeof a.value === 'string')) && b.type === 'BinaryExpression') {
    const A = { q: [], e: [] }, B = { q: [], e: [] };
    if (!flat(a, A) || !flat(b, B)) return fail(p, 'template vs binary');
    merged++;
    cmp(A.q, B.q, p + '.quasis');
    cmp(A.e, B.e, p + '.expr');
    return;
  }
  if (a.type === 'TemplateLiteral' && b.type === 'TemplateLiteral') {
    cmp(a.quasis.map(q => q.value.cooked), b.quasis.map(q => q.value.cooked), p + '.quasis');
    cmp(a.expressions, b.expressions, p + '.expr');
    return;
  }
  if (a.type === 'Literal' && b.type === 'Literal') {
    if (!Object.is(a.value, b.value) && String(a.value) !== String(b.value)) fail(p, 'literal ' + a.raw + ' ≠ ' + b.raw);
    if (a.regex || b.regex) cmp(a.regex, b.regex, p + '.regex');
    if (a.bigint || b.bigint) cmp(a.bigint, b.bigint, p + '.bigint');
    return;
  }
  const ks = new Set([...Object.keys(a), ...Object.keys(b)].filter(k => !SKIP.has(k)));
  for (const k of ks) cmp(a[k], b[k], p + '.' + (a.type ? a.type + ':' : '') + k);
}
cmp(P(aF), P(bF), '');
console.log(bad ? `✗ ${bad} فرق بالشجرة` : `✓ نفس الشجرة بالضبط (${merged} قالب انقسم)`);
process.exit(bad ? 1 : 0);
