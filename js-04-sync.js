/* ════════════════════════════════════════════════════════════
   js-04-sync.js — المزامنة مع السحابة (Supabase)
   الاتصال، طابور العمليات، النسخ الاحتياطي على السحابة والاسترجاع.
   ════════════════════════════════════════════════════════════ */

/* ── السحابة Supabase: المزامنة، الطابور، النسخ والاسترجاع ── */
const SBL = [
  'lib/supabase.min.js',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js'
];
const sbCfg = () => {
  try {
    const c = JSON.parse(localStorage.getItem('sbcfg') || 'null');
    return c && c.url && c.key ? c : null;
  } catch (x) {
    return null;
  }
};
const sbLib = () =>
  window.supabase && window.supabase.createClient
    ? Promise.resolve()
    : libLoad(
        SBL,
        'sha384-GFr3yTh5lJznCbZfpTtXnwboFsxqtTQoeTZCRHhE0579KrRmlCzen5AA8ohaB5ug',
        () => window.supabase && window.supabase.createClient
      ).catch(() => {
        throw new Error('تعذر تحميل مكتبة Supabase (تحقق من الإنترنت)');
      });
/* v346: قفل جلسة Supabase بمهلة. مكتبة Supabase بتستنى قفل المتصفح للأبد (-1)؛ بسفاري الآيفون صفحة البرنامج الثانية
   اللي بالخلفية بتتجمّد وهي ماسكة القفل، فالصفحة الجديدة بتضل على «جاري التحميل...» وما بتبعث ولا طلب.
   هلق: لو القفل محجوز أكثر من 3 ثواني بنكمل بدونه */
const sbLockStuck = {};
const sbLock = async (name, t, fn) => {
  const L = navigator.locks;
  if (!L || !L.request) return fn();
  /* لو القفل علق مرة بهالصفحة: ما بنستنى مرة ثانية — بناخده لو فاضي، وإلا بنكمل بدونه */
  if (sbLockStuck[name] && t !== 0) return L.request(name, { mode: 'exclusive', ifAvailable: true }, async k => fn());
  if (t === 0)
    return L.request(name, { mode: 'exclusive', ifAvailable: true }, async k => {
      if (!k) {
        const e = new Error('lock busy');
        e.isAcquireTimeout = true;
        throw e;
      }
      return fn();
    });
  const ac = new AbortController(),
    tm = setTimeout(() => ac.abort(), t > 0 ? Math.min(t, 3000) : 3000);
  let got = false;
  try {
    return await L.request(name, { mode: 'exclusive', signal: ac.signal }, async () => {
      got = true;
      clearTimeout(tm);
      return fn();
    });
  } catch (x) {
    if (!got && ac.signal.aborted) {
      sbLockStuck[name] = 1;
      return fn();
    }
    throw x;
  } finally {
    clearTimeout(tm);
  }
};
const sbAuthOpt = () => ({ persistSession: true, autoRefreshToken: true, storage: window.localStorage, lock: sbLock });
/* v346: لو البرنامج لسا على «جاري التحميل» بعد 7 ثواني بنكتب المرحلة؛ بعد 20 ثانية بنفتح شاشة الدخول مهما صار.
   v347: بتشتغل مع كل فتحة (مش بس لما في ربط سحابة)، وبتكتب رقم النسخة كمان، ولو شاشة الدخول ما انرسمت بنرسمها مباشرة */
function sbBootWatch() {
  if (sbBootWatch.on) return;
  sbBootWatch.on = 1;
  const nm = { lib: 'مكتبة السحابة', session: 'جلسة الدخول', idb: 'النسخة المحلية', data: 'البيانات' };
  setTimeout(async () => {
    if (V.mr || V.lgm != 'load') return;
    let v = 0;
    try {
      v = await window.__runVer;
    } catch (x) {}
    const el = document.querySelector('#lg .box .mut');
    if (el && !V.mr && V.lgm == 'load')
      el.textContent = 'جاري التحميل... (' + (nm[window.__bst] || window.__bst || 'البداية') + (v ? ' · نسخة ' + v : '') + ')';
  }, 7000);
  setTimeout(() => {
    if (V.mr && V.lgm != 'load') return;
    V.mr = true;
    try {
      lgUpdate();
      render();
    } catch (x) {}
    if (V.lgm == 'load' && !V.li)
      try {
        const m = staffOn() ? 'in' : 'new';
        V.lgm = m;
        $('#lg').style.display = 'flex';
        lgIn(m);
      } catch (x) {}
  }, 20000);
}
async function sbClient(c) {
  await sbLib();
  window.__bst = 'session';
  const cl = window.supabase.createClient(c.url.replace(/\/+$/, ''), c.key, { auth: sbAuthOpt() });
  const g = await cl.auth.getSession();
  /* v339: وضع الحسابات: ما في كلمة مرور مشتركة — بدون جلسة الموظف لازم يدخل من شاشة الدخول */
  if (c.users) {
    const s = g.data && g.data.session;
    /* v340: جلسة الحساب المشترك القديم بتضل محفوظة (السيرفر بيطلبها لإنشاء المالك أول مرة) بس ما بتنحسب دخول موظف */
    if (!s || !STF.staffMail(s.user && s.user.email)) throw new Error('login');
    STF.uid = s.user.id;
    return cl;
  }
  if (!(g.data && g.data.session)) {
    const pw = c.pw || window.__sbpw || (await (window.sbAskPw ? sbAskPw(c.email) : Promise.resolve('')));
    if (!pw) throw new Error('يلزم إدخال كلمة مرور حساب Supabase');
    const r = await cl.auth.signInWithPassword({ email: c.email, password: pw });
    if (!r.error) window.__sbpw = pw;
    if (r.error) throw new Error(r.error.message || 'فشل تسجيل الدخول');
  }
  return cl;
}
/* v298: تنزيل كل البيانات من Supabase صار مرة باليوم (sbfull = وقت آخر تنزيل كامل ناجح)؛ باقي الفتحات بتجيب اللي تغيّر بس (R.delta) */
const sbFullDue = () => {
  try {
    return Date.now() - (+localStorage.getItem('sbfull') || 0) > 864e5;
  } catch (x) {
    return true;
  }
};
/* v354: طابور العمليات اللي ما انرفعت: نسخة أساسية بـ IndexedDB (قاعدة `shopq`) ونسخة ثانية بـ localStorage (`sbq`، نفس الشكل
   القديم عشان لو رجعنا لنسخة أقدم ما يضيع إشي). كل نسخة معها وقت (`ts`) وبصمة؛ بالفتح بنوخذ الأحدث (`sbQload`).
   الطابور ما بينحفظ قبل ما ينقرأ (`sbQ.ready`)، والتبويب اللي مش ماسك البرنامج ما بيكتب فوقه (بيحط عملياته على جنب `sbqo:`) */
const SBQK = 'sbq',
  SBQT = 'sbqt',
  SBQD = 'sbqdone',
  SBCK = 'sbcache',
  SBKEEP = 14,
  sbQ = { q: [], run: false, t: null, had: false, ready: false, ls: true, db: null, wp: null, dbp: null, warn: 0 };
try {
  sbQ.q = JSON.parse(localStorage.getItem(SBQK) || '[]');
} catch (x) {}
/* v276: حالة الاتصال بشريط شاشة البيع (بدل الشريط العائم): أخضر = متصل، أحمر = ما في إنترنت أو الحفظ على السحابة فشل */
function connInfo() {
  if (!db && !sbCfg()) return ['mut', 'محلي', ''];
  const q = sbQ.q,
    n = q.length,
    wt = n ? ' · ' + n + ' بالانتظار' : '';
  if (!navigator.onLine || (window.SBOFF && !(n && q[0].err)))
    return [
      'bad',
      'غير متصل' + wt,
      'البيانات من آخر مزامنة: ' +
        (window.__lastSync
          ? new Date(window.__lastSync).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })
          : 'غير معروفة')
    ];
  if (n && q[0].err) return ['bad', 'تعذر الحفظ على السحابة' + wt, String(q[0].err).slice(0, 200)];
  /* v354: الطابور مش محفوظ على الجهاز (لا IndexedDB ولا localStorage) */
  if (sbQbad()) return ['bad', 'تعذر الحفظ على الجهاز' + wt, 'لا تغلق البرنامج قبل أن تُرفع العمليات للسحابة'];
  if (!db) return ['mut', 'محلي', ''];
  return ['ok', n ? 'متصل · جاري المزامنة ' + n : 'متصل', ''];
}
function sbStatus() {
  const [c, t, ti] = connInfo(),
    el = document.querySelector('.stat .cnn'),
    w = document.querySelector('.sbr .cst');
  if (el) {
    el.className = 'cnn ' + c;
    el.textContent = '● ' + t;
    el.title = ti;
  }
  if (w) w.classList.toggle('off', c == 'bad');
}
const sbQid = () => 'q' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
/* بصمة نص الطابور بـ localStorage: لو نسخة قديمة من البرنامج غيّرته (بدون sbqt) بنعرف وبناخده هو */
const sbQh = s => {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return s.length + '.' + (h >>> 0).toString(36);
};
const sbQdb = () =>
  sbQ.dbp ||
  (sbQ.dbp = new Promise(ok => {
    setTimeout(() => ok(null), 4000);
    try {
      const r = indexedDB.open('shopq', 1);
      r.onupgradeneeded = () => {
        try {
          r.result.createObjectStore('q');
        } catch (x) {}
      };
      r.onsuccess = () => ok(r.result);
      r.onerror = () => ok(null);
    } catch (x) {
      ok(null);
    }
  }));
