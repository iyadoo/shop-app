/* v238: نسخة التجربة (رابط فيه /staging/): معزولة تماماً عن بيانات المحل — تخزين بالذاكرة، بيانات وهمية، وما في اتصال بالسحابة */
(function () {
  if (!/\/staging\//.test(location.pathname)) return;
  window.STAGING = true;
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
    Object.defineProperty(window, 'localStorage', { value: mk(), configurable: true });
  } catch (x) {
    document.write('<h2 style="color:red">لم تعمل نسخة التجربة في هذا المتصفح</h2>');
    throw x;
  }
  const real = window.indexedDB;
  try {
    Object.defineProperty(window, 'indexedDB', {
      value: {
        open: (n, v) => real.open('staging_' + n, v),
        deleteDatabase: n => real.deleteDatabase('staging_' + n),
        cmp: (a, b) => real.cmp(a, b),
        databases: () => Promise.resolve([])
      },
      configurable: true
    });
  } catch (x) {}
  const block = u =>
    /supabase\.co|firebase|googleapis\.com\/identitytoolkit|securetoken/.test(String((u && u.url) || u));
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
    const x = new XMLHttpRequest();
    x.open('GET', 'dev/demo-data.json', false);
    x.send();
    if (x.status == 200) mem.shopdata = x.responseText;
  } catch (x) {}
  const bar = () => {
    if (!document.body) return setTimeout(bar, 50);
    const b = document.createElement('div');
    b.textContent = '🧪 نسخة تجربة — بيانات وهمية، ولا يُحفظ أي شيء على بيانات المحل';
    b.style.cssText =
      'position:fixed;bottom:0;left:0;right:0;z-index:99999;background:#dc2626;color:#fff;text-align:center;font:bold 14px sans-serif;padding:6px;pointer-events:none';
    document.body.appendChild(b);
  };
  bar();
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
          '<div class=box style="max-width:560px;text-align:right"><h2>POS BY IYAD</h2><p style="color:#c0392b;font-weight:700">تعذر تحميل البيانات</p><pre dir=ltr style="white-space:pre-wrap;font-size:11px;text-align:left;max-height:180px;overflow:auto;background:#0001;padding:8px;border-radius:8px">' +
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
        if (n == 'downloads')
          return {
            save: async o => {
              try {
                const r = await call('POST', '/api/save?name=' + encodeURIComponent(o.filename), o.data),
                  pth = await r.text();
                if (window.toast) toast('تم الحفظ: ' + pth);
              } catch (x) {
                const u = URL.createObjectURL(o.data instanceof Blob ? o.data : new Blob([o.data])),
                  a = document.createElement('a');
                a.href = u;
                a.download = o.filename;
                document.body.appendChild(a);
                a.click();
                a.remove();
                if (window.toast) toast('تم تنزيل الملف في مجلد التنزيلات');
              }
            }
          };
        return null;
      }
    };
    const ping = () => fetch('/api/ping').catch(() => {});
    ping();
    setInterval(ping, 10000);
  })();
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

/* v268: شاشة التحميل (posLoader) — حلقات نقاط ملونة بتلمع بموجة بتلف، و POS بالنص، وأيقونات المحل بتطلع من الحلقة.
   بتشتغل لحالها على شاشة الفتح (#lg)، و posBusy(نص) / posBusyEnd() بيغطوا الشاشة وقت العمليات الطويلة (مثل الاسترجاع). */
