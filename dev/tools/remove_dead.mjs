// بيشيل تعريفات ما حدا بيستعملها (كود ميت): أسماء عامة أو أوامر A. بيشيل التعريف بالضبط من الشجرة (AST).
//   node dev/tools/remove_dead.mjs <ملف> name1 A.cmd2 ...
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const tryReq = n => { for (const p of [n, '/opt/node-tools/node_modules/' + n]) { try { return require(p); } catch (e) {} } throw new Error('ما لقيت ' + n); };
const acorn = tryReq('acorn');
const [f, ...names] = process.argv.slice(2);
let src = fs.readFileSync(f, 'utf8');
const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script' });
const cuts = [], want = new Set(names);
const isA = n => (n.type === 'VariableDeclarator' && n.id.name === 'A' && n.init && n.init.type === 'ObjectExpression') ? n.init
  : (n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && n.callee.object.name === 'Object' && n.callee.property.name === 'assign' && n.arguments[0] && n.arguments[0].name === 'A' && n.arguments[1] && n.arguments[1].type === 'ObjectExpression') ? n.arguments[1] : null;
// عنصر من قائمة (تعريف أو خاصية): بنشيله مع الفاصلة اللي بعده (أو قبله إذا آخر واحد)
const cutItem = (list, i) => { const x = list[i]; if (i < list.length - 1) cuts.push([x.start, list[i + 1].start]); else if (i > 0) cuts.push([list[i - 1].end, x.end]); else throw new Error('آخر عنصر'); };
for (const st of ast.body) {
  if (st.type === 'FunctionDeclaration' && want.delete(st.id.name)) cuts.push([st.start, st.end]);
  if (st.type === 'VariableDeclaration') {
    const ds = st.declarations, hit = ds.map((d, i) => want.has(d.id.name) ? i : -1).filter(i => i >= 0);
    hit.forEach(i => want.delete(ds[i].id.name));
    if (hit.length === ds.length) cuts.push([st.start, st.end]); else hit.reverse().forEach(i => cutItem(ds, i));
  }
}
(function w(n) { if (!n || typeof n.type !== 'string') return; const o = isA(n);
  if (o) o.properties.forEach((p, i) => { const k = 'A.' + (p.key.name || p.key.value); if (want.delete(k)) cutItem(o.properties, i); });
  for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(w); else if (v && typeof v.type === 'string') w(v); } })(ast);
if (want.size) throw new Error('ما لقيت: ' + [...want].join(','));
cuts.sort((a, b) => b[0] - a[0]).forEach(([a, b]) => { src = src.slice(0, a) + src.slice(b); });
fs.writeFileSync(f, src);
console.log('✓ انشال من ' + f + ': ' + names.join('، '));
