"""اختبار الاسترجاع من نسخة سحابية — على سيرفر وهمي ببيانات المحل الحقيقية.
ما بيتصل بـSupabase ولا بيغيّر أي بيانات حقيقية.
python tests/restore_test.py sales.html ShopData-latest.json
"""
import sys, json, pathlib
from playwright.sync_api import sync_playwright

HTML = pathlib.Path(sys.argv[1]).resolve()
SNAP = json.load(open(sys.argv[2], encoding='utf-8'))['data']

JS = r"""
async (snap) => {
  // ---------- سيرفر Supabase وهمي (جدول kv بالذاكرة) ----------
  const T = new Map(); // key coll|id -> {coll,id,data,updated_at}
  const key = (c, i) => c + '|' + i;
  const now = () => new Date().toISOString();
  function q(table) {
    const st = { f: [], op: 'select', rng: null, lim: null, rows: null, cols: '*' };
    const run = () => {
      let L = [...T.values()];
      for (const [k, op, v] of st.f) L = L.filter(r => {
        const x = k === 'coll' || k === 'id' || k === 'updated_at' ? r[k] : undefined;
        if (op === 'eq') return x == v; if (op === 'neq') return x != v; if (op === 'gt') return x > v; if (op === 'in') return v.includes(x); return true });
      if (st.op === 'delete') { L.forEach(r => T.delete(key(r.coll, r.id))); return { data: null, error: null } }
      if (st.op === 'upsert') { for (const r of st.rows) T.set(key(r.coll, r.id), { ...r, updated_at: r.updated_at || now() }); return { data: null, error: null } }
      L.sort((a, b) => a.updated_at < b.updated_at ? -1 : 1);
      if (st.rng) L = L.slice(st.rng[0], st.rng[1] + 1);
      if (st.lim) L = L.slice(0, st.lim);
      const data = L.map(r => ({ coll: r.coll, id: r.id, data: r.data, updated_at: r.updated_at }));
      if (st.single) return { data: data[0] || null, error: null };
      if (st.head) return { data: null, count: L.length, error: null };
      return { data, error: null };
    };
    const b = {
      select(c, o) { st.cols = c; if (o && o.head) st.head = true; return b }, eq(k, v) { st.f.push([k, 'eq', v]); return b },
      neq(k, v) { st.f.push([k, 'neq', v]); return b }, gt(k, v) { st.f.push([k, 'gt', v]); return b }, in(k, v) { st.f.push([k, 'in', v]); return b },
      order() { return b }, range(a, z) { st.rng = [a, z]; return b }, limit(n) { st.lim = n; return b }, maybeSingle() { st.single = true; return b },
      upsert(rows) { st.op = 'upsert'; st.rows = Array.isArray(rows) ? rows : [rows]; return b }, delete() { st.op = 'delete'; return b },
      then(ok, no) { try { ok(run()) } catch (e) { no ? no(e) : ok({ error: e }) } }
    };
    return b;
  }
  const cl = { from: q, rpc: async () => ({ error: { message: 'no rpc' } }), channel: () => ({ on() { return this }, subscribe() { return this } }), auth: { getSession: async () => ({ data: { session: {} } }) } };

  // ---------- "الوضع الحالي" على السيرفر: نسخة من بيانات المحل مع أضرار ----------
  const cur = JSON.parse(JSON.stringify(snap));
  const invIds = Object.keys(cur.invs).slice(-5); invIds.forEach(i => delete cur.invs[i]);          // 5 فواتير انمسحت
  const itId = Object.keys(cur.items)[0]; cur.items[itId] = { ...cur.items[itId], qty: 9999, price: 1 }; // مادة خربت
  cur.items['zz_garbage'] = { name: 'مادة غلط', qty: 1 };                                             // مادة زيادة
  for (const c in cur) for (const [i, o] of Object.entries(cur[c] || {})) T.set(key(c, i), { coll: c, id: i, data: o, updated_at: now() });
  T.set(key('_audit', 'a1'), { coll: '_audit', id: 'a1', data: { type: 'x' }, updated_at: now() });
  T.set(key('_backup', 'bk-1'), { coll: '_backup', id: 'bk-1', data: { ts: Date.now(), why: 'اختبار', d: snap }, updated_at: now() });

  // ---------- تشغيل الاسترجاع الحقيقي تبع البرنامج ----------
  for (const c of Object.keys(snap)) if (!D[c]) D[c] = {};
  window.SBR = { cl, cfg: {} }; sbQ.q = [];
  const reload = location.reload; let reloaded = false;
  try { Object.defineProperty(window, 'location', { value: { ...location, reload: () => { reloaded = true } } }) } catch (e) {}
  const t0 = performance.now();
  await sbRestore('bk-1');
  const ms = Math.round(performance.now() - t0);

  // ---------- المقارنة ----------
  const canon = v => v && typeof v == 'object' ? (Array.isArray(v) ? '[' + v.map(canon).join(',') + ']' : '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}') : JSON.stringify(v);
  const res = {};
  for (const c of Object.keys(D)) {
    const want = snap[c] || {}, have = [...T.values()].filter(r => r.coll === c);
    let diff = 0; for (const r of have) if (!(r.id in want) || canon(r.data) !== canon(want[r.id])) diff++;
    res[c] = { want: Object.keys(want).length, have: have.length, diff };
  }
  const bks = [...T.values()].filter(r => r.coll === '_backup').map(r => r.data.why);
  return { ms, res, auditKept: T.has(key('_audit', 'a1')), backups: bks,
           restoredInvoices: invIds.every(i => T.has(key('invs', i))), itemFixed: canon(T.get(key('items', itId)).data) === canon(snap.items[itId]),
           garbageGone: !T.has(key('items', 'zz_garbage')), delMark: T.has(key('_del', 'items|zz_garbage')),
           retention: await (async () => { for (const k of [...T.keys()]) if (k.startsWith('_backup|')) T.delete(k);
             const day = 864e5, n0 = Date.now(); for (let d = 0; d < 40; d++) T.set(key('_backup', 'bk-' + (n0 - d * day - 3600e3)), { coll: '_backup', id: 'bk-' + (n0 - d * day - 3600e3), data: { ts: 1 }, updated_at: now() });
             for (let h = 1; h <= 20; h++) T.set(key('_backup', 'bk-' + (n0 - h * 60e3)), { coll: '_backup', id: 'bk-' + (n0 - h * 60e3), data: { ts: 1 }, updated_at: now() });
             await doBackup('retention'); const ids = [...T.values()].filter(r => r.coll === '_backup').map(r => +r.id.slice(3));
             return { kept: ids.length, oldestDays: Math.round((n0 - Math.min(...ids)) / day) } })() };
}
"""

with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('**/*', lambda r: r.abort() if not r.request.url.startswith('file:') else r.continue_())
    pg.goto('file://' + str(HTML)); pg.wait_for_timeout(2500)
    r = pg.evaluate(JS, SNAP)
    print(json.dumps(r, ensure_ascii=False, indent=1))
    print('page errors:', errs[:3])
    ok = all(v['diff'] == 0 and v['have'] == v['want'] for v in r['res'].values()) and r['auditKept'] and r['restoredInvoices'] and r['itemFixed'] and r['garbageGone'] and 'قبل الاسترجاع' in r['backups'] and r['delMark']
    print('RESULT:', 'PASS' if ok else 'FAIL')
    b.close()