(function () {
  const RINGS = [
      [118, 34, 4.2],
      [140, 40, 4.6],
      [162, 46, 5.0],
      [184, 52, 5.2],
      [206, 58, 5.4]
    ],
    STOPS = [
      [0, [244, 132, 120]],
      [70, [214, 110, 200]],
      [140, [150, 120, 235]],
      [200, [110, 150, 240]],
      [250, [150, 175, 230]],
      [300, [226, 170, 150]],
      [360, [244, 132, 120]]
    ];
  const col = a => {
    a = ((a % 360) + 360) % 360;
    for (let i = 1; i < STOPS.length; i++)
      if (a <= STOPS[i][0]) {
        const [a0, c0] = STOPS[i - 1],
          [a1, c1] = STOPS[i],
          t = (a - a0) / (a1 - a0);
        return c0.map((v, k) => Math.round(v + (c1[k] - v) * t));
      }
    return STOPS[0][1];
  };
  const st = 'fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"',
    ICONS = [
      ['#34c759', `<svg viewBox="0 0 24 24" ${st}><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>`],
      ['#af52de', `<svg viewBox="0 0 24 24" ${st}><path d="M12 6.5a2 2 0 1 1 2-2"/><path d="M12 6.5v1.5L3 15h18l-9-7"/></svg>`],
      ['#ff9f0a', `<svg viewBox="0 0 24 24" ${st}><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg>`],
      ['#007aff', `<svg viewBox="0 0 24 24" ${st}><path d="M8 3 4 6l2 4 2-1v12h8V9l2 1 2-4-4-3a4 4 0 0 1-8 0z"/></svg>`],
      ['#1d1d1f', `<svg viewBox="0 0 24 24" ${st}><path d="M4 6v12M7 6v12M10 6v12M13 6v12M17 6v12M20 6v12"/></svg>`],
      ['#30b0c7', `<svg viewBox="0 0 24 24" ${st}><path d="M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18z"/></svg>`],
      ['#ff375f', `<svg viewBox="0 0 24 24" ${st}><path d="M3 12V4h8l10 10-8 7z"/><circle cx="7.5" cy="8" r="1.3"/></svg>`],
      ['#28a745', `<svg viewBox="0 0 24 24" ${st}><rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/></svg>`]
    ];
  function posLoader(root) {
    const ring = root && root.querySelector('.pld-r'),
      cv = ring && ring.querySelector('canvas');
    if (!cv || cv.dataset.on) return;
    cv.dataset.on = 1;
    const x = cv.getContext('2d'),
      S = 600,
      C = S / 2,
      dots = [],
      reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    RINGS.forEach(([r, n, s], ri) => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 360 + ri * 3.7;
        dots.push({ r, a, s, c: col(a), ph: Math.random() * 6.28 });
      }
    });
    const draw = t => {
      if (!cv.isConnected) return; // الشاشة راحت → الحركة بتوقف
      x.clearRect(0, 0, S, S);
      const head = (t / 22) % 360;
      for (const d of dots) {
        const gap = ((((d.a - head) % 360) + 360) % 360),
          wave = reduce ? 0.6 : Math.max(0, 1 - gap / 200),
          tw = 0.5 + 0.5 * Math.sin(t / 380 + d.ph),
          k = 0.35 + 0.65 * Math.max(wave, 0.25 * tw),
          rad = ((d.a - 90) * Math.PI) / 180,
          R = d.r + (reduce ? 0 : 3 * wave);
        x.globalAlpha = 0.25 + 0.75 * k;
        x.fillStyle = `rgb(${d.c[0]},${d.c[1]},${d.c[2]})`;
        x.beginPath();
        x.arc(C + R * Math.cos(rad), C + R * Math.sin(rad), d.s * (0.6 + 0.55 * k), 0, 6.283);
        x.fill();
      }
      x.globalAlpha = 1;
      if (!reduce) requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
    if (reduce) return;
    let k = 0,
      ang = -40;
    const pop = () => {
      if (!ring.isConnected || getComputedStyle(root).display == 'none') return;
      const [bg, svg] = ICONS[k++ % ICONS.length],
        w = ring.clientWidth,
        R1 = w * 0.33,
        R0 = w * 0.26;
      ang += 52 + Math.random() * 14;
      const r = ((ang - 90) * Math.PI) / 180,
        p = R => `translate(${R * Math.cos(r)}px,${R * Math.sin(r)}px)`,
        el = document.createElement('div');
      el.className = 'pld-i';
      el.style.background = bg;
      el.innerHTML = svg;
      ring.appendChild(el);
      el.animate(
        [
          { transform: p(R0) + ' scale(.2)', opacity: 0 },
          { transform: p(R1) + ' scale(1.12)', opacity: 1, offset: 0.22 },
          { transform: p(R1) + ' scale(1)', opacity: 1, offset: 0.32 },
          { transform: p(R1 + 4) + ' scale(1)', opacity: 1, offset: 0.72 },
          { transform: p(R0) + ' scale(.25)', opacity: 0 }
        ],
        { duration: 2000, easing: 'cubic-bezier(.2,.8,.2,1)' }
      ).onfinish = () => el.remove();
      setTimeout(pop, 1050);
    };
    setTimeout(pop, 450);
  }
  window.posLoader = posLoader;
  window.posBusy = txt => {
    let o = document.getElementById('pld-ov');
    if (!o) {
      o = document.createElement('div');
      o.id = 'pld-ov';
      o.innerHTML =
        '<div class="pld"><div class="pld-r"><canvas width="600" height="600"></canvas><div class="pld-c"><b>POS</b></div></div><p class="pld-t"></p></div>';
      document.body.appendChild(o);
    }
    o.querySelector('.pld-t').textContent = txt || 'جاري التحميل…';
    posLoader(o);
  };
  window.posBusyEnd = () => {
    const o = document.getElementById('pld-ov');
    if (o) o.remove();
  };
  const go = () => posLoader(document.getElementById('lg'));
  if (document.readyState == 'loading') document.addEventListener('DOMContentLoaded', go);
  else go();
})();
