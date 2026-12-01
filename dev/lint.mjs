// فاحص الكود — بيمسك الغلطات اللي بتوقّف البرنامج قبل ما توصل للمحل.
// تشغيل:  node dev/lint.mjs            (من مجلد البرنامج)
// بيفحص كل ملفات modules.txt مع بعض، لأنهم بيشتغلوا بنفس الصفحة وبيشاركوا نفس الأسماء العامة.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const require = createRequire(import.meta.url);
const tryReq = n => { for (const p of [n, '/opt/node-tools/node_modules/' + n]) { try { return require(p); } catch (e) {} } throw new Error('ما لقيت ' + n + ' — نزّله: npm i -D eslint acorn'); };
const { Linter } = tryReq('eslint');
const acorn = tryReq('acorn');

const files = fs.readFileSync(path.join(ROOT, 'modules.txt'), 'utf8').split('\n').map(s => s.trim()).filter(f => f.endsWith('.js'));
const src = Object.fromEntries(files.map(f => [f, fs.readFileSync(path.join(ROOT, f), 'utf8')]));

// الأسماء العامة: المتصفح + المكتبات الخارجية + كل اسم معرّف بأعلى أي ملف + أي window.X=
const G = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, 'dev/browser-globals.json'), 'utf8')));
for (const n of ['XLSX', 'ZXing', 'supabase', 'firebase', 'claude', 'BarcodeDetector', 'caches', 'showDirectoryPicker', 'showSaveFilePicker', 'showOpenFilePicker']) G.add(n);
const walk = (n, f) => { if (!n || typeof n.type !== 'string') return; f(n); for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(x => walk(x, f)); else if (v && typeof v.type === 'string') walk(v, f); } };
for (const [f, s] of Object.entries(src)) {
  const ast = acorn.parse(s, { ecmaVersion: 'latest' });
  for (const st of ast.body) {
    if (st.type === 'FunctionDeclaration') G.add(st.id.name);
    if (st.type === 'VariableDeclaration') for (const d of st.declarations) walk(d.id, n => { if (n.type === 'Identifier') G.add(n.name); });
  }
  walk(ast, n => { if (n.type === 'AssignmentExpression' && n.left.type === 'MemberExpression' && n.left.object.name === 'window' && !n.left.computed) G.add(n.left.property.name); });
}
const globals = Object.fromEntries([...G].map(n => [n, 'writable']));

const RULES = {
  'no-undef': 'error',            // اسم مش معرّف (مثل put0 بعد ما انشال)
  'no-dupe-keys': 'error',        // مفتاح مكرر بنفس الكائن (مثل bkp)
  'no-const-assign': 'error',
  'no-dupe-args': 'error',
  'no-dupe-else-if': 'error',
  'no-duplicate-case': 'error',
  'no-func-assign': 'error',
  'no-import-assign': 'error',
  'no-unreachable': 'error',
  'no-unsafe-finally': 'error',
  'no-self-assign': 'error',
  'valid-typeof': 'error',
  'use-isnan': 'error',
};
const linter = new Linter();
let bad = 0;
for (const [f, s] of Object.entries(src)) {
  const msgs = linter.verify(s, [{ languageOptions: { ecmaVersion: 'latest', sourceType: 'script', globals }, rules: RULES }], { filename: f });
  for (const m of msgs) { bad++; const line = s.split('\n')[m.line - 1] || ''; console.log(`${f}:${m.line}:${m.column}  ${m.ruleId || 'parse'}  ${m.message}\n    …${line.slice(Math.max(0, m.column - 60), m.column + 40)}…`); }
}

// أزرار data-a لازم يكون إلها أمر: بندوّر على كل data-a=NAME مكتوب صريح ونتأكد إنه في A.NAME أو NAME: بكائن A
const all = Object.values(src).join('\n');
const used = new Set([...all.matchAll(/data-a=["']?([a-zA-Z_][\w$]*)/g)].map(m => m[1]));
const defined = new Set([...all.matchAll(/A\.([a-zA-Z_$][\w$]*)\s*=/g)].map(m => m[1]));
for (const s of Object.values(src)) walk(acorn.parse(s, { ecmaVersion: 'latest' }), n => {
  const obj = n.type === 'VariableDeclarator' && n.id.name === 'A' ? n.init
    : n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && n.callee.object.name === 'Object' && n.callee.property.name === 'assign' && n.arguments[0] && n.arguments[0].name === 'A' ? n.arguments[1] : null;
  if (obj && obj.type === 'ObjectExpression') for (const p of obj.properties) if (p.key) defined.add(p.key.name || p.key.value);
});
for (const a of [...used].sort()) if (!defined.has(a)) { bad++; console.log(`زر data-a=${a} ما إله أمر بـ A`); }

console.log(bad ? `\n✗ ${bad} مشكلة` : '✓ الكود نظيف');
process.exit(bad ? 1 : 0);