/* معاملة وحدة على قاعدة الطابور؛ بتخلص لما تنكتب فعلاً على الجهاز (oncomplete) */
const sbQidb = (mode, f) =>
  sbQdb().then(
    d =>
      new Promise((ok, no) => {
        if (!d) return no(new Error('no idb'));
        let t, r;
        try {
          t = d.transaction('q', mode, { durability: 'strict' });
          r = f(t.objectStore('q'));
        } catch (x) {
          return no(x);
        }
        t.oncomplete = () => ok(r);
        t.onerror = t.onabort = () => no(t.error || new Error('idb'));
      })
  );
/* لو الطابور مش محفوظ لا بـ IndexedDB ولا بـ localStorage: تنبيه واضح (مرة كل دقيقة) والشريط بيصير أحمر */
const sbQbad = () => sbQ.q.length > 0 && !sbQ.ls && sbQ.db === false;
function sbQwarn() {
  if (!sbQbad() || Date.now() - sbQ.warn < 60e3) return;
  sbQ.warn = Date.now();
  try {
    toast('⚠ تعذر حفظ العمليات على هذا الجهاز — لا تغلق البرنامج قبل أن تُرفع للسحابة (تأكد من الإنترنت)');
  } catch (x) {}
}
const sbQsave = () => {
  if (!sbQ.ready) return sbStatus();
  for (const o of sbQ.q) if (o && !o.qid) o.qid = sbQid();
  /* تبويب ثاني أخذ البرنامج (أو هالتبويب خسره): ما بنكتب فوق طابوره، عملياتنا بتنحط على جنب وهو بياخذها */
  if (sbTab.lost || (sbTab.lk && sbTabOther())) {
    sbTabLost();
    sbQorph();
    return sbStatus();
  }
  const ts = Date.now(),
    js = JSON.stringify(sbQ.q);
  try {
    localStorage.setItem(SBQK, js);
    localStorage.setItem(SBQT, ts + ':' + sbQh(js));
    sbQ.ls = true;
  } catch (x) {
    sbQ.ls = false;
  }
  const cp = JSON.parse(js);
  sbQ.wp = sbQidb('readwrite', st => st.put({ ts, q: cp }, 'q')).then(
    () => {
      sbQ.db = true;
      sbStatus();
    },
    () => {
      sbQ.db = false;
      sbQwarn();
      sbStatus();
    }
  );
  sbQwarn();
  sbStatus();
};
/* عمليات تبويب خسر البرنامج: بتنحفظ باسمه، والتبويب اللي ماسك البرنامج بياخذها (sbQadopt) */
function sbQorph() {
  if (!sbQ.q.length) return;
  const js = JSON.stringify(sbQ.q);
  try {
    localStorage.setItem('sbqo:' + sbTab.id, js);
  } catch (x) {}
  sbQidb('readwrite', st => st.put({ ts: Date.now(), q: JSON.parse(js) }, 'o:' + sbTab.id)).catch(() => {});
}
/* العمليات اللي انرفعت (آخر 300) — عشان عملية من تبويب ثاني ما تنرفع مرتين */
const sbQdone = () => {
  try {
    return JSON.parse(localStorage.getItem(SBQD) || '[]');
  } catch (x) {
    return [];
  }
};
function sbQmark(op) {
  if (!op || !op.qid) return;
  try {
    const L = sbQdone();
    L.push(op.qid);
    localStorage.setItem(SBQD, JSON.stringify(L.slice(-300)));
  } catch (x) {}
}
/* ضم العمليات اللي انحطت على جنب (من localStorage و IndexedDB) للطابور، بدون تكرار */
function sbQadopt(idbO) {
  const have = new Set(sbQ.q.map(x => x && x.qid)),
    done = new Set(sbQdone()),
    ks = [];
  let n = 0;
  const take = L => {
    for (const o of Array.isArray(L) ? L : [])
      if (o && o.qid && !have.has(o.qid) && !done.has(o.qid)) {
        have.add(o.qid);
        sbQ.q.push(o);
        n++;
      }
  };
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('sbqo:') && k != 'sbqo:' + sbTab.id) ks.push(k);
    }
  } catch (x) {}
  for (const k of ks)
    try {
      take(JSON.parse(localStorage.getItem(k) || '[]'));
    } catch (x) {}
  for (const [k, v] of idbO || []) if (k != 'o:' + sbTab.id) take(v && v.q);
  if (n) sbQsave();
  if (sbTab.lost) return n;
  for (const k of ks)
    try {
      localStorage.removeItem(k);
    } catch (x) {}
  const ik = (idbO || []).map(x => x[0]).filter(k => k != 'o:' + sbTab.id);
  if (ik.length) sbQidb('readwrite', st => ik.forEach(k => st.delete(k))).catch(() => {});
  return n;
}
/* بالفتح (بعد ما هالتبويب يمسك البرنامج): بنقرأ النسختين وبناخذ الأحدث، وبنضم أي عمليات على جنب */
async function sbQload() {
  let ls = null,
    lt = 0,
    lsRaw = null,
    rec = null,
    orph = [];
  try {
    lsRaw = localStorage.getItem(SBQK);
    ls = JSON.parse(lsRaw || 'null');
    const t = String(localStorage.getItem(SBQT) || '').split(':');
    /* البصمة مش مطابقة = نسخة قديمة من البرنامج كتبت الطابور بعدنا ← هو الأحدث */
    lt = lsRaw == null ? 0 : t.length == 2 && t[1] === sbQh(lsRaw) ? +t[0] || 0 : Infinity;
  } catch (x) {}
  try {
    await sbQidb('readonly', st => {
      const c = st.openCursor();
      c.onsuccess = () => {
        const k = c.result;
        if (!k) return;
        if (k.key == 'q') rec = k.value;
        else if (String(k.key).startsWith('o:')) orph.push([k.key, k.value]);
        k.continue();
      };
    });
    sbQ.db = true;
  } catch (x) {
    sbQ.db = false;
  }
  let q = Array.isArray(ls) ? ls : [];
  if (rec && Array.isArray(rec.q) && (rec.ts || 0) >= lt) q = rec.q;
  sbQ.q = q;
  sbQ.ready = true;
  sbQadopt(orph);
  sbQsave();
  return sbQ.q.length;
}
/* v354: البرنامج بيشتغل بتبويب (أو نافذة) وحدة بس على نفس الجهاز، عشان تبويبين ما يكتبوا فوق طابور بعض.
   القفل navigator.locks بإسم المسار (البرنامج والتجربة منفصلين). التبويب الثاني بتطلعله شاشة «مفتوح بمكان ثاني» وزر
   «استخدمه هنا»: بنطلب من الأول يتركه (بيحفظ ويستنى العملية اللي بالطريق)، ولو ما رد (تبويب مجمّد بسفاري) بناخذه غصب (steal) */
const SBTAB = 'pos-tab:' + location.pathname.replace(/[^/]*$/, ''),
  sbTab = { id: sbQid(), lk: false, own: false, lost: false, rel: null, bc: null, wait: null, ac: null, got: null, ok: null };
