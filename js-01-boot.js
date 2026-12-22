/* v331: منع حط البرنامج جوّا موقع ثاني (خداع الكبس): على العنوان الحقيقي، إذا انفتح جوّا إطار بيختفي وبيحاول يفتح نفسه بالصفحة كاملة */
(function () {
  if (top === self || !/^(usesellio\.com|www\.usesellio\.com|iyadoo\.github\.io)$/.test(location.hostname)) return;
  if (/\/staging\//.test(location.pathname)) return;
  document.documentElement.style.setProperty('display', 'none', 'important');
  try {
    top.location.replace(location.href);
  } catch (x) {}
})();
/* v358: رابط «نسيت كلمة المرور» من إيميل Supabase بيرجع على البرنامج وبآخره #access_token=…&type=recovery (أو #error_code=… إذا انتهى).
   بنشيله من العنوان بأول لحظة، قبل ما مكتبة Supabase (detectSessionInUrl) تفتح فيه جلسة بعميل المزامنة، ومنحطه بـ sessionStorage (sbrec)
   لشاشة «كلمة مرور جديدة» (lgNewPw بـ js-04-users). على staging الرابط جاي من مشروع التجربة، فبيفتح «تجربة الحسابات» (sbtest) */
function recHash() {
  try {
    const p = new URLSearchParams(location.hash.slice(1)),
      t = p.get('access_token');
    let v = null;
    if (t && p.get('type') == 'recovery') v = { t, at: Date.now() };
    else if (p.get('error_code') && !t) v = { err: p.get('error_code') };
    if (!v) return;
    sessionStorage.setItem('sbrec', JSON.stringify(v));
    if (/\/staging\//.test(location.pathname)) sessionStorage.setItem('sbtest', '1');
    history.replaceState(null, '', location.pathname + location.search);
  } catch (x) {}
}
recHash();
/* v345: رقم النسخة اللي نزّلها الـ service worker (cacheVer)، و«النسخة اللي شغّالة فعلاً» (__runVer) بنقراها بأول لحظة قبل ما يلحق ينزّل أحدث.
   قبل كان فحص التحديث يعتبر أول رقم بيجي من النت هو النسخة الشغّالة، فالتلفون اللي فاتح نسخة قديمة (خصوصاً الآيفون) ما كان يعرف إنه في أحدث */
window.cacheVer = () =>
  window.caches
    ? caches
        .open('posiyad-v3')
        .then(c => c.match('./__ver'))
        .then(r => (r ? r.text() : ''))
        .then(t => +t || 0)
        .catch(() => 0)
    : Promise.resolve(0);
window.__runVer = navigator.serviceWorker && navigator.serviceWorker.controller ? cacheVer() : Promise.resolve(0);
/* v347: حارس مبكّر (أول ملف بالبرنامج، قبل أي إشي ممكن يعلق): لو البرنامج لسا على «جاري التحميل» بعد 10 ثواني
   بنكتب رقم النسخة والمرحلة، ومنحط زر «إعادة فتح البرنامج» بيمسح ملفات البرنامج المحفوظة بس (مش البيانات ولا العمليات اللي لسا ما انرفعت)
   وبيفتح من النت. نسخة الشاشة الرئيسية بالآيفون كانت تعلق وما يطلع ولا إشي */
window.__bootFix = () => {
  const lg = document.getElementById('lg'),
    box = lg && lg.querySelector('.box');
  if (!box || lg.style.display == 'none' || !/جاري التحميل/.test(box.textContent) || box.querySelector('#bootfix')) return false;
  const d = document.createElement('div');
  d.id = 'bootfix';
  box.appendChild(d);
  Promise.resolve(window.__runVer)
    .catch(() => 0)
    .then(v => {
      d.innerHTML =
        '<p class=mut style="font-size:12px">نسخة ' +
        (v || '—') +
        ' · ' +
        (window.__bst || 'البداية') +
        (typeof window.sbBootWatch == 'function' ? '' : ' · ملفات ناقصة') +
        '</p><button class=pri type=button>إعادة فتح البرنامج</button>';
      d.querySelector('button').onclick = () =>
        (window.caches ? caches.keys().then(ks => Promise.all(ks.map(k => caches.delete(k)))) : Promise.resolve())
          .catch(() => {})
          .then(() => location.reload());
    });
  return true;
};
(function () {
  const t0 = Date.now();
  const tick = () => {
    if (Date.now() - t0 > 90e3) return;
    if (Date.now() - t0 >= 10e3 && window.__bootFix()) return;
    setTimeout(tick, 1500);
  };
  setTimeout(tick, 3000);
})();
/* v238: نسخة التجربة (رابط فيه /staging/): معزولة تماماً عن بيانات المحل — تخزين بالذاكرة، بيانات وهمية، وما في اتصال بالسحابة.
   v336: ورابط التجربة للناس usesellio.com/test/ (نسخة من البرنامج الحقيقي، الدخول user / user). v337: انشال صندوق التجربة من شاشة التثبيت
   v339: «تجربة الحسابات» على staging بس (الرابط بآخره #cloud): مربوطة بمشروع Supabase التجريبي (مش مشروع المحل)، التخزين بـ sessionStorage
   (بيضل مع التحديث، وبينمسح لما يتسكّر التبويب)، وما في بيانات وهمية. المفتاح هون مفتاح عام (publishable) لمشروع التجربة */
const STGSB = 'https://jcdthftijmfkgnksgrdu.supabase.co',
  STGKEY =
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpjZHRoZnRpam1ma2dua3NncmR1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyMzU0OTEsImV4cCI6MjExMjgxMTQ5MX0.RupiVSx4N51j_RnexIUzSPfHEEocR7wxLUxRWC9BJaU';
(function () {
  const tst = /\/test\//.test(location.pathname);
  if (!tst && !/\/staging\//.test(location.pathname)) return;
  window.STAGING = true;
  let cloud = false;
  try {
    cloud = !tst && (location.hash == '#cloud' || sessionStorage.getItem('sbtest') == '1');
    if (cloud) {
      sessionStorage.setItem('sbtest', '1');
      if (location.hash == '#cloud') history.replaceState(null, '', location.pathname + location.search);
      if (!sessionStorage.getItem('sbcfg'))
        sessionStorage.setItem('sbcfg', JSON.stringify({ url: STGSB, key: STGKEY, users: 1 }));
    }
  } catch (x) {
    cloud = false;
  }
  window.STGCLOUD = cloud;
  const mem = {};
  const mk = () => ({
    getItem: k => (Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null),
    setItem: (k, v) => {
      mem[k] = String(v);
    },
    removeItem: k => {
      delete mem[k];
    },
    clear: () => {
      for (const k in mem) delete mem[k];
    },
    key: i => Object.keys(mem)[i] ?? null,
    get length() {
      return Object.keys(mem).length;
    }
  });
  try {
    Object.defineProperty(window, 'localStorage', { value: cloud ? window.sessionStorage : mk(), configurable: true });
  } catch (x) {
    document.write('<h2 style="color:red">لم تعمل نسخة التجربة في هذا المتصفح</h2>');
    throw x;
  }
  const real = window.indexedDB;
  try {
    Object.defineProperty(window, 'indexedDB', {
      value: {
        open: (n, v) => real.open((cloud ? 'stgcloud_' : 'staging_') + n, v),
        deleteDatabase: n => real.deleteDatabase((cloud ? 'stgcloud_' : 'staging_') + n),
        cmp: (a, b) => real.cmp(a, b),
        databases: () => Promise.resolve([])
      },
      configurable: true
    });
  } catch (x) {}
  const block = u => {
    const s = String((u && u.url) || u);
    if (cloud && (s.startsWith(STGSB + '/') || s.startsWith(STGSB.replace('https', 'wss') + '/'))) return false;
    return /supabase\.co|firebase|googleapis\.com\/identitytoolkit|securetoken/.test(s);
  };
  const f0 = window.fetch;
  window.fetch = (u, o) => (block(u) ? Promise.reject(new Error('staging: no cloud')) : f0(u, o));
  const X0 = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (m, u) {
    if (block(u)) throw new Error('staging: no cloud');
    return X0.apply(this, arguments);
  };
  const W0 = window.WebSocket;
  window.WebSocket = function (u, p) {
    if (block(u)) throw new Error('staging: no cloud');
    return new W0(u, p);
  };
  try {
    if (cloud) throw 0;
    const x = new XMLHttpRequest();
    x.open('GET', 'dev/demo-data.json', false);
    x.send();
    if (x.status == 200) mem.shopdata = x.responseText;
    /* v336: رابط التجربة للناس بيفتح نهاري وأزراره سكني غامق (طلب إياد) */
    if (tst && mem.shopdata) {
      const d = JSON.parse(mem.shopdata);
      d.meta = d.meta || {};
      d.meta.ui = Object.assign({}, d.meta.ui, { look: '', pri: '#2f3437', th3: 1 });
      mem.shopdata = JSON.stringify(d);
      mem.look = '';
      mem.pri = '#2f3437';
    }
  } catch (x) {}
  const bar = () => {
    if (!document.body) return setTimeout(bar, 50);
    const b = document.createElement('div');
    b.id = 'stgbar';
    b.textContent = tst
      ? '🧪 نسخة تجريبية — بيانات وهمية، وتُمسح كل التغييرات عند إغلاق الصفحة'
      : cloud
        ? '🧪 تجربة الحسابات — مربوطة بمشروع التجربة على السحابة، مش ببيانات المحل'
        : '🧪 نسخة تجربة — بيانات وهمية، ولا يُحفظ أي شيء على بيانات المحل';
    b.style.cssText =
      'position:fixed;bottom:0;left:0;right:0;z-index:99999;background:#dc2626;color:#fff;text-align:center;font:bold 14px sans-serif;padding:6px;pointer-events:none';
    document.body.appendChild(b);
  };
  bar();
})();
/* v327: الانتقال للدومين الخاص usesellio.com. إعدادات الجهاز (رابط ومفتاح Supabase العام، الإيميل، الملصق، الثيم…)
   محفوظة بالمتصفح لكل عنوان لحاله، فبتنتقل مرة وحدة: البرنامج القديم (iyadoo.github.io) بيبعتها بالرابط بعد # (ما بيوصل لأي سيرفر)
   والجديد بياخدها بس إذا: الجهاز فاضي، وجاي من البرنامج القديم نفسه، ورابط Supabase هو مشروع المحل. كلمة السر ما بتنتقل أبداً. */
const MVH = 'https://usesellio.com/',
  MVK = ['sbcfg', 'lblcfg', 'look', 'pri', 'shoplang', 'snv', 'lgu', 'aitts', 'wxc', 'wxl'],
  MVSB = 'https://kvydljyaxcfcdlsdaijt.supabase.co';
(function () {
  if (window.STAGING || !/^#mv=/.test(location.hash)) return;
  const h = location.hash.slice(4);
  history.replaceState(null, '', location.pathname + location.search);
  try {
    if (localStorage.getItem('sbcfg') || !/^https:\/\/iyadoo\.github\.io\//.test(document.referrer)) return;
    const o = JSON.parse(decodeURIComponent(escape(atob(h.replace(/-/g, '+').replace(/_/g, '/')))));
    const c = JSON.parse(o.sbcfg || 'null');
    if (!c || c.url.replace(/\/+$/, '') !== MVSB || c.pw) return;
    MVK.forEach(k => typeof o[k] == 'string' && localStorage.setItem(k, o[k]));
  } catch (x) {}
})();
/* v341: على البرنامج الحقيقي (usesellio.com) كل جهاز مربوط بمشروع المحل وبحسابات الموظفين: جهاز جديد أو ممسوح
   بيفتح مباشرة على شاشة الدخول (اسم المستخدم وكلمة المرور)، بدون ما حدا يكتب رابط أو مفتاح. الحساب المشترك مسكّر على السيرفر،
   فالجهاز اللي كان عليه بيتحوّل لحسابات الموظفين. المفتاح هون هو المفتاح العام (anon) — السيرفر ما بيعطي فيه ولا سجل بدون دخول موظف */
const LIVESB = MVSB,
  LIVEKEY =
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt2eWRsanlheGNmY2Rsc2RhaWp0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU1MDM4ODUsImV4cCI6MjExMTA3OTg4NX0.tlBKaxvJOpG3LhfUdESfOI1V23_LxErZmvBCPU8ZmPA';
function liveCfg(host, ls) {
  if (window.STAGING || !/^(www\.)?usesellio\.com$/.test(host)) return;
  try {
    let c = null;
    try {
      c = JSON.parse(ls.getItem('sbcfg') || 'null');
    } catch (x) {}
    if (c && c.url && c.url.replace(/\/+$/, '') !== LIVESB) return;
    if (c && c.users && !('pw' in c)) return;
    ls.setItem('sbcfg', JSON.stringify({ url: LIVESB, key: (c && c.key) || LIVEKEY, ...(c && c.email ? { email: c.email } : {}), users: 1 }));
  } catch (x) {}
}
liveCfg(location.hostname, localStorage);
/* v327: بالبرنامج القديم — أول ما يصير الدومين الجديد شغّال، شريط تحت بيدعو للانتقال (زر واحد) */
window.addEventListener('load', () => {
  if (window.STAGING || location.hostname !== 'iyadoo.github.io') return;
  fetch(MVH + 'version.json', { cache: 'no-store' })
    .then(r => r.ok && r.json())
    .then(v => {
      if (!v || !v.version || document.getElementById('mvbar')) return;
      const b = document.createElement('div');
      b.id = 'mvbar';
      b.innerHTML =
        '<span>🎉 البرنامج انتقل لعنوانه الجديد <b dir=ltr>usesellio.com</b> — انقل هذا الجهاز بكبسة واحدة (البيانات كلها بالسحابة).</span><button class=pri id=mvgo>الانتقال الآن</button>';
      document.body.appendChild(b);
      b.querySelector('#mvgo').onclick = () => {
        let c = null;
        try {
          c = JSON.parse(localStorage.getItem('sbcfg') || 'null');
        } catch (x) {}
        if (!c || !c.url) return (window.toast || alert)('هذا الجهاز غير مربوط بالسحابة — اربطه أولاً من الإعدادات حتى لا تضيع البيانات.');
        if (window.sbQ && sbQ.q.length) return (window.toast || alert)('في عمليات لسا ما انرفعت للسحابة — انتظر شوي (تأكد من الإنترنت) وجرّب مرة ثانية.');
        delete c.pw;
        const o = {};
        MVK.forEach(k => {
          const v = localStorage.getItem(k);
          if (v != null) o[k] = v;
        });
        o.sbcfg = JSON.stringify(c);
        const enc = btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        location.href = MVH + 'sales.html#mv=' + enc;
      };
    })
    .catch(() => {});
});

/* v276: بدون رمشة عند فتح البرنامج: التصميم المختار آخر مرة (look) بيتطبق فوراً، والشاشة مخفية (html:not(.rdy))
   لحد ما كل الملفات تتحمّل وترسم بأيقوناتها النهائية — js-20 (آخر ملف) بيحط rdy.
   v296: كانت بتنكشف بعد 4 ثواني حتى لو الملفات لسا بتتحمّل (نت بطيء) — فكانت تبيّن الأيقونات القديمة والتصميم النهاري.
   هلأ: بتنكشف بس لما يخلص التحميل، أو لو صار خطأ (ملف ما تحمّل أو غلط بالكود)، أو بعد 25 ثانية كحد أقصى. ولحد ما تنكشف: خلفية الثيم المختار
   (ليلي/نهاري بلونه) ومؤشر تحميل صغير — من هون مباشرة، قبل ما app.css يوصل. */
(function () {
  const r = document.documentElement;
  r.classList.add('ui35');
  let lk = '',
    pri = '';
  try {
    /* التصاميم: '' نهاري، dk ليلي، sf ناعم، cl ملوّن (LOOKS بـ js-04-core) */
    lk = localStorage.getItem('look');
    if (!['dk', 'sf', 'cl'].includes(lk)) lk = '';
    pri = localStorage.getItem('pri') || '';
  } catch (x) {}
  if (lk) r.dataset.look = lk;
  if (/^#[0-9a-f]{6}$/i.test(pri)) r.style.setProperty('--pri', pri);
  const dk = lk == 'dk',
    bg = { dk: '#081116', sf: '#e3e6e9', cl: '#f4f2f9' }[lk] || '#f1f3f0',
    st = document.createElement('style');
  st.id = 'bootcss';
  st.textContent =
    `html:not(.rdy){background:${bg};color-scheme:${dk ? 'dark' : 'light'}}html:not(.rdy) body{visibility:hidden}` +
    `html:not(.rdy)::after{content:'';position:fixed;top:50%;left:50%;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;` +
    `border:3px solid ${dk ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.1)'};border-top-color:var(--pri,#c8e65a);animation:bootspin .8s linear infinite}` +
    `@keyframes bootspin{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){html:not(.rdy)::after{animation:none}}`;
  (document.head || r).appendChild(st);
  const show = () => r.classList.add('rdy');
  /* غلط بالكود (window) أو ملف برنامج ما تحمّل (SCRIPT) — مش الخطوط أو الصور (بتفشل عادي بدون نت) */
  window.addEventListener('error', ev => (ev.target === window || (ev.target && ev.target.tagName == 'SCRIPT')) && show(), true);
  setTimeout(show, 25000);
})();
/* v238: تسجيل أخطاء البرنامج بـ Supabase (مجموعة _errors) — بنعرف بالغلط قبل ما يوصلنا من المحل. ما بيسجّل بيانات زباين ولا مبالغ */
(function () {
  const seen = new Set(),
    Q = [];
  let n = 0;
  const flush = () => {
    try {
      if (!Q.length || typeof db == 'undefined' || !db) return;
      while (Q.length) {
        const o = Q.shift();
        db.collection('_errors')
          .doc(o.at.toString(36) + Math.random().toString(36).slice(2, 6))
          .set(o)
          .catch(() => {});
      }
    } catch (x) {}
  };
  const rec = (msg, src, line, col, stack) => {
    try {
      msg = String(msg || '').slice(0, 300);
      const k = msg + '|' + src + '|' + line;
      if (seen.has(k) || n >= 20) return;
      seen.add(k);
      n++;
      Q.push({
        at: Date.now(),
        msg,
        src: String(src || '')
          .replace(location.origin, '')
          .slice(0, 120),
        line: line || 0,
        col: col || 0,
        stack: String(stack || '').slice(0, 1200),
        ver: window.__appVer || 0,
        mode: window.MODE || '',
        tab: (window.V && window.V.tab) || '',
        ua: navigator.userAgent.slice(0, 160)
      });
      flush();
    } catch (x) {}
  };
  window.addEventListener('error', e => rec(e.message, e.filename, e.lineno, e.colno, e.error && e.error.stack));
  window.addEventListener('unhandledrejection', e => {
    const r = e.reason;
    rec('promise: ' + ((r && r.message) || r), '', 0, 0, r && r.stack);
  });
  setInterval(flush, 15000);
  window.__errLog = { Q, flush, rec };
})();
/* ===== كتلة 0 ===== */
/* v179: نسخة محلية كاملة بـIndexedDB للعمل بدون إنترنت */ (function () {
  const DB = 'shopcache',
    ST = 'c',
    K = 'sbcache';
  window.__idbP = new Promise(ok => {
    let done = false;
    const fin = v => {
      if (!done) {
        done = true;
        ok(v);
      }
    };
    setTimeout(() => fin(null), 4000);
    try {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => {
        try {
          r.result.createObjectStore(ST);
        } catch (x) {}
      };
      r.onsuccess = () => {
        const d = r.result;
        window.__idbOK = true;
        window.__idbPut = o => {
          try {
            d.transaction(ST, 'readwrite').objectStore(ST).put(o, K);
          } catch (x) {}
        };
        try {
          const g = d.transaction(ST).objectStore(ST).get(K);
          g.onsuccess = () => {
            window.__idbC = g.result || null;
            fin(g.result || null);
          };
          g.onerror = () => fin(null);
        } catch (x) {
          fin(null);
        }
      };
      r.onerror = () => fin(null);
    } catch (x) {
      fin(null);
    }
  });
})();
/* ===== كتلة 1 ===== */
/* v180: تخزين دائم — المتصفح ما بيمسح النسخة المحلية */ (function () {
  try {
    const s = navigator.storage;
    if (!s || !s.persist) return;
    const go = () =>
      s
        .persisted()
        .then(p => {
          window.__persist = p;
          if (!p)
            return s.persist().then(r => {
              window.__persist = r;
            });
        })
        .catch(() => {});
    go();
    window.addEventListener('load', () => setTimeout(go, 3000));
  } catch (x) {}
})();
/* ===== كتلة 2 ===== */
if (location.hostname == '127.0.0.1' || location.port == '8766') {
  (function () {
    let all = null;
    const fail = async e => {
      let lg = '';
      try {
        lg = await (await fetch('/api/log')).text();
      } catch (x) {}
      const go = () => {
        const b = document.getElementById('lg');
        if (!b) return setTimeout(go, 200);
        b.style.display = 'flex';
        b.innerHTML =
          '<div class=box style="max-width:560px;text-align:right"><h2>POS</h2><p style="color:#c0392b;font-weight:700">تعذر تحميل البيانات</p><pre dir=ltr style="white-space:pre-wrap;font-size:11px;text-align:left;max-height:180px;overflow:auto;background:#0001;padding:8px;border-radius:8px">' +
          String((e && e.message) || e).replace(/</g, '&lt;') +
          '\n' +
          lg.replace(/</g, '&lt;') +
          '</pre><button onclick="location.reload()" style="margin-top:10px;padding:10px 18px;border-radius:10px;border:0;background:#16a34a;color:#fff;font-size:15px;cursor:pointer">إعادة المحاولة</button></div>';
      };
      go();
    };
    const ld = () =>
      all ||
      (all = new Promise((ok, no) => {
        const to = setTimeout(() => no(new Error('timeout: server did not answer /api/all in 25s')), 25000);
        fetch('/api/all')
          .then(async r => {
            if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + (await r.text()));
            return r.json();
          })
          .then(
            v => {
              clearTimeout(to);
              ok(v);
            },
            e => {
              clearTimeout(to);
              no(e);
            }
          );
      }).catch(e => {
        fail(e);
        throw e;
      }));
    const call = (m, u, b) =>
      fetch(u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b }).then(r => {
        if (!r.ok) throw new Error('http');
        return r;
      });
    window.LOCAL = true;
    window.claude = {
      use: async n => {
        if (n == 'db')
          return {
            collection: c => ({
              doc: id => ({
                set: o => call('PUT', '/api/doc/' + c + '/' + encodeURIComponent(id), JSON.stringify(o)),
                delete: () => call('DELETE', '/api/doc/' + c + '/' + encodeURIComponent(id))
              }),
              onSnapshot: (ok, er) => {
                ld()
                  .then(a => {
                    const m = a[c] || {};
                    ok({ docs: Object.keys(m).map(id => ({ id, data: () => m[id] })) });
                  })
                  .catch(() => er && er());
              }
            })
          };
        if (n == 'downloads') return { save: dlSave };
        return null;
      }
    };
    const ping = () => fetch('/api/ping').catch(() => {});
    ping();
    setInterval(ping, 10000);
  })();
}
/* v308: حفظ ملف (Excel / PDF / HTML). بنسخة الوندز المحلية بينحفظ عن طريق /api/save، وعلى النت (أو إذا فشل)
   بينزل بمجلد التنزيلات. قبل كانت الدالة موجودة بس بالنسخة المحلية، فكل أزرار الحفظ على النت كانت تفشل بصمت. */
async function dlSave(o) {
  if (window.LOCAL)
    try {
      const r = await fetch('/api/save?name=' + encodeURIComponent(o.filename), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: o.data });
      if (!r.ok) throw new Error('http');
      const pth = await r.text();
      if (window.toast) toast('تم الحفظ: ' + pth);
      return;
    } catch (x) {}
  const u = URL.createObjectURL(o.data instanceof Blob ? o.data : new Blob([o.data])),
    a = document.createElement('a');
  a.href = u;
  a.download = o.filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 60000);
  if (window.toast) toast('تم تنزيل الملف في مجلد التنزيلات');
}
/* v242: حماية من خلط النسخ بعد تقسيم الملفات. إذا الصفحة (sales.html) طلعت قديمة من الكاش وقائمة الملفات (modules.txt) طلعت جديدة من النت،
   بتكون الصفحة ناقصها ملفات. بنجيب sales.html جديدة (بتنحفظ بالكاش) وبنعيد التحميل مرة وحدة. إذا ضل الفرق بعدها بينسجّل بـ _errors */
(function () {
  const js = a => a.filter(f => /^js-[\w-]+\.js$/.test(f));
  window.__modCheck = async (txt, reload) => {
    const want = js(
        String(txt || '')
          .split('\n')
          .map(s => s.trim())
      ),
      have = js([...document.scripts].map(s => s.getAttribute('src') || ''));
    if (!want.length || want.join() == have.join()) {
      try {
        sessionStorage.removeItem('modfix');
      } catch (x) {}
      return 'ok';
    }
    let again = true;
    try {
      again = !!sessionStorage.getItem('modfix');
      if (!again) sessionStorage.setItem('modfix', '1');
    } catch (x) {}
    if (again) {
      try {
        window.__errLog &&
          __errLog.rec('mixed files: page=' + have.length + ' modules=' + want.length, 'modules.txt', 0, 0, '');
      } catch (x) {}
      return 'skip';
    }
    try {
      await fetch('sales.html', { cache: 'no-store' });
    } catch (x) {}
    (reload || (() => location.reload()))();
    return 'reload';
  };
  if (location.protocol == 'file:') return;
  document.addEventListener('DOMContentLoaded', () =>
    fetch('modules.txt?' + Date.now(), { cache: 'no-store' })
      .then(r => (r.ok ? r.text() : ''))
      .then(t => t && __modCheck(t))
      .catch(() => {})
  );
})();
