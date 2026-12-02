// فاحص ترتيب التحميل — الملفات كلها بتشارك نفس الأسماء العامة، فلما تنتقل قطعة كود لملف ثاني
// لازم كل اسم بينستعمل *وقت التحميل* يضل بنفس الحالة (موجود / لسا ما انعرّف) زي قبل.
//   node dev/tools/load_order.mjs <مجلد قديم> <مجلد جديد>   ← بيقارن، وبيفشل إذا في أي فرق
//   node dev/tools/load_order.mjs <مجلد>                     ← بيطبع الأسماء اللي بتنستعمل قبل ما تنعرّف
// "وقت التحميل" = الكود اللي بيشتغل فوراً لما الملف ينقرأ، مع أي دالة بتنستدعى وقتها (وكل اللي بتستدعيه).
// الدوال اللي بتنحط بـ addEventListener / setTimeout / then … ما بتنحسب (بتشتغل بعدين).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const tryReq = n => { for (const p of [n, '/opt/node-tools/node_modules/' + n]) { try { return require(p); } catch (e) {} } throw new Error('ما لقيت ' + n); };
const acorn = tryReq('acorn');
const escope = tryReq('eslint-scope');

const DEFER = new Set(['addEventListener', 'setTimeout', 'setInterval', 'requestAnimationFrame', 'requestIdleCallback', 'queueMicrotask',
  'then', 'catch', 'finally', 'MutationObserver', 'ResizeObserver', 'IntersectionObserver', 'on', 'subscribe', 'onAuthStateChange']);
const isFn = n => n && /^(FunctionExpression|ArrowFunctionExpression|FunctionDeclaration)$/.test(n.type);
const h = s => crypto.createHash('sha1').update(s.replace(/\s+/g, '')).digest('hex').slice(0, 12);

