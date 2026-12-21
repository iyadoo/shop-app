/* ===== كتلة 15 ===== */
/* v181: نسخة احتياطية حية على Firebase + تشغيل منه إذا وقف Supabase */
(function () {
  const K = 'AIzaSyBhOpQYnTbqDBCUfb0c3_wG3y5tSZqR2Cg',
    P = 'posiyad-52ed7';
  const ROOT = 'projects/' + P + '/databases/(default)/documents',
    API = 'https://firestore.googleapis.com/v1/';
  const QK = 'fbq',
    AK = 'fbauth2',
    SK = 'fbseed';
  let Q = [];
  try {
    Q = JSON.parse(localStorage.getItem(QK) || '[]');
  } catch (x) {}
  const st = { run: false, last: +(localStorage.getItem('fblast') || 0), err: '', seeding: false, seedN: 0, seedT: 0 };
  const qsave = () => {
    try {
      localStorage.setItem(QK, JSON.stringify(Q));
    } catch (x) {}
  };
  const enc = id => {
    let s = encodeURIComponent(String(id));
    if (s == '.' || s == '..') s = s.replace(/\./g, '%2E');
    return s;
  };
  const dname = (c, id) => ROOT + '/' + c + '/' + enc(id);
  const okC = c => c && c[0] != '_' && !/\//.test(c);
  const tmo = ms => {
    const a = new AbortController();
    setTimeout(() => a.abort(), ms);
    return a.signal;
  };
  /* v348: دخول Firebase لحاله. من v341 (حساب لكل موظف) الجهاز ما بيحفظ كلمة السر المشتركة، فـ Firebase كان يوقف على أي جهاز
     ما فيه دخول قديم محفوظ. هلأ المدير بيدخل Firebase مرة من كرت Firebase بالإعدادات، وبينحفظ الدخول (fbauth2) بس، مش كلمة السر */
  const fbAuth = () => {
    try {
      const a = JSON.parse(localStorage.getItem(AK) || 'null');
      return a && a.rt ? a : null;
    } catch (x) {
      return null;
    }
  };
  const fbCan = () => {
    const cf = (typeof sbCfg == 'function' && sbCfg()) || {};
    return !!(fbAuth() || (cf.email && (cf.pw || window.__sbpw)));
  };
  /* نسخة التجربة (staging و /test/) بياناتها وهمية: الدخول بينفع للتجربة بس، وما بينبعت منها ولا إشي على Firebase الحقيقي */
  const fbOn = () => !window.STAGING && fbCan();
  window.fbCan = fbCan;
  window.fbOn = fbOn;
  async function signIn(email, pw) {
    const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + K, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: pw, returnSecureToken: true }),
      signal: tmo(15000)
    }).then(x => x.json());
    /* v262: إنشاء الحسابات بـ Firebase مسكّر من لوحة التحكم، فما في محاولة إنشاء حساب من البرنامج */
    if (r && r.error && /EMAIL_NOT_FOUND|INVALID_LOGIN_CREDENTIALS|INVALID_PASSWORD|INVALID_EMAIL/.test(r.error.message || ''))
      throw new Error('Firebase: البريد الإلكتروني أو كلمة المرور غير صحيحة');
    if (!r || !r.idToken) throw new Error((r && r.error && r.error.message) || 'fb auth');
    const a = { id: r.idToken, rt: r.refreshToken, exp: Date.now() + (+r.expiresIn || 3600) * 1000 };
    localStorage.setItem(AK, JSON.stringify(a));
    return a.id;
  }
  async function tok(force) {
    let a = null;
    try {
      a = JSON.parse(localStorage.getItem(AK) || 'null');
    } catch (x) {}
    if (!force && a && a.id && a.exp > Date.now() + 60000) return a.id;
    let r;
    if (a && a.rt) {
      r = await fetch('https://securetoken.googleapis.com/v1/token?key=' + K, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(a.rt),
        signal: tmo(15000)
      }).then(x => x.json());
      if (r && r.id_token) {
        a = { id: r.id_token, rt: r.refresh_token, exp: Date.now() + (+r.expires_in || 3600) * 1000 };
        localStorage.setItem(AK, JSON.stringify(a));
        return a.id;
      }
    }
    /* الدخول المحفوظ ما عاد ينفع (كلمة السر تغيّرت أو الحساب انطفى): بنمسحه عشان الكرت يرجع يطلب الدخول */
    if (a && a.rt && r && r.error) localStorage.removeItem(AK);
    const cf = { ...((typeof sbCfg == 'function' && sbCfg()) || {}) };
    if (!cf.pw && window.__sbpw) cf.pw = window.__sbpw;
    if (!cf.email || !cf.pw) throw new Error('Firebase: سجّل الدخول من بطاقة Firebase في الإعدادات');
    return signIn(cf.email, cf.pw);
  }
  async function req(path, opt, retry) {
    const t = await tok(retry);
    opt = opt || {};
    opt.headers = Object.assign({}, opt.headers || {}, {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + t
    });
    opt.signal = opt.signal || tmo(30000);
    const r = await fetch(API + path, opt);
    if ((r.status == 401 || r.status == 403) && !retry)
      return req(path, Object.assign({}, opt, { signal: null }), true);
    if (!r.ok) {
      let m = '';
      try {
        m = (await r.json()).error.message;
      } catch (x) {}
      throw new Error('Firebase ' + r.status + (m ? ': ' + m : ''));
    }
    return r.json();
  }
  const wr = op => {
    const ts = String(op.ts || Date.now());
    return op.t == 'del'
      ? [
          { delete: dname(op.c, op.id) },
          {
            update: {
              name: ROOT + '/_del/' + enc(op.c + '|' + op.id),
              fields: {
                c: { stringValue: op.c },
                id: { stringValue: String(op.id) },
                ts: { integerValue: ts },
                u: { integerValue: ts }
              }
            }
          }
        ]
      : [
          {
            update: {
              name: dname(op.c, op.id),
              fields: { d: { stringValue: JSON.stringify(op.o) }, u: { integerValue: ts } }
            }
          }
        ];
  };
  async function commit(ops) {
    return req(ROOT + ':commit', { method: 'POST', body: JSON.stringify({ writes: ops.flatMap(wr) }) });
  }
  function batches(ops) {
    const B = [];
    let cur = [],
      sz = 0;
    for (const o of ops) {
      const n = o.t == 'del' ? 100 : JSON.stringify(o.o).length + 200;
      if (cur.length && (cur.length >= 240 || sz + n > 4e6)) {
        B.push(cur);
        cur = [];
        sz = 0;
      }
      cur.push(o);
      sz += n;
    }
    if (cur.length) B.push(cur);
    return B;
  }
  window.fbMirror = op => {
    /* v348: جهاز ما إله دخول Firebase (الكاشير) ما بيجمّع طابور؛ المطابقة من جهاز المدير بتكمّل الناقص */
    if (!op || !okC(op.c) || (op.t != 'set' && op.t != 'del') || !fbOn()) return;
    const i = Q.findIndex(x => x.c == op.c && x.id == op.id);
    if (i >= 0) Q.splice(i, 1);
    /* v313: مفتاح Gemini ما بيروح على Firebase */
    const o = op.t == 'set' ? (op.c == 'meta' && op.id == 'ai' ? aiNoKey(op.o) : op.o) : undefined;
    Q.push({ t: op.t, c: op.c, id: String(op.id), o, ts: op.ts || Date.now() });
    qsave();
    clearTimeout(st.tm);
    st.tm = setTimeout(fbFlush, 1500);
  };
  async function fbFlush() {
    if (st.run || !Q.length || !navigator.onLine || !fbOn()) return;
    st.run = true;
    try {
      while (Q.length) {
        const part = batches(Q.slice(0, 400))[0];
        await commit(part);
        const done = new Set(part);
        Q = Q.filter(x => !done.has(x));
        qsave();
        st.last = Date.now();
        localStorage.setItem('fblast', String(st.last));
        st.err = '';
      }
    } catch (x) {
      st.err = x.message || String(x);
    } finally {
      st.run = false;
    }
  }
  window.fbFlush = fbFlush;
  window.__fbx = { req, ROOT, enc, Q: () => Q };
  window.fbDiag = async () => {
    const o = { q: Q.length, err: st.err, last: st.last };
    const t0 = performance.now();
    o.seed = await seedDone();
    o.rt = Math.round(performance.now() - t0);
    if (o.seed < 0) return o;
    const bad = [];
    let tot = 0;
    for (const c of Object.keys(D)) {
      if (!okC(c)) continue;
      const r = await req(ROOT + ':runAggregationQuery', {
        method: 'POST',
        body: JSON.stringify({
          structuredAggregationQuery: {
            structuredQuery: { from: [{ collectionId: c }] },
            aggregations: [{ alias: 'n', count: {} }]
          }
        })
      });
      const a = r && r[0] && r[0].result && r[0].result.aggregateFields;
      const n = +((a && a.n && a.n.integerValue) || 0);
      tot += n;
      const loc = Object.keys(D[c] || {}).length;
      if (n !== loc) bad.push(c + ' fb=' + n + ' local=' + loc);
    }
    o.bad = bad;
    o.tot = tot;
    return o;
  };
  async function seedDone() {
    try {
      const r = await req(ROOT + '/_sys/seed', { method: 'GET' });
      return r && r.fields ? +((r.fields.ts && r.fields.ts.integerValue) || 1) : 0;
    } catch (x) {
      return /404/.test(x.message) ? 0 : -1;
    }
  }
  async function fbSeed(manual) {
    if (st.seeding) return;
    st.seeding = true;
    st.err = '';
    try {
      const ops = [];
      for (const c of Object.keys(D))
        if (okC(c))
          for (const [id, o] of Object.entries(D[c] || {}))
            ops.push({ t: 'set', c, id: String(id), o: c == 'meta' && id == 'ai' ? aiNoKey(o) : o });
      st.seedT = ops.length;
      st.seedN = 0;
      rr();
      for (const b of batches(ops)) {
        await commit(b);
        st.seedN += b.length;
        rr();
      }
      await req(ROOT + ':commit', {
        method: 'POST',
        body: JSON.stringify({
          writes: [
            {
              update: {
                name: ROOT + '/_sys/seed',
                fields: { ts: { integerValue: String(Date.now()) }, n: { integerValue: String(ops.length) } }
              }
            }
          ]
        })
      });
      localStorage.setItem(SK, String(Date.now()));
      st.last = Date.now();
      localStorage.setItem('fblast', String(st.last));
      if (manual) toast('تم رفع كل البيانات على Firebase (' + ops.length + ' سجل)');
    } catch (x) {
      st.err = x.message || String(x);
      if (manual) toast('تعذر الرفع على Firebase: ' + st.err);
    } finally {
      st.seeding = false;
      rr();
    }
  }
  const rr = () => {
    if (V.tab == 'set' && can('set')) render(true);
  };
  async function boot() {
    try {
      if (!(window.SBR && window.SBR.cl) || window.SBOFF || !V.mr || !navigator.onLine || !fbOn()) return setTimeout(boot, 20000);
      if (!localStorage.getItem(SK)) {
        const s = await seedDone();
        if (s > 0) localStorage.setItem(SK, String(s));
        else if (s == 0) await fbSeed(false);
        else return setTimeout(boot, 60000);
      }
    } catch (x) {
      setTimeout(boot, 60000);
    }
  }
  setTimeout(boot, 25000);
  setInterval(fbFlush, 20000);
  window.addEventListener('online', () => setTimeout(fbFlush, 3000));
  A.fbseed = () => {
    if (!(window.SBR && window.SBR.cl) || window.SBOFF) return toast('يجب توفر اتصال بالإنترنت وأن يكون Supabase يعمل');
    if (
      !confirm(
        I18N.tr(
          'رفع نسخة كاملة من كل البيانات على Firebase؟ (تقريباً ' +
            Object.keys(D).reduce((a, c) => a + Object.keys(D[c] || {}).length, 0) +
            ' سجل)'
        )
      )
    )
      return;
    fbSeed(true);
  };
  A.fbsync = () => {
    fbFlush().then(() => {
      toast(Q.length ? 'لا يزال هناك ' + Q.length + ' عملية — ' + (st.err || 'تحقق من الإنترنت') : 'Firebase محدّث ✓');
      rr();
    });
  };
  A.fblogin = async () => {
    const em = ($('#fbem') || {}).value || '',
      pw = ($('#fbpw') || {}).value || '';
    if (!em.trim() || !pw) return toast('اكتب البريد الإلكتروني وكلمة المرور');
    st.err = '';
    try {
      await signIn(em.trim(), pw);
      toast('تم الدخول على Firebase ✓');
      st.err = '';
      boot();
      fbFlush();
      if (window.xsync) setTimeout(() => window.xsync(false), 3000);
    } catch (x) {
      st.err = x.message || String(x);
    }
    rr();
  };
  A.fblogout = () => {
    if (!confirm(I18N.tr('الخروج من Firebase على هذا الجهاز؟ (تبقى النسخة على Firebase كما هي)'))) return;
    localStorage.removeItem(AK);
    Q = [];
    qsave();
    rr();
  };
  function card() {
    if (!fbCan())
      return `<div class=card><h3 style="margin:0 0 6px">نسخة Firebase الاحتياطية</h3><p class=mut style="margin:0 0 8px">هذا الجهاز غير مسجّل الدخول على Firebase، فلا تُرسل منه نسخة إلى Firebase ولا تتم منه المطابقة. سجّل الدخول بحساب Firebase مرة واحدة على جهاز المدير. لا تُحفظ كلمة المرور على الجهاز.</p>${st.err ? `<p class=bad style="margin:6px 2px">${e(st.err)}</p>` : ''}
<div class=kv><span>البريد الإلكتروني</span><input id=fbem type=email dir=ltr autocomplete=username></div><div class=kv><span>كلمة المرور</span><input id=fbpw type=password dir=ltr autocomplete=current-password></div>
<div class=btns><button data-a=fblogin>دخول Firebase</button></div></div>`;
    const sd = +(localStorage.getItem(SK) || 0),
      f = t => (t ? new Date(t).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' }) : '—');
    const stat = st.seeding
      ? `⏳ جاري الرفع الكامل: ${st.seedN} / ${st.seedT}`
      : !sd
        ? '⏳ لم تُرفع النسخة الكاملة بعد (تُرفع تلقائياً)'
        : Q.length
          ? `↻ ${Q.length} عملية بالانتظار`
          : '✓ محدّث';
    if (window.STAGING)
      return `<div class=card><h3 style="margin:0 0 6px">نسخة Firebase الاحتياطية</h3><p class=mut style="margin:0 0 8px">✓ تم الدخول على Firebase. هذه نسخة التجربة، فلا يُرسل منها شيء إلى Firebase.</p>
<div class=btns><button data-a=fblogout>خروج من Firebase</button></div></div>`;
    return `<div class=card><h3 style="margin:0 0 6px">نسخة Firebase الاحتياطية</h3><p class=mut style="margin:0 0 8px">كل عملية بيع أو تعديل تُحفظ على Supabase وفي الوقت نفسه تُرسل نسخة منه إلى Firebase. إذا توقف Supabase، يعمل البرنامج من النسخة المحفوظة على الجهاز.</p>
<div class=kv><span>الحالة</span><b>${e(stat)}</b></div><div class=kv><span>آخر مزامنة</span><b dir=ltr>${e(f(st.last))}</b></div><div class=kv><span>النسخة الكاملة</span><b dir=ltr>${e(f(sd))}</b></div>${st.err ? `<p class=bad style="margin:6px 2px">${e(st.err)}</p>` : ''}
<div class=btns><button data-a=fbsync>مزامنة الآن</button><button data-a=fbseed>رفع نسخة كاملة من جديد</button>${fbAuth() ? '<button data-a=fblogout>خروج من Firebase</button>' : ''}</div></div>`;
  }
  try {
    const k = T.findIndex(t => t[0] == 'set');
    if (k >= 0 && !T[k].fb) {
      const f = T[k][2];
      T[k][2] = () => {
        const h = f();
        /* v359: كرت الإعدادات بصفحة «الإعدادات» بس، مش بصفحات الأقسام */
        return can('set') && (V.sg || 'sys') == 'sys' ? h + card() : h;
      };
      T[k].fb = 1;
    }
  } catch (x) {
    console.error('v181', x);
  }
})();

