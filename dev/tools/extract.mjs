// بينقل قطع من ملف لملفات جديدة — نسخ ولصق حرفي للكود، بدون أي تعديل عليه.
//   node dev/tools/extract.mjs <plan.json>
// plan: { "src": "js-04-core.js", "files": [ { "name", "title", "desc", "secs": [أرقام أقسام كاملة],
//         "names": [أسماء عامة], "starts": [أول سطر بجملة], "A": [أوامر من A] } ] }
// - الجملة بتنتقل مع التعليقات اللي فوقها مباشرة.
// - أوامر A بتنتقل لـ Object.assign(A, {…}) بالملف الجديد (نفس النمط المستعمل بـ js-06 و js-07).
// - الملفات الجديدة ما بتنضاف لـ modules.txt و sales.html من هون (الترتيب بينعمل لحاله).
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const tryReq = n => { for (const p of [n, '/opt/node-tools/node_modules/' + n]) { try { return require(p); } catch (e) {} } throw new Error('ما لقيت ' + n); };
const acorn = tryReq('acorn');

const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const src = fs.readFileSync(plan.src, 'utf8');
const L = src.split('\n');
const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script', locations: true });
const AR = '٠١٢٣٤٥٦٧٨٩', toAr = n => String(n).replace(/\d/g, d => AR[d]), fromAr = s => +s.replace(/[٠-٩]/g, c => AR.indexOf(c));
const BAR = '═'.repeat(60);

// عناوين الأقسام: سطر "/* ═══" وبعده "   N. عنوان" وبعده "   ═══ */"
const heads = [];
for (let i = 0; i < L.length; i++)
  if (L[i] === '/* ' + BAR && /^   [٠-٩]+\. /.test(L[i + 1] || '') && L[i + 2] === '   ' + BAR + ' */') {
    const m = L[i + 1].match(/^   ([٠-٩]+)\. (.*)$/);
    heads.push({ line: i, num: fromAr(m[1]), title: m[2] });
  }
const tocStart = 0, tocEnd = L.findIndex((l, i) => i > 0 && l === '   ' + BAR + ' */'); // الفهرس بأول الملف
const secOf = line => { let s = null; for (const h of heads) if (h.line <= line) s = h; return s; };