sbTab.got = new Promise(r => (sbTab.ok = r));
const sbTabOther = () => {
  try {
    const o = localStorage.getItem('posown');
    return !!o && o !== sbTab.id;
  } catch (x) {
    return false;
  }
};
const sbTabReq = opt =>
  new Promise(ok => {
    let got = false;
    navigator.locks
      .request(SBTAB, opt, lk => {
        if (!lk) return ok(false);
        got = true;
        sbTab.own = true;
        sbTab.lost = false;
        try {
          localStorage.setItem('posown', sbTab.id);
        } catch (x) {}
        ok(true);
        sbTab.ok();
        return new Promise(r => (sbTab.rel = r));
      })
      .then(
        () => got && sbTabLost(),
        () => (got ? sbTabLost() : ok(false))
      );
  });
function sbTabLost() {
  if (sbTab.lost) return;
  sbTab.lost = true;
  sbTab.own = false;
  sbTabGate('lost');
}
/* تبويب ثاني طلب البرنامج: بنستنى العملية اللي بالطريق (5 ثواني أكثر إشي) وحفظ الطابور، وبعدين بنتركه */
async function sbTabGive() {
  if (!sbTab.own) return;
  for (let i = 0; i < 50 && sbQ.run; i++) await new Promise(r => setTimeout(r, 100));
  try {
    await sbQ.wp;
  } catch (x) {}
  sbTabLost();
  if (sbTab.rel) sbTab.rel();
}
async function sbTabTake(reload) {
  try {
    sbTab.bc && sbTab.bc.postMessage({ t: 'take' });
  } catch (x) {}
  if (!sbTab.wait) {
    sbTab.ac = new AbortController();
    sbTab.wait = sbTabReq({ signal: sbTab.ac.signal });
  }
  let ok = await Promise.race([sbTab.wait, new Promise(r => setTimeout(() => r(false), 6000))]);
  if (!ok && !sbTab.own) {
    try {
      sbTab.ac.abort();
    } catch (x) {}
    ok = await sbTabReq({ steal: true });
  }
  sbTab.wait = null;
  if (ok && reload) location.reload();
  return ok;
}
function sbTabGate(m) {
  let g = document.getElementById('tabgate');
  if (!m) return g && g.remove();
  if (!g) {
    g = document.createElement('div');
    g.id = 'tabgate';
    document.body.appendChild(g);
  }
  g.innerHTML =
    '<div class=box><h3>' +
    (m == 'lost' ? 'تم فتح البرنامج في تبويب أو نافذة أخرى' : 'البرنامج مفتوح في تبويب أو نافذة أخرى') +
    '</h3><p class=mut>حتى لا تضيع أي عملية، يعمل البرنامج في مكان واحد فقط على هذا الجهاز.</p>' +
    '<div class=btns><button class=pri>استخدمه هنا</button></div></div>';
  const b = g.querySelector('button');
  b.onclick = async () => {
    b.disabled = true;
    b.textContent = 'لحظة…';
    const ok = await sbTabTake(m == 'lost');
    if (ok && m != 'lost') sbTabGate();
    else if (!ok) {
      b.disabled = false;
      b.textContent = 'استخدمه هنا';
    }
  };
}
/* بأول الفتح: لو البرنامج مش مفتوح بمكان ثاني بنمسكه فوراً؛ وإلا الشاشة بتستنى لحد ما يتسكّر الثاني أو تكبس «استخدمه هنا».
   /test/ (رابط التجربة للناس) ما إله قفل */
async function sbTabStart() {
  const L = navigator.locks;
  if (!L || !L.request || /\/test\//.test(location.pathname)) {
    sbTab.own = true;
    sbTab.ok();
    return true;
  }
  sbTab.lk = true;
  try {
    sbTab.bc = new BroadcastChannel(SBTAB);
    sbTab.bc.onmessage = m => m.data && m.data.t == 'take' && sbTabGive();
  } catch (x) {}
  if (await sbTabReq({ ifAvailable: true })) return true;
  sbTab.ac = new AbortController();
  sbTab.wait = sbTabReq({ signal: sbTab.ac.signal });
  sbTabGate('busy');
  await sbTab.got;
  sbTabGate();
  return true;
}
const sbFlat = q => {
  const o = [];
  for (const x of q || []) {
    if (x && x.t == 'batch') o.push(...x.ops);
    else o.push(x);
  }
  return o;
};
window.sbFlat = sbFlat;
const sbPend = (c, id) =>
  sbFlat(sbQ.q)
    .concat(window.__sbBB || [])
    .some(x => x.c == c && x.id == id);
const sbNet = er => !!er && !er.code && !/jwt|invalid login|credentials|not authorized/i.test(er.message || '');
/* v354: الرجوع للحفظ غير الذري (upsert/delete) بس لما السيرفر فعلاً ما فيه الدالة؛ أي خطأ ثاني بيضل بالطابور وبينعاد */
const sbNoFn = er =>
  !!er && (er.code == 'PGRST202' || er.code == '42883' || /could not find the function|function .* does not exist/i.test(er.message || ''));
async function doBackup(why, late) {
  const cl = window.SBR && window.SBR.cl;
  if (!cl) throw new Error('غير متصل');
  const n = {};
  Object.keys(D).forEach(k => (n[k] = Object.keys(D[k] || {}).length));
  const id = 'bk-' + Date.now();
  const r = await cl.from('kv').upsert({
    coll: '_backup',
    id,
    data: { ts: Date.now(), why: (why || '') + (late ? ' (رُفعت متأخرة)' : ''), n, d: JSON.parse(JSON.stringify(bkData())) },
    updated_at: new Date().toISOString()
  });
  if (r.error) throw r.error;
  try {
    const l = await cl.from('kv').select('id').eq('coll', '_backup');
    if (!l.error && l.data) {
      const all = l.data
          .map(x => x.id)
          .sort()
          .reverse(),
        keep = new Set(all.slice(0, SBKEEP)),
        days = new Set(),
        lim = Date.now() - 30 * 864e5;
      for (const i of all) {
        const t = +String(i).slice(3) || 0,
          d = new Date(t).toDateString();
        if (t >= lim && !days.has(d)) {
          days.add(d);
          keep.add(i);
        }
      }
      const ids = all.filter(i => !keep.has(i));
      if (ids.length) await cl.from('kv').delete().eq('coll', '_backup').in('id', ids);
    }
  } catch (x) {}
  return true;
}
/* v313: فحص «في تعديل أحدث على السيرفر؟» قبل الرفع. قبل كان بيقارن وقت السيرفر بساعة الجهاز، فلو الساعة مأخّرة
   كم دقيقة التعديل كان ينرمى بصمت. هلأ: العملية الجديدة (أقل من 5 دقايق بساعة نفس الجهاز) بتنرفع بدون فحص؛
   الفحص بس للعمليات اللي ضلّت بالانتظار (بدون نت)، وإذا انرفضت ما بتختفي بصمت: تنبيه + سجل + الشاشة بتعرض نسخة السيرفر */
const SBYOUNG = 300e3;
async function sbStale(op, cl) {
  if (!op.ts || Date.now() - op.ts < SBYOUNG) return null;
  const g = await cl.from('kv').select('data,updated_at').eq('coll', op.c).eq('id', op.id).maybeSingle();
  if (g.error) return { er: g.error };
  return g.data && Date.parse(g.data.updated_at) > op.ts ? { srv: g.data } : null;
}
function sbLost(op, srv) {
  try {
    const L = JSON.parse(localStorage.getItem('sblost') || '[]');
    L.push({ t: op.t, c: op.c, id: op.id, ts: op.ts, at: Date.now() });
    localStorage.setItem('sblost', JSON.stringify(L.slice(-50)));
  } catch (x) {}
  try {
    window.__errLog && window.__errLog.rec('sync conflict: ' + op.t + ' ' + op.c + '|' + op.id, 'sync', 0, 0, '');
  } catch (x) {}
  try {
    window.SBR && window.SBR.applyServer && window.SBR.applyServer(op.c, op.id, srv.data);
  } catch (x) {}
  try {
    toast('⚠ تعديل قديم من هالجهاز ما انرفع، لأنه في تعديل أحدث عليه من جهاز ثاني — الشاشة صارت تعرض الأحدث');
  } catch (x) {}
}
/* v339: وضع الحسابات — كل العمليات بتروح عبر kv_batch2، والسيرفر بيفحص الصلاحية والتعارض والتكرار (op.k / op.sk ثابت للعملية).
   المرفوض (ما في صلاحية / تعارض / بيانات غلط) ما بيضيع: بينحفظ بـ sbrej، والشاشة بترجع لنسخة السيرفر */