/* ===== كتلة 16 ===== */
/* v183: مطابقة تلقائية بين Supabase و Firebase — أي جهاز بيرحّل الناقص من خادم للثاني */
(function () {
  const XK = 'xsync',
    FK = 'xsyncfix',
    OK = 'xsyncok',
    MARGIN = 30 * 60e3,
    EVERY = 10 * 60e3;
  const st = {
    run: false,
    last: +(localStorage.getItem(OK) || 0),
    fixed: +(localStorage.getItem(FK) || 0),
    lastN: 0,
    newer: 0,
    err: ''
  };
  window.xsInfo = () => st;
  const canon = v => {
    if (v === null || typeof v != 'object') return JSON.stringify(v === undefined ? null : v);
    if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
    return (
      '{' +
      Object.keys(v)
        .filter(k => v[k] !== undefined)
        .sort()
        .map(k => JSON.stringify(k) + ':' + canon(v[k]))
        .join(',') +
      '}'
    );
  };
  const okC = c => c && c[0] != '_' && !/[\/|]/.test(c);
  async function sChanges(cl, since) {
    const out = [],
      iso = new Date(since).toISOString();
    for (let a = 0; ; a += 1000) {
      const r = await cl
        .from('kv')
        .select('coll,id,data,updated_at')
        .gt('updated_at', iso)
        .neq('coll', '_backup')
        .order('updated_at')
        .order('id')
        .range(a, a + 999);
      if (r.error) throw r.error;
      out.push(...r.data);
      if (r.data.length < 1000) break;
    }
    return out;
  }
  async function fChanges(x, since) {
    const out = [];
    for (const c of [...Object.keys(D).filter(okC), '_del']) {
      let start = null;
      for (let g = 0; g < 100; g++) {
        const q = {
          structuredQuery: {
            from: [{ collectionId: c }],
            where: {
              fieldFilter: { field: { fieldPath: 'u' }, op: 'GREATER_THAN', value: { integerValue: String(since) } }
            },
            orderBy: [{ field: { fieldPath: 'u' }, direction: 'ASCENDING' }],
            limit: 300
          }
        };
        if (start) q.structuredQuery.startAt = { values: [{ integerValue: start }], before: false };
        const r = await x.req(x.ROOT + ':runQuery', { method: 'POST', body: JSON.stringify(q) });
        const docs = (Array.isArray(r) ? r : []).filter(d => d.document).map(d => d.document);
        docs.forEach(d => out.push({ c, d }));
        if (docs.length < 300) break;
        start = docs[docs.length - 1].fields.u.integerValue;
      }
    }
    return out;
  }
  const put = (M, k, v) => {
    const o = M.get(k);
    if (!o || v.ts > o.ts) M.set(k, v);
  };
  async function xsync(manual) {
    const x = window.__fbx,
      R = window.SBR;
    if (st.run || !x || !R || !R.cl || window.SBOFF || !navigator.onLine || !localStorage.getItem('fbseed') || !window.fbOn())
      return manual && toast('تحتاج المطابقة إلى أن يعمل الخادمان وأن يتوفر الإنترنت');
    st.run = true;
    st.err = '';
    const t0 = Date.now();
    let fixed = 0;
    try {
      let since = +(localStorage.getItem(XK) || 0);
      if (!since) since = t0 - 10 * 60e3;
      else since -= MARGIN;
      const S = new Map(),
        F = new Map();
      for (const r of await sChanges(R.cl, since)) {
        const ts = Date.parse(r.updated_at) || 0;
        if (r.coll == '_del') {
          const d = r.data || {};
          if (okC(d.c) && d.id != null)
            put(S, d.c + '|' + d.id, { c: d.c, id: String(d.id), del: true, ts: +d.ts || ts });
        } else if (okC(r.coll)) put(S, r.coll + '|' + r.id, { c: r.coll, id: String(r.id), data: r.data, ts });
      }
      for (const { c, d } of await fChanges(x, since)) {
        const f = d.fields || {};
        const ts = +((f.u && f.u.integerValue) || 0);
        if (c == '_del') {
          const cc = f.c && f.c.stringValue,
            id = f.id && f.id.stringValue;
          if (okC(cc) && id != null)
            put(F, cc + '|' + id, { c: cc, id, del: true, ts: +(f.ts && f.ts.integerValue) || ts });
        } else {
          let data = null;
          try {
            data = JSON.parse(f.d.stringValue);
          } catch (e) {
            continue;
          }
          put(F, c + '|' + decodeURIComponent(d.name.split('/').pop()), {
            c,
            id: decodeURIComponent(d.name.split('/').pop()),
            data,
            ts
          });
        }
      }
      const pend = new Set([...sbFlat(sbQ.q), ...x.Q()].filter(o => o && o.c).map(o => o.c + '|' + o.id));
      /* v338: المطابقة باتجاه واحد: Supabase ← Firebase. السجل اللي بـ Firebase أحدث أو مش موجود بـ Supabase بينعد بس (st.newer) وما بينكتب على Supabase ولا بينكتب فوقه */
      const toF = [];
      let newer = 0;
      for (const k of new Set([...S.keys(), ...F.keys()])) {
        if (pend.has(k)) continue;
        const s = S.get(k),
          f = F.get(k);
        if (s && f) {
          if (s.del && f.del) continue;
          if (!s.del && !f.del && canon(s.data) == canon(f.data)) continue;
          if (f.ts > s.ts) newer++;
          else toF.push(s);
        } else if (s) toF.push(s);
        else newer++;
      }
      for (let i = 0; i < toF.length; i += 200) {
        const w = [];
        for (const o of toF.slice(i, i + 200)) {
          const nm = x.ROOT + '/' + o.c + '/' + x.enc(o.id);
          if (o.del) {
            w.push({ delete: nm });
            w.push({
              update: {
                name: x.ROOT + '/_del/' + x.enc(o.c + '|' + o.id),
                fields: {
                  c: { stringValue: o.c },
                  id: { stringValue: o.id },
                  ts: { integerValue: String(o.ts) },
                  u: { integerValue: String(o.ts) }
                }
              }
            });
          } else
            w.push({
              update: {
                name: nm,
                fields: { d: { stringValue: JSON.stringify(o.data) }, u: { integerValue: String(o.ts) } }
              }
            });
        }
        await x.req(x.ROOT + ':commit', { method: 'POST', body: JSON.stringify({ writes: w }) });
        fixed += Math.min(200, toF.length - i);
      }
      localStorage.setItem(XK, String(t0));
      st.last = Date.now();
      localStorage.setItem(OK, String(st.last));
      st.lastN = fixed;
      st.newer = newer;
      if (fixed) {
        st.fixed += fixed;
        localStorage.setItem(FK, String(st.fixed));
      }
      if (manual)
        toast(
          (fixed ? 'تم تحديث Firebase من Supabase — ' + fixed + ' سجل' : 'Firebase مطابق لـ Supabase ✓') +
            (newer ? ' — ' + newer + ' سجل في Firebase أحدث ولم يُنسخ' : '')
        );
    } catch (e) {
      st.err = e.message || String(e);
      if (manual) toast('تعذرت المطابقة: ' + st.err);
    } finally {
      st.run = false;
      if (V.tab == 'set' && can('set')) render(true);
    }
  }
  window.xsync = xsync;
  setTimeout(function go() {
    xsync(false);
    setTimeout(go, EVERY);
  }, 60e3);
  window.addEventListener('online', () => setTimeout(() => xsync(false), 20e3));
  A.xsync = () => xsync(true);
  function card() {
    const f = t => (t ? new Date(t).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' }) : '—');
    return `<div class=card><h3 style="margin:0 0 6px">المطابقة بين الخادمين</h3><p class=mut style="margin:0 0 8px">كل 10 دقائق، يقارن البرنامج Firebase مع Supabase، وأي سجل ناقص أو أقدم في Firebase يُنسخ من Supabase. لا يُنسخ شيء من Firebase إلى Supabase أبداً.</p>
<div class=kv><span>آخر مطابقة</span><b dir=ltr>${e(f(st.last))}</b></div><div class=kv><span>سجلات رُحِّلت (آخر مرة / المجموع)</span><b>${st.lastN} / ${st.fixed}</b></div>${st.newer ? `<div class=kv><span>سجلات في Firebase أحدث ولم تُنسخ</span><b>${st.newer}</b></div>` : ''}${st.err ? `<p class=bad style="margin:6px 2px">${e(st.err)}</p>` : ''}
<div class=btns><button data-a=xsync>${st.run ? '⏳ جاري المطابقة…' : 'طابق الآن'}</button></div></div>`;
  }
  try {
    const k = T.findIndex(t => t[0] == 'set');
    if (k >= 0 && !T[k].xs) {
      const f = T[k][2];
      T[k][2] = () => {
        const h = f();
        /* v359: كرت الإعدادات بصفحة «الإعدادات» بس، مش بصفحات الأقسام */
        return can('set') && (V.sg || 'sys') == 'sys' ? h + card() : h;
      };
      T[k].xs = 1;
    }
  } catch (x) {
    console.error('v183', x);
  }
})();