// كل جملة بأعلى الملف: من أول تعليق فوقها مباشرة لآخر سطر فيها
const isHeadLine = i => heads.some(h => i >= h.line && i <= h.line + 2) || i <= tocEnd;
const stmts = ast.body.map(n => {
  let a = n.loc.start.line - 1;
  while (a > 0 && !isHeadLine(a - 1) && /^\/\*.*\*\/$|^\/\//.test(L[a - 1].trim()) && !L[a - 1].includes('════')) a--;
  const names = n.type === 'FunctionDeclaration' ? [n.id.name] : n.type === 'VariableDeclaration' ? n.declarations.map(d => d.id.name) : [];
  return { n, a, b: n.loc.end.line - 1, names, sec: secOf(n.loc.start.line - 1) };
});
for (const s of stmts) if (L[s.b].slice(s.n.loc.end.column).trim()) throw new Error('في كود بعد الجملة على نفس السطر: ' + (s.b + 1));

const Aidx = stmts.findIndex(s => s.names.length === 1 && s.names[0] === 'A' && s.n.declarations[0].init.type === 'ObjectExpression');
const Aobj = stmts[Aidx].n.declarations[0].init;

const remove = new Set(); // أسطر بتنشال من الملف الأصلي
const extraLines = new Map(); // سطر → نص بديل (لتقسيم let x=…, y=…)
const outFiles = plan.files.map(F => ({ F, parts: [] }));
const taken = new Map();
const take = (fi, key) => { if (taken.has(key)) throw new Error('مأخوذ مرتين: ' + key); taken.set(key, fi); };

plan.files.forEach((F, fi) => {
  const want = new Set(F.names || []);
  const starts = new Set(F.starts || []); // جمل بتنختار بأول سطر فيها (مثل V.idt = tdy();)
  const except = new Set(F.except || []); // أسماء بتضل بمكانها حتى لو قسمها انتقل
  for (const s of stmts) {
    const first = L[s.n.loc.start.line - 1].trim();
    const byStart = starts.has(first);
    if (byStart) starts.delete(first);
    if (s === stmts[Aidx]) { if (byStart || (s.sec && (F.secs || []).includes(s.sec.num))) throw new Error('A ما بينقل كامل'); continue; }
    if (taken.has('stmt:' + s.a)) continue; // اختارها ملف قبله
    const secHit = s.sec && (F.secs || []).includes(s.sec.num);
    let mv; // الأسماء اللي بتنتقل (أو كل الجملة)
    if (byStart || (secHit && !s.names.some(x => except.has(x)))) mv = 'all';
    else if (secHit) mv = s.names.filter(x => !except.has(x));
    else mv = s.names.filter(x => want.has(x));
    if (mv === 'all') s.names.forEach(x => want.delete(x)); else mv.forEach(x => want.delete(x));
    if (mv !== 'all' && mv.length === s.names.length && mv.length) mv = 'all';
    if (mv !== 'all' && !mv.length) continue;
    take(fi, 'stmt:' + s.a);
    for (let i = s.a; i <= s.b; i++) remove.add(i);
    if (mv === 'all') {
      outFiles[fi].parts.push({ line: s.a, sec: s.sec, text: L.slice(s.a, s.b + 1).join('\n') });
    } else {
      // جملة فيها أكثر من تعريف وبدنا بعضهم: بتنقسم لجمل منفصلة (نفس المعنى بالضبط)
      const kind = s.n.kind, keep = [], move = [];
      for (const d of s.n.declarations) (mv.includes(d.id.name) ? move : keep).push(kind + ' ' + src.slice(d.start, d.end) + ';');
      const lead = L.slice(s.a, s.n.loc.start.line - 1);
      extraLines.set(s.a, [...lead, ...keep].join('\n'));
      outFiles[fi].parts.push({ line: s.a, sec: s.sec, text: move.join('\n') });
    }
  }
  if (want.size) throw new Error('ما لقيت: ' + [...want].join(','));
  if (starts.size) throw new Error('ما لقيت جملة: ' + [...starts].join(' | '));
  const wantA = new Set(F.A || []);
  const props = [];
  for (const p of Aobj.properties) {
    const k = p.key.name || p.key.value;
    if (!wantA.has(k)) continue;
    wantA.delete(k); take(fi, 'A.' + k);
    let a = p.loc.start.line - 1, b = p.loc.end.line - 1;
    if (L[a].slice(0, p.loc.start.column).trim()) throw new Error('أمر A مش بأول السطر: ' + k);
    const after = L[b].slice(p.loc.end.column);
    if (after.trim() !== ',' && after.trim() !== '') throw new Error('بعد أمر A في إشي: ' + k + ' ' + after);
    for (let i = a; i <= b; i++) remove.add(i);
    props.push(src.slice(p.start, p.end) + ',');
  }
  if (wantA.size) throw new Error('ما لقيت بـ A: ' + [...wantA].join(','));
  if (props.length) outFiles[fi].A = props;
});

// الملفات الجديدة (أو "append": أوامر بتنضاف لآخر Object.assign(A,{…}) بملف موجود)
for (const { F, parts, A: props } of outFiles) {
  if (F.append) {
    if (parts.length) throw new Error('append بيقبل أوامر A بس');
    const t = fs.readFileSync(F.name, 'utf8').replace(/\n+$/, '');
    if (!t.endsWith('\n});') || !t.includes('Object.assign(A, {')) throw new Error('ما لقيت Object.assign(A,{…}) بآخر ' + F.name);
    fs.writeFileSync(F.name, t.slice(0, -3).replace(/,?\s*$/, ',\n') + (props || []).join('\n') + '\n});\n');
    continue;
  }
  parts.sort((x, y) => x.line - y.line);
  const o = ['/* ' + BAR, '   ' + F.name + ' — ' + F.title, ...(F.desc || []).map(d => '   ' + d), '   ' + BAR + ' */', ''];
  let cur = null;
  for (const p of parts) {
    if (p.sec !== cur) { cur = p.sec; o.push('', '/* ── ' + (cur ? cur.title : '') + ' ── */'); }
    o.push(p.text);
  }
  if (props) o.push('', '/* ── الأوامر (أزرار data-a=…) ── */', 'Object.assign(A, {', ...props, '});');
  fs.writeFileSync(F.name, o.join('\n') + '\n');
}

// الملف الأصلي: بدون الأسطر اللي انتقلت، وبدون عناوين الأقسام اللي فضيت، وفهرس جديد
const emptied = new Set(heads.filter(h => {
  const own = stmts.filter(s => s.sec === h);
  return own.length && own.every(s => remove.has(s.a) && !extraLines.has(s.a));
}).map(h => h.line));
const keptHeads = heads.filter(h => !emptied.has(h.line));
const renum = new Map(keptHeads.map((h, k) => [h.line, k + 1]));
const out = [];
const moved = outFiles.filter(x => x.parts.length || x.A).map(x => x.F.name);
for (let i = 0; i < L.length; i++) {
  if (i === tocStart) {
    out.push('/* ' + BAR, '   ' + plan.src + ' — قلب البرنامج. الأقسام بالترتيب:');
    keptHeads.forEach((h, k) => out.push('   ' + toAr(k + 1) + '. ' + h.title));
    if (moved.length) out.push('   (انتقل منه لملفات لحالها: ' + moved.join('، ') + ')');
    out.push('   (ترتيب الأسماء مهم: const/let ما بينستعملوا قبل ما ينعرّفوا)', '   ' + BAR + ' */');
    i = tocEnd; continue;
  }
  const h = heads.find(x => x.line === i);
  if (h) {
    if (emptied.has(i)) { i += 2; while (L[i + 1] === '' && out[out.length - 1] === '') i++; continue; }
    out.push(L[i], '   ' + toAr(renum.get(i)) + '. ' + h.title, L[i + 2]); i += 2; continue;
  }
  if (extraLines.has(i)) out.push(extraLines.get(i));
  if (remove.has(i)) continue;
  out.push(L[i]);
}
fs.writeFileSync(plan.src, out.join('\n'));
console.log('✓', moved.map(f => f + ' (' + fs.readFileSync(f, 'utf8').split('\n').length + ' سطر)').join('، '), '— ' + plan.src + ': ' + out.length + ' سطر');