const sbOp2 = x => {
  const o = { t: x.t, c: x.c, id: x.id };
  if (x.t == 'set') o.o = x.o;
  if (x.dq != null) o.dq = x.dq;
  /* العملية اللي ضلّت بالانتظار (أقدم من 5 دقايق) بتنبعت بوقتها، فإذا في تعديل أحدث بالسيرفر بترجع «تعارض» (زي sbStale) */
  if (x.ts && Date.now() - x.ts >= SBYOUNG) o.ts = x.ts;
  return o;
};
const SBREJT = {
  perm: '⛔ ما عندك صلاحية لهالعملية — الشاشة رجعت لنسخة السيرفر',
  conflict: '⚠ تعديل قديم من هالجهاز ما انرفع، لأنه في تعديل أحدث عليه من جهاز ثاني — الشاشة صارت تعرض الأحدث',
  invalid: '⚠ السيرفر رفض عملية فيها بيانات غير صحيحة — انحفظت بسجل العمليات المرفوضة'
};
async function sbRun2(op, R, cl) {
  if (op.t == 'bk') {
    const r = await cl.rpc('backup_take', { p_why: (op.why || '') + (op.late ? ' (رُفعت متأخرة)' : '') });
    return r.error || null;
  }
  const L = op.t == 'batch' ? op.ops : [op];
  if (!op.k && !op.sk) {
    op.sk = 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    sbQsave();
  }
  const r = await cl.rpc('kv_batch2', { p_ops: L.map(sbOp2), p_op: op.k || op.sk, p_ver: ACCP, p_dev: STF.dev() });
  if (r.error) return r.error;
  const d = r.data || {};
  if (d.ok) {
    for (const y of d.res || []) {
      if (!y.data) continue;
      try {
        R.applyServer && R.applyServer(y.c, y.id, y.data);
      } catch (x) {}
      const src = L.find(z => z.c == y.c && z.id == y.id);
      if (y.c == 'invs' && src && src.o && String(y.data.no) !== String(src.o.no))
        try {
          toast('⚠ رقم الفاتورة ' + src.o.no + ' كان مستخدماً من جهاز آخر — أصبح رقمها ' + y.data.no);
        } catch (x) {}
    }
    return null;
  }
  if (SBREJT[d.code]) {
    STF.rej(op, d);
    for (const x of L)
      try {
        const g = await cl.from('kv').select('data').eq('coll', x.c).eq('id', x.id).maybeSingle();
        if (!g.error) R.applyServer && R.applyServer(x.c, x.id, g.data ? g.data.data : null);
      } catch (y) {}
    /* تغيير المظهر من الكاشير (meta/ui) بيرجع بهدوء */
    if (!L.every(x => x.c == 'meta' && x.id == 'ui'))
      try {
        toast(SBREJT[d.code]);
      } catch (x) {}
    return null;
  }
  if (d.code == 'old' && !window.__sbOld) {
    window.__sbOld = 1;
    toast('⚠ نسخة البرنامج قديمة والسيرفر ما بيقبل منها — حدّث البرنامج، والعمليات محفوظة لحد ما تتحدّث');
  }
  return { message: (d.code || 'error') + ': ' + (d.reason || ''), code: d.code || 'x' };
}
async function sbRunOp(op) {
  const R = window.SBR,
    cl = R.cl;
  if (!cl) return { message: 'offline' };
  if (R.cfg && R.cfg.users) return sbRun2(op, R, cl);
  if (op.t == 'set' && op.c == 'items' && op.dq != null && op.k && !window.__noRpc) {
    const r = await cl.rpc('kv_item_apply', { p_id: op.id, p_o: op.o, p_dq: op.dq, p_op: op.k });
    if (sbNoFn(r.error)) {
      window.__noRpc = true;
      console.warn('rpc off', r.error);
    } else {
      if (r.error) return r.error;
      try {
        R.applyServer && R.applyServer('items', op.id, r.data);
      } catch (x) {}
      return null;
    }
  }
  if (op.t == 'set' && op.c == 'invs' && !window.__noRpc) {
    const st = await sbStale(op, cl);
    if (st && st.er) return st.er;
    if (st) return sbLost(op, st.srv), null;
    const r = await cl.rpc('kv_inv_put', { p_id: op.id, p_o: op.o });
    if (sbNoFn(r.error)) {
      window.__noRpc = true;
      console.warn('rpc off', r.error);
    } else {
      if (r.error) return r.error;
      const d = r.data;
      if (d && op.o && String(d.no) !== String(op.o.no)) {
        try {
          R.applyServer && R.applyServer('invs', op.id, d);
        } catch (x) {}
        try {
          toast('⚠ رقم الفاتورة ' + op.o.no + ' كان مستخدماً من جهاز آخر — أصبح رقمها ' + d.no);
        } catch (x) {}
      }
      return null;
    }
  }
  if (op.t == 'set' || op.t == 'del') {
    const st = await sbStale(op, cl);
    if (st && st.er) return st.er;
    if (st) return sbLost(op, st.srv), null;
    /* v313: الحفظ والمسح العادي بيمروا من kv_batch (عملية وحدة)، فوقت التعديل (updated_at) بيصير وقت السيرفر دايماً
       مش ساعة الجهاز — عشان «التغييرات من آخر مرة» (R.delta) بالأجهزة الثانية ما تفوّتها. sk = رقم ثابت للعملية (ما بتنعاد مرتين) */
    if (!window.__noBatch) {
      if (!op.sk) {
        op.sk = 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
        sbQsave();
      }
      const r = await cl.rpc('kv_batch', {
        p_ops: [{ t: op.t, c: op.c, id: op.id, o: op.t == 'set' ? op.o : null, dq: null, k: null, ts: op.ts || Date.now() }],
        p_op: op.sk
      });
      if (sbNoFn(r.error)) {
        window.__noBatch = true;
        console.warn('batch off', r.error);
      } else return r.error || null;
    }
  }
  if (op.t == 'set') {
    const r = await cl
      .from('kv')
      .upsert({ coll: op.c, id: op.id, data: op.o, updated_at: new Date(op.ts || Date.now()).toISOString() });
    return r.error || null;
  }
  if (op.t == 'del') {
    const r = await cl.from('kv').delete().eq('coll', op.c).eq('id', op.id);
    if (r.error) return r.error;
    if (op.ts && op.c[0] != '_') {
      const k = await cl.from('kv').upsert({
        coll: '_del',
        id: op.c + '|' + op.id,
        data: { c: op.c, id: op.id, ts: op.ts },
        updated_at: new Date(op.ts).toISOString()
      });
      if (k.error) return k.error;
    }
    return null;
  }
  if (op.t == 'bk') {
    try {
      await doBackup(op.why, op.late);
      return null;
    } catch (x) {
      return x;
    }
  }
  if (op.t == 'batch') {
    if (!window.__noBatch && !op.done) {
      const r = await cl.rpc('kv_batch', {
        p_ops: op.ops.map(x => ({
          t: x.t,
          c: x.c,
          id: x.id,
          o: x.o === undefined ? null : x.o,
          dq: x.dq == null ? null : x.dq,
          k: x.k || null,
          ts: x.ts || Date.now()
        })),
        p_op: op.k
      });
      if (sbNoFn(r.error)) {
        window.__noBatch = true;
        console.warn('batch off', r.error);
      } else {
        if (r.error) return r.error;
        const d = r.data;
        if (Array.isArray(d))
          for (const y of d) {
            try {
              R.applyServer && R.applyServer(y.c, y.id, y.data);
            } catch (x) {}
            const src = op.ops.find(z => z.c == y.c && z.id == y.id);
            if (y.c == 'invs' && src && src.o && y.data && String(y.data.no) !== String(src.o.no)) {
              try {
                toast('⚠ رقم الفاتورة ' + src.o.no + ' كان مستخدماً من جهاز آخر — أصبح رقمها ' + y.data.no);
              } catch (x) {}
            }
          }
        return null;
      }
    }
    for (let i = op.done || 0; i < op.ops.length; i++) {
      const er = await sbRunOp(op.ops[i]);
      if (er) return er;
      op.done = i + 1;
      sbQsave();
    }
    return null;
  }
  return null;
}
async function sbFlush() {
  const R = window.SBR;
  /* v354: بس التبويب اللي ماسك البرنامج بيرفع (وبعد ما الطابور ينقرأ) */
  if (!R || sbQ.run || !sbTab.own || !sbQ.ready) return;
  sbQ.run = true;
  try {
    if (!R.cl) {
      try {
        R.cl = await sbClient(R.cfg);
        R.attach && R.attach();
      } catch (x) {
        window.SBOFF = true;
        return;
      }
    }
    while (sbQ.q.length) {
      const op = sbQ.q[0];
      /* v354: عملية انرفعت من تبويب ثاني قبل ما ياخذ البرنامج هالتبويب ← ما بتنرفع مرة ثانية */
      if (op && op.qid && sbQdone().includes(op.qid)) {
        sbQ.q.shift();
        sbQsave();
        continue;
      }
      /* v339: عمليات موظف ثاني (دخل بدون نت) بتستنى لحد ما يدخل هو بالنت — ما بتنرفع باسم غيره */
      if (R.cfg.users && op.u && op.u !== STF.uid) {
        sbQ.had = true;
        break;
      }
      let er = null;
      try {
        er = await sbRunOp(op);
      } catch (x) {
        er = x;
      }
      if (!er) {
        sbQmark(op);
        sbQ.q.shift();
        sbQsave();
        continue;
      }
      if (sbNet(er) || er.message == 'offline') {
        window.SBOFF = true;
        sbQ.had = true;
        break;
      }
      op.a = (op.a || 0) + 1;
      op.err = String(er.message || er.code || er).slice(0, 200);
      if (/jwt|token|auth|session/i.test(op.err)) {
        try {
          await R.cl.auth.refreshSession();
        } catch (y) {}
      }
      if (op.a == 5 || op.a % 40 == 0) toast('تعذر حفظ عملية على Supabase — سيستمر البرنامج في المحاولة تلقائياً: ' + op.err);
      window.SBOFF = true;
      sbQ.had = true;
      sbQsave();
      break;
    }
    if (!sbQ.q.length && window.SBOFF !== false) {
      if (window.SBOFF || sbQ.had) {
        toast('عاد الاتصال — تم رفع كل العمليات المعلّقة');
        sbQ.had = false;
      }
      window.SBOFF = false;
    }
    if (R.stale && R.cl) {
      R.stale = false;
      /* v345: بعد ما ترجع النت أو بعد الدخول: التغييرات بس لو نفس الحساب (R.sync)، مش تنزيل كل شي من جديد */
      if (R.sync) R.sync(STF.uid).catch(() => {});
      else R.reload && R.reload();
    }
    /* v357: وهو متصل والطابور فاضي: بيحجز أرقام فواتير لهالجهاز لما يقرّب الحجز يخلص (للبيع بدون نت) */
    if (R.cfg.users && R.cl && window.SBOFF === false && !sbQ.q.length) STF.blkFill(R.cl);
  } finally {
    sbQ.run = false;
    sbStatus();
  }
}
function sbDb(R) {
  const cache = {},
    cbs = {};
  let saveT = null;
  const saveCache = () => {
    /* v354: تبويب خسر البرنامج ما بيكتب نسخته القديمة فوق النسخة المحلية */
    if (sbTab.lost) return;
    clearTimeout(saveT);
    saveT = setTimeout(() => {
      const o = {};
      for (const c in cache) if (c[0] != '_') o[c] = Object.fromEntries(cache[c]);
      o.__ts = Date.now();
      if (window.__idbOK && window.__idbPut) {
        window.__idbPut(o);
        try {
          localStorage.removeItem(SBCK);
        } catch (x) {}
      } else {
        try {
          localStorage.setItem(SBCK, JSON.stringify(o));
        } catch (x) {
          try {
            localStorage.removeItem(SBCK);
          } catch (y) {}
        }
      }
    }, 400);
  };
  let lc = null;
  try {
    lc = JSON.parse(localStorage.getItem(SBCK) || 'null');
  } catch (x) {}
  {
    const ic = window.__idbC;
    if (ic && (!lc || (ic.__ts || 0) >= (lc.__ts || 0))) lc = ic;
  }
  if (lc && lc.__ts) window.__lastSync = lc.__ts;
  /* فتح سريع: في نسخة محلية عمرها أقل من أسبوع، وآخر تنزيل كامل أقل من يوم ← بنعرض المحلي وبنجيب التغييرات بس */
  const quick = !!(R.cl && lc && lc.__ts && Date.now() - lc.__ts < 7 * 864e5 && !sbFullDue());
  let qd = null;
  const fullOk = new Set();
  const fromCache = c => new Map(Object.entries((lc && lc[c]) || {})),
    overlay = c => {
      const m = cache[c] || (cache[c] = new Map());
      for (const x of sbFlat(sbQ.q)) {
        if (x.c != c) continue;
        if (x.t == 'set') m.set(x.id, x.o);
        else if (x.t == 'del') m.delete(x.id);
      }
    },
    emit = c => {
      const f = cbs[c];
      if (!f) return;
      const m = cache[c] || new Map();
      f[0]({ docs: [...m].map(([id, d]) => ({ id, data: () => d })) });
    },
    uidNow = () => String((window.STF && STF.uid) || ''),
    /* v346: تنزيل كامل لمجموعة وحدة بيصير مرة وحدة بنفس الوقت لنفس الحساب (كان ينزل مرتين أو ثلاث بالتلفون:
       مرة بفتح البرنامج، ومرة بعد الدخول، ومرة بعد رفع العمليات) */
    fl = {},
    okBy = {},
    load = c => {
      const by = uidNow(),
        x = fl[c];
      if (x && x.by === by) return x.p;
      const p = load0(c, by).finally(() => {
        if (fl[c] && fl[c].p === p) delete fl[c];
      });
      fl[c] = { p, by };
      return p;
    },
    load0 = async (c, by) => {
      try {
        if (!R.cl) throw { message: 'offline' };
        const m = new Map();
        for (let a = 0; ; a += 1000) {
          const r = await R.cl
            .from('kv')
            .select('id,data')
            .eq('coll', c)
            .order('id') /* v249: ترتيب ثابت — بدونه الصفحات (كل 1000) ممكن تتداخل أو تنط عن فواتير */
            .range(a, a + 999);
          if (r.error) throw r.error;
          r.data.forEach(x => m.set(x.id, x.data));
          if (r.data.length < 1000) break;
        }
        /* v346: لو دخل حساب ثاني وهاد التنزيل شغّال، نتيجته ما بتنحط (ممكن تكون بيانات مش مسموحة للحساب الجديد) */
        if (by !== uidNow()) return false;
        cache[c] = m;
        okBy[c] = by;
        overlay(c);
        saveCache();
        window.__lastSync = Date.now();
        emit(c);
        fullOk.add(c);
        if (Object.keys(cbs).every(k => fullOk.has(k)))
          try {
            localStorage.setItem('sbfull', String(Date.now()));
            /* v342: مين كان داخل وقت آخر تنزيل كامل — الدخول السريع (R.sync) بس لنفس الحساب */
            localStorage.setItem('sbfulluid', String((window.STF && STF.uid) || ''));
          } catch (x) {}
        return true;
      } catch (x) {
        /* v338: ما عاد في قراءة من Firebase لما Supabase يوقف — البرنامج بيشتغل من النسخة المحلية (Firebase نسخة احتياطية بس) */
        try {
          const ic = await window.__idbP;
          if (ic && (!lc || (ic.__ts || 0) >= (lc.__ts || 0))) {
            lc = ic;
            if (ic.__ts) window.__lastSync = ic.__ts;
          }
        } catch (y) {}
        R.stale = true;
        window.SBOFF = true;
        sbStatus();
        if (!lc) {
          window.SBNOCACHE = true;
          if (!window.__nct) {
            window.__nct = 1;
            toast('لا يوجد اتصال بالإنترنت ولا نسخة محلية بعد — سيعمل البرنامج عند عودة الاتصال');
          }
          return false;
        }
        cache[c] = fromCache(c);
        overlay(c);
        emit(c);
        return false;
      }
    };
  R.reload = () => Promise.all(Object.keys(cbs).map(c => load(c)));
  /* v342: بعد الدخول: لو في نسخة محلية عمرها أقل من أسبوع ونزلت كاملة لنفس الحساب ← بنجيب اللي تغيّر بس (طلب واحد)
     بدل ما ننزّل كل الفواتير من جديد (~10 طلبات متتالية لكوريا). التنزيل الكامل اليومي بيكمّل بالخلفية.
     حساب ثاني (مثلاً كاشير بعد المالك) ← تنزيل كامل زي قبل، عشان ما يضل عنده شي مش مسموحله يشوفه */
  R.sync = async uid => {
    let same = false;
    try {
      same = localStorage.getItem('sbfulluid') === String(uid || '');
    } catch (x) {}
    /* v346: لو تنزيل كامل لنفس الحساب صار أو شغّال بهالفتحة (مثلاً بفتح البرنامج) ← ما بنعيده، بس التغييرات */
    const u = String(uid || ''),
      ks = Object.keys(cbs);
    if (ks.length && ks.every(c => okBy[c] === u || (fl[c] && fl[c].by === u))) {
      try {
        await R.delta();
      } catch (x) {}
      R.stale = false;
      return true;
    }
    if (!(same && lc && lc.__ts && Date.now() - lc.__ts < 7 * 864e5)) return R.reload();
    try {
      await R.delta(lc.__ts - 600e3);
    } catch (x) {
      return R.reload();
    }
    R.stale = false;
    if (sbFullDue()) R.reload().catch(() => {});
    return true;
  };
  let dl = Date.now();
  /* from: من وين نبلّش (افتراضي آخر مرة)؛ صفحات كل 1000 بترتيب ثابت (updated_at ثم coll ثم id) — زي درس v249 */
  /* v313: sbwm = أحدث updated_at وصلنا من السيرفر (بساعة السيرفر). «من وين نبلّش» = الأقدم بين ساعة الجهاز وهاد،
     فلو ساعة الجهاز مقدّمة ما بتفوت تغييرات */
  R.delta = async from => {
    if (!R.cl) return 0;
    const wm = +localStorage.getItem('sbwm') || Infinity,
      t0 = Date.now(),
      since = new Date(Math.min(from || dl, wm) - 180e3).toISOString(),
      rows = [];
    for (let a = 0; ; a += 1000) {
      const r = await R.cl
        .from('kv')
        .select('coll,id,data,updated_at')
        .gt('updated_at', since)
        .neq('coll', '_backup')
        .order('updated_at')
        .order('coll')
        .order('id')
        .range(a, a + 999);
      if (r.error) throw r.error;
      rows.push(...(r.data || []));
      if ((r.data || []).length < 1000) break;
    }
    const ch = new Set();
    for (const x of rows) {
      let c = x.coll,
        id = String(x.id),
        del = false;
      if (c == '_del') {
        const d = x.data || {};
        c = d.c;
        id = String(d.id);
        del = true;
      }
      if (!c || !cbs[c] || !cache[c] || sbPend(c, id)) continue;
      if (del) {
        if (!cache[c].has(id)) continue;
        cache[c].delete(id);
      } else {
        const o = cache[c].get(id);
        if (o && JSON.stringify(o) === JSON.stringify(x.data)) continue;
        cache[c].set(id, x.data);
      }
      ch.add(c);
    }
    dl = t0;
    const mx = rows.reduce((a, x) => Math.max(a, Date.parse(x.updated_at) || 0), 0);
    if (mx > (wm == Infinity ? 0 : wm))
      try {
        localStorage.setItem('sbwm', String(mx));
      } catch (x) {}
    window.__lastSync = Date.now();
    if (ch.size) {
      saveCache();
      ch.forEach(c => emit(c));
      if ([...ch].some(c => c != 'meta')) render();
    }
    return ch.size;
  };
  let rt = false;
  R.attach = () => {
    if (rt || !R.cl) return;
    rt = true;
    R.cl
      .channel('kv-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'kv' }, p => {
        const n = p.new && p.new.coll ? p.new : null,
          o = p.old && p.old.coll ? p.old : null,
          c = (n || o || {}).coll;
        if (!c || !cache[c]) return;
        const id = (n || o).id;
        if (sbPend(c, id)) return;
        if (p.eventType == 'DELETE') {
          if (!o) return;
          cache[c].delete(o.id);
        } else cache[c].set(n.id, n.data);
        saveCache();
        emit(c);
        if (c != 'meta') render();
      })
      .subscribe();
  };
  R.attach();
  let BB = null;
  const enq = op => {
    if (op.t != 'bk' && !op.ts) op.ts = Date.now();
    try {
      window.fbMirror && window.fbMirror(op);
    } catch (y) {}
    if (op.t == 'bk') return enq1(op);
    if (!BB) {
      BB = [];
      window.__sbBB = BB;
      queueMicrotask(() => {
        const ops = BB;
        BB = null;
        window.__sbBB = null;
        if (!ops.length) return;
        enq1(
          ops.length == 1
            ? ops[0]
            : { t: 'batch', ops, k: Date.now().toString(36) + Math.random().toString(36).slice(2, 9), ts: Date.now() }
        );
      });
    }
    const j = BB.findIndex(x => x.c == op.c && x.id == op.id);
    if (j >= 0) {
      const old = BB[j];
      if (op.dq != null) {
        if (old.dq != null) op.dq = Math.round((op.dq + old.dq) * 1000) / 1000;
        else if (old.t == 'set') {
          delete op.dq;
          delete op.k;
        }
      }
      BB.splice(j, 1);
    }
    BB.push(op);
  };
  const enq1 = op => {
    /* v339: كل عملية معلّمة باسم الموظف اللي عملها (وضع الحسابات) */
    if (R.cfg && R.cfg.users && V.staff && !op.u) op.u = V.staff.id;
    if (op.t == 'batch') {
      sbQ.q.push(op);
      sbQsave();
      sbFlush();
      return;
    }
    const i = sbQ.q.findIndex((x, j) => x.t != 'bk' && x.c == op.c && x.id == op.id && x.u == op.u && !(sbQ.run && j == 0));
    if (i >= 0) {
      const old = sbQ.q[i];
      if (op.dq != null) {
        if (old.dq != null) op.dq = Math.round((op.dq + old.dq) * 1000) / 1000;
        else if (old.t == 'set') {
          delete op.dq;
          delete op.k;
        }
      }
      sbQ.q.splice(i, 1);
    }
    sbQ.q.push(op);
    sbQsave();
    sbFlush();
  };
  const col = c => ({
    doc: id => ({
      set: async o => {
        id = String(id);
        const pv = (cache[c] || new Map()).get(id);
        (cache[c] = cache[c] || new Map()).set(id, JSON.parse(JSON.stringify(o)));
        saveCache();
        const op = { t: 'set', c, id, o: JSON.parse(JSON.stringify(o)) };
        if (c == 'items' && pv && o && typeof o == 'object') {
          op.dq = Math.round(((+o.qty || 0) - (+pv.qty || 0)) * 1000) / 1000;
          op.k = Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
        }
        enq(op);
      },
      delete: async () => {
        id = String(id);
        (cache[c] = cache[c] || new Map()).delete(id);
        saveCache();
        enq({ t: 'del', c, id });
      }
    }),
    onSnapshot: (ok, er) => {
      cbs[c] = [ok, er];
      if (lc && lc[c] && !cache[c]) {
        cache[c] = fromCache(c);
        overlay(c);
        emit(c);
      }
      if (!quick || !cache[c]) return load(c);
      /* v298: طلب تغييرات واحد لكل المجموعات (من آخر حفظ محلي ناقص 10 دقايق)؛ لو فشل بنرجع للتنزيل الكامل */
      if (!qd)
        qd = Promise.resolve()
          .then(() => R.delta(lc.__ts - 600e3))
          .catch(() => R.reload());
    }
  });
  /* d = null: السجل مش موجود بالسيرفر (عملية إنشاء انرفضت) ← بينشال من الشاشة */
  R.applyServer = (c, id, d) => {
    if ((d !== null && (!d || typeof d != 'object')) || !cache[c]) return;
    id = String(id);
    if (
      sbFlat(sbQ.q.slice(1))
        .concat(BB || [])
        .some(x => x.c == c && x.id == id)
    )
      return;
    const cn = v =>
      v && typeof v == 'object'
        ? Array.isArray(v)
          ? '[' + v.map(cn).join(',') + ']'
          : '{' +
            Object.keys(v)
              .sort()
              .map(k => JSON.stringify(k) + ':' + cn(v[k]))
              .join(',') +
            '}'
        : JSON.stringify(v);
    const o = cache[c].get(id);
    if (d === null) {
      if (!cache[c].has(id)) return;
      cache[c].delete(id);
    } else {
      if (o && cn(o) === cn(d)) return;
      cache[c].set(id, d);
    }
    saveCache();
    emit(c);
    try {
      render();
    } catch (x) {}
  };
  setInterval(() => {
    sbFlush();
  }, 15000);
  window.addEventListener('online', () => {
    sbStatus();
    sbFlush();
  });
  window.addEventListener('offline', () => {
    window.SBOFF = true;
    sbStatus();
  });
  return { collection: col };
}
async function sbUpload(cl, data) {
  const rows = [];
  for (const c of Object.keys(data))
    for (const [id, o] of Object.entries(data[c] || {}))
      rows.push({ coll: c, id: String(id), data: o, updated_at: new Date().toISOString() });
  for (let i = 0; i < rows.length; i += 500) {
    const r = await cl.from('kv').upsert(rows.slice(i, i + 500));
    if (r.error) throw r.error;
  }
  return rows.length;
}
async function cloudBackup(why, quiet) {
  const R = window.SBR;
  if (!R) return false;
  if (!sbQ.q.some(x => x.t == 'bk' && x.why == why)) sbQ.q.push({ t: 'bk', why: why || '', late: false });
  sbQsave();
  await sbFlush();
  for (let i = 0; i < 60 && sbQ.q.some(x => x.t == 'bk' && x.why == why) && navigator.onLine && !window.SBOFF; i++) {
    await new Promise(r => setTimeout(r, 500));
    if (!sbQ.run) await sbFlush();
  }
  const left = sbQ.q.some(x => x.t == 'bk' && x.why == why);
  if (left) {
    sbQ.q.forEach(x => {
      if (x.t == 'bk') x.late = true;
    });
    sbQsave();
    if (!quiet) toast('لا يوجد إنترنت — ستُحفظ النسخة السحابية تلقائياً عند عودته');
    return false;
  }
  if (!quiet) toast('تم حفظ نسخة احتياطية على السحابة');
  return true;
}
const BKKEEP =
  'النسخ محفوظة على السيرفر ولا يمكن حذفها من البرنامج: آخر 14 نسخة، ونسخة لكل يوم لآخر 30 يوماً، ونسخة لكل شهر لآخر 12 شهراً.';