function load(dir) {
  const files = fs.readFileSync(path.join(dir, 'modules.txt'), 'utf8').split('\n').map(s => s.trim()).filter(f => f.endsWith('.js'));
  const P = files.map((f, fi) => {
    const src = fs.readFileSync(path.join(dir, f), 'utf8');
    const cm = [];
    const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script', ranges: true, onComment: (b, t, s0, e0) => cm.push([s0, e0]) });
    const sm = escope.analyze(ast, { ecmaVersion: 2022, sourceType: 'script' });
    const gref = new Set(); // Identifier nodes اللي بتأشر على اسم عام
    for (const sc of sm.scopes) for (const r of sc.references) if (!r.resolved || r.resolved.scope.type === 'global') gref.add(r.identifier);
    const parent = new Map();
    (function walk(n, p) { if (!n || typeof n.type !== 'string') return; parent.set(n, p); for (const k in n) { if (k === 'parent') continue; const v = n[k]; if (Array.isArray(v)) v.forEach(x => walk(x, n)); else if (v && typeof v.type === 'string') walk(v, n); } })(ast, null);
    // نص الجملة بدون تعليقات (التعليقات ما بتأثر على السلوك)
    const txt = (a, b) => { let o = '', pos = a; for (const [x, y] of cm) if (x >= a && y <= b) { o += src.slice(pos, x); pos = y; } return o + src.slice(pos, b); };
    return { f, fi, src, ast, gref, parent, txt };
  });
  // التعريفات العامة: name → [{kind, fi, si, key}]
  const decl = new Map();
  const add = (name, o) => { if (!decl.has(name)) decl.set(name, []); decl.get(name).push(o); };
  const ids = (pat, out = []) => { if (!pat) return out; if (pat.type === 'Identifier') out.push(pat.name); else if (pat.type === 'ObjectPattern') pat.properties.forEach(p => ids(p.value || p.argument, out)); else if (pat.type === 'ArrayPattern') pat.elements.forEach(e => ids(e, out)); else if (pat.type === 'RestElement') ids(pat.argument, out); else if (pat.type === 'AssignmentPattern') ids(pat.left, out); return out; };
  for (const p of P) p.ast.body.forEach((st, si) => {
        if (st.type === 'FunctionDeclaration') add(st.id.name, { kind: 'fn', fi: p.fi, si, node: st, p, key: st.id.name + '#' + h(p.txt(st.start, st.end)) });
    else if (st.type === 'ClassDeclaration') add(st.id.name, { kind: 'let', fi: p.fi, si, node: st, p });
    else if (st.type === 'VariableDeclaration') st.declarations.forEach((d, di) => { for (const n of ids(d.id)) add(n, { kind: st.kind === 'var' ? 'var' : 'let', fi: p.fi, si: si + di / 1000, node: d, p }); });
  });

  // الأسماء العامة اللي بتنستعمل لما ننفّذ node هلأ (مع الدوال اللي بتنستدعى فوراً)
  const memo = new Map();
  function refsNow(node, p, out, seen) {
    (function walk(n) {
      if (!n || typeof n.type !== 'string') return;
      if (isFn(n) && n !== node) {
        const par = p.parent.get(n);
        let now = false;
        if (par && (par.type === 'CallExpression' || par.type === 'NewExpression')) {
          if (par.callee === n) now = true; // (()=>{})()
          else if (par.arguments.includes(n)) {
            const c = par.callee, nm = c.type === 'Identifier' ? c.name : c.type === 'MemberExpression' && !c.computed ? c.property.name : '';
            now = !DEFER.has(nm);
          }
        }
        if (!now) return;
      }
      if (n.type === 'Identifier' && p.gref.has(n)) {
        const par = p.parent.get(n);
        if (!(par && par.type === 'UnaryExpression' && par.operator === 'typeof')) {
          out.add(n.name);
          if (par && (par.type === 'CallExpression' || par.type === 'NewExpression') && par.callee === n) callBody(n.name, out, seen);
        }
      }
      for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v.type === 'string') walk(v); }
    })(isFn(node) ? node.body : node);
  }
  // استدعاء دالة عامة وقت التحميل: بنضيف كل الأسماء اللي بتستعملها (كل النسخ المعرّفة منها)
  function callBody(name, out, seen) {
    for (const d of decl.get(name) || []) {
      const fn = d.kind === 'fn' ? d.node : d.node.init && isFn(d.node.init) ? d.node.init : null;
      if (!fn) continue;
      const id = d.p.fi + ':' + fn.start;
      if (seen.has(id)) continue; seen.add(id);
      if (!memo.has(id)) { const o = new Set(); refsNow(fn, d.p, o, new Set(seen)); memo.set(id, o); }
      for (const x of memo.get(id)) out.add(x);
    }
  }
  // حالة اسم بلحظة معيّنة (fi, si)
  function state(name, fi, si) {
    const L = decl.get(name); if (!L) return null; // اسم من المتصفح أو window
    const fns = L.filter(d => d.kind === 'fn' && d.fi <= fi);
    if (fns.length) return 'fn:' + fns.sort((a, b) => b.fi - a.fi || b.si - a.si)[0].key;
    const v = L.find(d => d.kind !== 'fn');
    if (!v) return 'undef';
    if (v.fi < fi || (v.fi === fi && v.si < si)) return 'ok';
    if (v.kind === 'var') return v.fi === fi ? 'var-undefined' : 'undef';
    return v.fi === fi ? 'tdz' : 'undef';
  }
  // المداخل: كل جملة بأعلى الملف (وكل خاصية من A لحالها، لأنها ممكن تنتقل بـ Object.assign(A,{…}))
  const E = new Map();
  const put = (key, names, fi, si, where) => {
    if (E.has(key)) { let k = 2; while (E.has(key + '·' + k)) k++; key += '·' + k; }
    const m = {}; for (const n of [...names].sort()) { const s = state(n, fi, si); if (s) m[n] = s; }
    E.set(key, { m, where });
  };
  const objOf = st => {
    if (st.type === 'VariableDeclaration' && st.declarations.length === 1 && st.declarations[0].id.name === 'A' && st.declarations[0].init && st.declarations[0].init.type === 'ObjectExpression') return st.declarations[0].init;
    const x = st.type === 'ExpressionStatement' && st.expression;
    if (x && x.type === 'CallExpression' && x.callee.type === 'MemberExpression' && x.callee.object.name === 'Object' && x.callee.property.name === 'assign' && x.arguments[0] && x.arguments[0].name === 'A' && x.arguments[1] && x.arguments[1].type === 'ObjectExpression') return x.arguments[1];
    return null;
  };
  for (const p of P) p.ast.body.forEach((st, si) => {
    const where = p.f + ':' + (p.src.slice(0, st.start).split('\n').length);
    if (st.type === 'EmptyStatement') return;
    if (st.type === 'FunctionDeclaration') return put('function ' + st.id.name + '#' + h(p.txt(st.start, st.end)), [], p.fi, si, where);
    const obj = objOf(st);
    if (obj) {
      for (const pr of obj.properties) { const o = new Set(); refsNow(pr, p, o, new Set()); put('A.' + (pr.key && (pr.key.name || pr.key.value)) + '#' + h(p.txt(pr.start, pr.end)), o, p.fi, si, where); }
      return;
    }
    if (st.type === 'VariableDeclaration') {
      st.declarations.forEach((d, di) => { const o = new Set(); if (d.init && !isFn(d.init)) refsNow(d.init, p, o, new Set()); put(st.kind + ' ' + ids(d.id).join(',') + '#' + h(p.txt(d.start, d.end)), o, p.fi, si + di / 1000, where); });
      return;
    }
    const o = new Set(); refsNow(st, p, o, new Set());
    put(st.type + '#' + h(p.txt(st.start, st.end)), o, p.fi, si, where);
  });
  return E;
}

const [a, b] = process.argv.slice(2);
const A0 = load(a);
if (!b) {
  let n = 0;
  for (const [k, { m, where }] of A0) for (const [nm, s] of Object.entries(m)) if (!s.startsWith('fn:') && s !== 'ok') { n++; console.log(where, nm, s, '  ←', k.slice(0, 60)); }
  console.log(n ? `\n✗ ${n} اسم بينستعمل وقت التحميل قبل ما ينعرّف (ترتيب الملفات غلط؟)` : '✓ ترتيب التحميل: كل اسم معرّف قبل ما ينستعمل');
  process.exit(n ? 1 : 0);
} else {
  const B0 = load(b);
  let bad = 0;
  const say = s => { if (bad++ < 40) console.log(s); };
  for (const [k, x] of A0) {
    const y = B0.get(k);
    if (!y) { say(`✗ اختفت: ${k.slice(0, 70)}  (${x.where})`); continue; }
    for (const nm of new Set([...Object.keys(x.m), ...Object.keys(y.m)]))
      if (x.m[nm] !== y.m[nm]) say(`✗ ${y.where}  ${nm}: ${x.m[nm] || '—'} ← صارت ${y.m[nm] || '—'}   [${k.slice(0, 50)}]`);
  }
  for (const k of B0.keys()) if (!A0.has(k)) say(`✗ جديدة: ${k.slice(0, 70)}  (${B0.get(k).where})`);
  console.log(bad ? `\n✗ ${bad} فرق بترتيب التحميل` : `✓ ترتيب التحميل نفسه بالضبط (${A0.size} جملة/أمر)`);
  process.exit(bad ? 1 : 0);
}
