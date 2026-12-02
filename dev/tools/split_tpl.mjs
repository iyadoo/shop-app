// بيقسم قوالب HTML الطويلة (`...`) لقطع أقصر موصولة بـ + ، عند حدود الوسوم ><
// القطعة الوحدة بتضل قالب كامل، فالنتيجة نفس النص حرفياً. القوالب الموسومة (tag`...`) ما بتنلمس.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire('/opt/node-tools/node_modules/');
const acorn = require('acorn');

const [, , inF, outF, maxArg] = process.argv;
const MAX = +maxArg || 90;
const src = fs.readFileSync(inF, 'utf8');
const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script' });

const tagged = new Set(), keys = new Set();
const tpls = [];
(function walk(n) {
  if (!n || typeof n.type !== 'string') return;
  if (n.type === 'TaggedTemplateExpression') tagged.add(n.quasi);
  if (n.type === 'TemplateLiteral') tpls.push(n);
  if (n.type === 'Literal' && typeof n.value === 'string') tpls.push(n);
  if (n.type === 'Property' && !n.computed) keys.add(n.key);
  if (n.type === 'ExpressionStatement' && n.directive) keys.add(n.expression);
  for (const k in n) {
    const v = n[k];
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v.type === 'string') walk(v);
  }
})(ast);

const cand = tpls.filter(t => !tagged.has(t) && !keys.has(t) && t.end - t.start > MAX + 20);

// نص مقطع من المصدر، مع استبدال القوالب اللي جوّاه (الخارجية بس، والداخلية بتنعالج جوّا transform)
function subst(start, end) {
  const inner = cand.filter(t => t.start >= start && t.end <= end && !cand.some(o => o !== t && o.start >= start && o.end <= end && o.start <= t.start && o.end >= t.end));
  inner.sort((a, b) => a.start - b.start);
  let out = '', pos = start;
  for (const t of inner) { out += src.slice(pos, t.start) + transform(t); pos = t.end; }
  return out + src.slice(pos, end);
}

let splits = 0;
function transform(t) {
  if (t.type === 'Literal') return splitStr(t);
  const chunks = [];
  let cur = '';
  t.quasis.forEach((q, i) => {
    let raw = src.slice(q.start, q.end);
    // قصّ عند >< لما القطعة الحالية تطول
    let idx;
    while ((idx = findCut(raw, MAX - cur.length)) >= 0) {
      cur += raw.slice(0, idx);
      chunks.push(cur); splits++;
      cur = ''; raw = raw.slice(idx);
    }
    cur += raw;
    // قص بين تعبيرين ${a}${b} أو قبل وسم لما القطعة تطول
    if (i + 1 < t.quasis.length && cur.length > MAX) {
      const nx = src.slice(t.quasis[i + 1].start, t.quasis[i + 1].end);
      if (i < t.expressions.length && (nx === '' || nx[0] === '<')) {
        const ex = t.expressions[i];
        cur += '${' + subst(ex.start, ex.end) + '}';
        chunks.push(cur); splits++; cur = '';
        return;
      }
    }
    if (i < t.expressions.length) {
      const ex = t.expressions[i];
      cur += '${' + subst(ex.start, ex.end) + '}';
    }
  });
  chunks.push(cur);
  if (chunks.length === 1) return '`' + chunks[0] + '`';
  return '(' + chunks.map(c => '`' + c + '`').join(' +\n') + ')';
}
// نص عادي '...': قص عند >< ، وإذا ما في وسوم عند فراغ
function splitStr(t) {
  const q = src[t.start];
  let raw = src.slice(t.start + 1, t.end - 1);
  if (/\\\r?\n/.test(raw)) return src.slice(t.start, t.end);
  const chunks = [];
  while (raw.length > MAX + 20) {
    let k = raw.indexOf('><', MAX - 1);
    let cut = k >= 0 ? k + 1 : -1;
    if (cut < 0 || cut > MAX * 2) { for (let j = MAX; j < Math.min(raw.length - 1, MAX * 2); j++) if ((raw[j] === '}' || raw[j] === ';') && raw[j - 1] !== '\\') { cut = j + 1; break; } }
    if (cut < 0 || cut > MAX * 2) { const sp = raw.indexOf(' ', MAX); if (sp >= 0 && (cut < 0 || sp < cut)) cut = sp + 1; }
    if (cut < 0 || cut >= raw.length) break;
    // ما نقص بعد شرطة مائلة \ (تسلسل هروب)
    let bs = 0; for (let j = cut - 1; j >= 0 && raw[j] === '\\'; j--) bs++;
    if (bs % 2) break;
    chunks.push(raw.slice(0, cut)); raw = raw.slice(cut); splits++;
  }
  chunks.push(raw);
  if (chunks.length === 1) return src.slice(t.start, t.end);
  return '(' + chunks.map(c => q + c + q).join(' +\n') + ')';
}
// أول >< بعد ما نوصل للطول المطلوب (مش بأول القطعة)
function findCut(raw, want) {
  let from = Math.max(1, want);
  if (want <= 0) from = 1;
  const k = raw.indexOf('><', from - 1);
  if (k >= 0 && k < from + MAX) return k + 1;
  // CSS: بعد } أو ; (مش بعد شرطة مائلة)
  for (let j = from; j < raw.length - 1; j++) if ((raw[j] === '}' || raw[j] === ';') && raw[j - 1] !== '\\') return j + 1;
  return k >= 0 ? k + 1 : -1;
}

const out = subst(0, src.length);
fs.writeFileSync(outF, out);
console.error(`templates: ${cand.length}, splits: ${splits}`);