async function sbList() {
  const box = document.getElementById('sbl'),
    cl = window.SBR && window.SBR.cl;
  if (!box) return;
  if (!cl) {
    box.innerHTML = '<p class=bad>غير متصل بالإنترنت حالياً</p>';
    return;
  }
  box.innerHTML = '<p class=mut>جاري تحميل النسخ…</p>';
  /* v354: بوضع الحسابات النسخ على السيرفر بجدول لحالها (kv_backups، ما حدا من البرنامج بيقدر يمسحها) ← backup_list.
     قبل كانت الشاشة تقرأ النسخ القديمة من kv (_backup) فبتبيّن آخر نسخة من قبل 14/12 */
  const usr = !!(window.SBR.cfg && window.SBR.cfg.users);
  try {
    const r = usr
      ? await cl.rpc('backup_list')
      : await cl.from('kv').select('id,ts:data->>ts,why:data->>why,n:data->n').eq('coll', '_backup');
    if (r.error) throw r.error;
    const L = (r.data || [])
      .map(x => (usr ? { id: x.id, ts: Date.parse(x.at) || 0, why: x.why || '', n: x.n || {} } : x))
      .map(x => ({
        id: x.id,
        ts: +(x.ts || (x.data && x.data.ts)) || 0,
        why: x.why || (x.data && x.data.why) || '',
        n: x.n || (x.data && x.data.n) || {}
      }))
      .sort((a, b) => (b.id < a.id ? -1 : 1));
    box.innerHTML = L.length
      ? `<div style="overflow:auto"><table><tr><th>التاريخ</th><th>السبب</th><th>المواد</th><th>الفواتير</th>` +
        `<th></th></tr>${L.map(
          x =>
            `<tr><td>${e(new Date(x.ts).toLocaleString('en-GB'))}</td><td>${e(x.why)}</td><td>${x.n.items || 0}</td>` +
            `<td>${x.n.invs || 0}</td><td><button data-a=sbrest data-id="${e(x.id)}">استرجاع</button></td>` +
            `</tr>`
        ).join('')}</table>` +
        `</div><p class=mut>${usr ? BKKEEP : `يُحفظ آخر ${SBKEEP} نسخة، ونسخة لكل يوم لآخر 30 يوماً.`}</p>`
      : '<p class=mut>لا توجد نسخ سحابية بعد. تُنشأ تلقائياً عند كل إغلاق صندوق.</p>';
  } catch (x) {
    box.innerHTML = '<p class=bad>تعذر تحميل النسخ: ' + e(x.message || x) + '</p>';
  }
}
async function sbRestore(id) {
  const cl = window.SBR && window.SBR.cl;
  try {
    if (!cl) throw new Error('يجب توفر اتصال بالإنترنت');
    if (sbQ.q.length) throw new Error('توجد عمليات بالانتظار، انتظر رفعها أولاً');
    toast('جاري الاسترجاع…');
    /* v354: بوضع الحسابات الاسترجاع على السيرفر نفسه (kv_restore): عملية وحدة، للمالك بس، وبياخذ نسخة أمان قبله.
       الطريقة القديمة (مسح وإضافة من الجهاز) ممنوعة على السيرفر من 14/12 */
    if (window.SBR.cfg && window.SBR.cfg.users) {
      const r = await cl.rpc('kv_restore', { p_id: id });
      if (r.error) throw new Error(/permission/i.test(r.error.message || '') ? 'الاسترجاع للمالك فقط' : r.error.message);
      try {
        localStorage.removeItem(SBCK);
        localStorage.removeItem('sbfull');
      } catch (x) {}
      toast('تم الاسترجاع — جاري إعادة التشغيل');
      setTimeout(() => location.reload(), 900);
      return;
    }
    const g = await cl.from('kv').select('data').eq('coll', '_backup').eq('id', id).limit(1);
    if (g.error || !g.data || !g.data.length) throw new Error(g.error ? g.error.message : 'النسخة غير موجودة');
    const snap = (g.data[0].data || {}).d;
    if (!snap) throw new Error('النسخة تالفة');
    try {
      await doBackup('قبل الاسترجاع');
    } catch (x) {
      throw new Error('تعذر أخذ نسخة أمان قبل الاسترجاع، تم الإلغاء');
    }
    for (const c of Object.keys(D)) {
      const want = { ...(snap[c] || {}) },
        have = [];
      /* v313: النسخ ما فيها مفتاح Gemini، فالاسترجاع بيخلّي المفتاح الحالي زي ما هو */
      if (c == 'meta' && D.meta.ai && D.meta.ai.k) want.ai = { ...(want.ai || {}), k: D.meta.ai.k };
      for (let a = 0; ; a += 1000) {
        const r = await cl
          .from('kv')
          .select('id')
          .eq('coll', c)
          .order('id')
          .range(a, a + 999);
        if (r.error) throw r.error;
        r.data.forEach(x => have.push(x.id));
        if (r.data.length < 1000) break;
      }
      const del = have.filter(i => !(i in want));
      for (let i = 0; i < del.length; i += 100) {
        const part = del.slice(i, i + 100);
        const d = await cl.from('kv').delete().eq('coll', c).in('id', part);
        if (d.error) throw d.error;
        if (c[0] != '_') {
          const ts = Date.now(),
            iso = new Date(ts).toISOString();
          const k = await cl
            .from('kv')
            .upsert(part.map(x => ({ coll: '_del', id: c + '|' + x, data: { c, id: x, ts }, updated_at: iso })));
          if (k.error) throw k.error;
        }
      }
      const rows = Object.entries(want).map(([i, o]) => ({
        coll: c,
        id: String(i),
        data: o,
        updated_at: new Date().toISOString()
      }));
      for (let i = 0; i < rows.length; i += 500) {
        const u = await cl.from('kv').upsert(rows.slice(i, i + 500));
        if (u.error) throw u.error;
      }
    }
    try {
      localStorage.removeItem(SBCK);
    } catch (x) {}
    toast('تم الاسترجاع — جاري إعادة التشغيل');
    setTimeout(() => location.reload(), 900);
  } catch (x) {
    toast('فشل الاسترجاع: ' + (x.message || x));
  }
}
const SBON_CLOUD = n => (n || 0) > 0;
/* v340: تحويل الجهاز لحسابات الموظفين من شاشة الربط. v341: انشال زر الرجوع للحساب المشترك */
function sbUsersBox(c) {
  if (c.users) {
    /* v357: الأرقام المحجوزة لهالجهاز (أول حجز بالسلسلة = اللي عم ينستعمل هلأ) */
    const g = s => STF.blk(s).map(b => '<b dir=ltr>' + b.f + '–' + b.t + '</b>');
    const sa = g('sale'),
      re = g('ret');
    return (
      '<h4>حسابات الموظفين</h4><p class=mut>هالجهاز شغّال بحسابات الموظفين: كل واحد بيدخل باسمه وكلمة مروره، والسيرفر بيحدد صلاحياته.</p>' +
      '<p class=mut id=sbblk>' +
      (sa.length || re.length
        ? 'أرقام الفواتير المحجوزة لهذا الجهاز: المبيعات ' + (sa.join(' · ') || '—') + '، المرتجعات ' + (re.join(' · ') || '—') + '. '
        : 'لا توجد أرقام فواتير محجوزة لهذا الجهاز بعد، وتُحجز تلقائياً عند الاتصال. ') +
      'رقم الفاتورة المطبوع لا يتغيّر بعد رفعها، حتى لو بيعت بدون إنترنت.</p>'
    );
  }
  if (!c.url || !window.SBON) return '';
  return (
    '<h4>حسابات الموظفين</h4><p class=mut>بدل الحساب المشترك: كل موظف إله اسم مستخدم وكلمة مرور، والسيرفر بيمنع اللي مش من صلاحيته. ' +
    'حسابات الكاشير بتنعمل من «الحسابات».</p>' +
    '<div class=btns><button class=pri data-a=sbusers>تفعيل حسابات الموظفين على هالجهاز</button></div>'
  );
}
function sbModal() {
  const c = sbCfg() || {},
    m = $('#m');
  if (c.users) {
    m.innerHTML =
      `<div class="box wide" style="width:min(560px,96vw);max-height:92%;overflow:auto;text-align:start">` +
      `<h3>الربط مع Supabase (قاعدة بيانات سحابية)</h3><p class=mut>الحالة: <b class="${window.SBON && !window.SBOFF ? 'ok' : ''}">${window.SBON && !window.SBOFF ? 'متصل — البيانات محفوظة بالسحابة' : 'غير متصل حالياً'}</b></p>` +
      sbUsersBox(c) +
      (window.SBON && !window.SBOFF
        ? '<h4>النسخ الاحتياطية السحابية</h4><div class=btns><button data-a=sbnow>نسخة احتياطية الآن</button></div><div id=sbl></div>'
        : '') +
      '<div class=btns><button data-a=mclose>إغلاق</button></div></div>';
    m.style.display = 'flex';
    if (window.SBON && !window.SBOFF) sbList();
    return;
  }
  m.innerHTML =
    `<div class="box wide" style="width:min(560px,96vw);max-height:92%;overflow:auto;text-align:start">` +
    `<h3>الربط مع Supabase (قاعدة بيانات سحابية)</h3><p class=mut>الحالة: <b class="${window.SBON ? 'ok' : ''}">${window.SBON ? 'متصل — البيانات محفوظة بالسحابة' : 'غير مفعّل — البيانات محلية'}` +
    `</b></p><p class=mut>أنشئ مشروع Supabase، شغّل ملف supabase-setup.sql، وأضف مستخدماً (Authentication ← Users)، ثم عبّئ البيانات التالية (على كل جهاز مرة واحدة).</p>
<label class=mut>Project URL</label>` +
    `<input id=sbu value="${e(c.url || '')}" placeholder="https://xxxx.supabase.co" autocomplete=off dir=ltr>
<label class=mut style="display:block;margin-top:8px">anon public key</label>` +
    `<input id=sbk value="${e(c.key || '')}" placeholder="eyJ..." autocomplete=off dir=ltr>
<label class=mut style="display:block;margin-top:8px">البريد الإلكتروني للمستخدم</label>` +
    `<input id=sbe value="${e(c.email || '')}" autocomplete=off dir=ltr>
<label class=mut style="display:block;margin-top:8px">كلمة المرور</label>` +
    `<input id=sbp type=password value="${e(c.pw || '')}" autocomplete=off dir=ltr>
<p id=sbm class=bad>` +
    `</p>${
      window.SBON
        ? '<h4>النسخ الاحتياطية السحابية</h4><div class=btns><button data-a=sbnow>نسخة احتياطية الآن</button>' +
          '</div><div id=sbl></div>'
        : ''
    }${sbUsersBox(c)}<div class=btns>` +
    `<button class=pri data-a=sbsave>حفظ وربط ونقل البيانات الحالية</button>${c.url ? '<button data-a=sboff>فصل الربط</button>' : ''}<button data-a=mclose>إغلاق</button>` +
    `</div></div>`;
  m.style.display = 'flex';
  if (window.SBON) sbList();
}
(async () => {
  let sbE = '';
  sbBootWatch();
  /* v354: تبويب واحد بس — لو البرنامج مفتوح بمكان ثاني بنستنى هون */
  await sbTabStart();
  try {
    if (sbCfg()) {
      const lc0 = JSON.parse(localStorage.getItem(SBCK) || 'null');
      if (lc0 && lc0.invs) {
        for (const k in D) if (lc0[k]) D[k] = lc0[k];
        if (lc0.meta) V.mr = true;
        render();
      }
    }
  } catch (x) {}
  try {
    const c = sbCfg();
    if (c) {
      let cl = null,
        er = null;
      /* v346: ولا خطوة بالفتح بتستنى للأبد: بعد 8 ثواني بنكمل بدون اتصال (وبوضع الحسابات بتفتح شاشة الدخول)،
         وبعد 7 ثواني بتبيّن المرحلة العالقة تحت «جاري التحميل» عشان نعرف السبب من صورة الشاشة */
      try {
        window.__bst = 'lib';
        cl = await Promise.race([
          sbClient(c),
          new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 8000))
        ]);
      } catch (x) {
        er = x;
      }
      window.__bst = 'idb';
      if (er && /invalid login|credentials/i.test(String(er.message || er))) throw er;
      /* v346: نستنى النسخة المحلية من IndexedDB (4 ثواني أكثر إشي) قبل المزامنة — بالتلفون كانت تتأخر،
         فالبرنامج يفكر ما في نسخة محلية وينزّل كل الفواتير مع كل فتحة */
      try {
        await window.__idbP;
      } catch (x) {}
      /* v354: الطابور من IndexedDB (أو localStorage لو أحدث) قبل ما تنعرض البيانات */
      try {
        await sbQload();
      } catch (x) {
        sbQ.ready = true;
      }
      window.SBR = { cl, cfg: c };
      /* v339: وضع الحسابات بدون جلسة: الشاشة بتفتح على الدخول، والبيانات بتنزل بعد ما الموظف يدخل */
      const lg = c.users && er && (er.message == 'login' || er.message == 'timeout');
      window.__bst = 'data';
      if (lg) window.__nct = 1;
      db = sbDb(window.SBR);
      window.SBON = true;
      if (lg) {
        window.SBOFF = true;
        V.mr = true;
        sbStatus();
      } else if (!cl) {
        window.SBOFF = true;
        sbStatus();
        setTimeout(
          () => toast('لا يوجد اتصال بالإنترنت — يعمل البرنامج من النسخة المحلية وسيرفع العمليات عند عودته'),
          800
        );
      }
    }
  } catch (x) {
    sbE = String((x && x.message) || x);
    db = null;
    window.SBR = null;
  }
  if (!db)
    try {
      db = window.claude && (await claude.use('db'));
    } catch (x) {
      db = null;
    }
  if (sbE) setTimeout(() => toast('تعذر الاتصال بـ Supabase — يعمل البرنامج محلياً: ' + sbE), 800);
  updAuto();
  if (db) {
    Object.keys(D).forEach(c =>
      db.collection(c).onSnapshot(
        s => {
          D[c] = {};
          s.docs.forEach(d => (D[c][d.id] = d.data()));
          /* v313: تعديلات التلفون والأجهزة الثانية بتدخل النسخة التلقائية من هون (بدل الفحص كل دقيقة) */
          if (window.bkDirty) bkDirty();
          if (c == 'meta') V.mr = true;
          render();
        },
        () => {
          if (c == 'meta') V.mr = true;
        }
      )
    );
  } else {
    loadLS();
    V.mr = true;
    render(true);
  }
})();
