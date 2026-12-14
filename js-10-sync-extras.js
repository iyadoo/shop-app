/* ===== كتلة 17 ===== */
/* v186: باركود ملصقات أوضح (رمز البطاقة + عرض بنقاط الطابعة) وصوت عند قراءة الكاميرا */
(function () {
  function enc(s) {
    const out = [];
    let set = null,
      i = 0;
    const isD = j => j < s.length && s.charCodeAt(j) >= 48 && s.charCodeAt(j) <= 57;
    const run = j => {
      let k = j;
      while (isD(k)) k++;
      return k - j;
    };
    const toB = () => {
        if (set !== 'B') {
          out.push(set === null ? 104 : 100);
          set = 'B';
        }
      },
      toC = () => {
        if (set !== 'C') {
          out.push(set === null ? 105 : 99);
          set = 'C';
        }
      };
    while (i < s.length) {
      const r = run(i);
      if (r >= 4 || (r >= 2 && i == 0 && r == s.length && r % 2 == 0)) {
        let n = r;
        if (n % 2) {
          toB();
          out.push(s.charCodeAt(i) - 32);
          i++;
          n--;
        }
        toC();
        for (let k = 0; k < n; k += 2) {
          out.push(+s.substr(i, 2));
          i += 2;
        }
      } else {
        toB();
        out.push(s.charCodeAt(i) - 32);
        i++;
      }
    }
    let sum = out[0];
    for (let j = 1; j < out.length; j++) sum += j * out[j];
    out.push(sum % 103, 106);
    return out;
  }
  window.bc128enc = enc;
  window.bcSvg = (s, f, c) => {
    f = f || {};
    c = c || { w: 50, pad: 0 };
    const P = enc(String(s)).map(x => C128[x]);
    let m = 10;
    for (const p of P) for (const ch of p) m += +ch;
    const dpi = +f.dpi || 203,
      dot = 25.4 / dpi,
      avail = Math.max(5, ((+c.w || 50) - 2 * (+c.pad || 0)) * ((+f.wp || 100) / 100)),
      k = Math.floor(avail / (m * dot)),
      wmm = k >= 1 ? m * k * dot : avail;
    let x = 5,
      r = '';
    for (const p of P)
      for (let q = 0; q < p.length; q++) {
        const w = +p[q];
        if (q % 2 == 0) r += `<rect x="${x}" y="0" width="${w}" height="10"/>`;
        x += w;
      }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${m} 10" preserveAspectRatio="none" style="width:${wmm.toFixed(3)}mm;height:${+f.h || 10}mm;display:block;margin:.4mm auto;shape-rendering:crispEdges;flex:none" fill="#000">${r}</svg>`;
  };
  let ac = null;
  const get = () => {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state == 'suspended') ac.resume();
    } catch (x) {}
    return ac;
  };
  ['pointerdown', 'touchstart', 'keydown'].forEach(ev =>
    document.addEventListener(
      ev,
      () => {
        get();
      },
      { passive: true, capture: true }
    )
  );
  window.scBeep = ok => {
    const a = get();
    if (!a) return;
    const t = a.currentTime + 0.01;
    const tone = (f, s, d) => {
      const o = a.createOscillator(),
        g = a.createGain();
      o.type = 'square';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + s);
      g.gain.exponentialRampToValueAtTime(0.3, t + s + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + s + d);
      o.connect(g);
      g.connect(a.destination);
      o.start(t + s);
      o.stop(t + s + d + 0.03);
    };
    if (ok) tone(2600, 0, 0.13);
    else {
      tone(420, 0, 0.16);
      tone(420, 0.24, 0.16);
    }
  };
})();

/* ===== كتلة 18 ===== */
/* v188: مزامنة أسرع بين الأجهزة (تحديث عند الرجوع للتطبيق + فحص كل 30 ثانية) وتنبيه بوجود نسخة جديدة */
(function () {
  let hidAt = 0,
    busy = false;
  const run = async full => {
    const R = window.SBR;
    if (busy || !R || !R.cl || window.SBOFF || !navigator.onLine) return;
    busy = true;
    try {
      if (full && R.reload && sbFullDue()) R.reload(); /* v298: الكامل مرة باليوم بس؛ غير هيك التغييرات بس */
      else if (R.delta) await R.delta();
    } catch (x) {
      console.warn('resync', x);
    } finally {
      busy = false;
    }
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      hidAt = Date.now();
      return;
    }
    const away = hidAt ? Date.now() - hidAt : 0;
    hidAt = 0;
    if (away > 15 * 60e3) run(true);
    else if (away > 3e3) run(false);
    if (window.sbFlush)
      try {
        sbFlush();
      } catch (x) {}
    chk();
  });
  window.addEventListener('focus', () => run(false));
  window.addEventListener('pageshow', ev => {
    if (ev.persisted) run(true);
  });
  setInterval(() => {
    if (!document.hidden) run(false);
  }, 30e3);
  /* v330: الدومين usesellio.com كمان (كان بس github.io، فما كان يطلع زر «توجد نسخة جديدة» على العنوان الجديد) */
  const web = /github\.io$|^(www\.)?usesellio\.com$/.test(location.hostname);
  let v0 = null,
    shown = false,
    lastChk = 0;
  /* زر «توجد نسخة جديدة» — مرة وحدة */
  function updBtn() {
    if (shown) return;
    shown = true;
    /* v347: لو البرنامج لسا على «جاري التحميل» (ما في دخول ولا فاتورة) والنسخة الجديدة جاهزة: بنفتحها لحالنا، مرة وحدة بالجلسة.
       نسخة الشاشة الرئيسية بالآيفون كانت تضل على نسخة قديمة عالقة وما حدا يشوف الزر */
    try {
      if (typeof V != 'undefined' && !V.li && (!V.mr || V.lgm == 'load') && !sessionStorage.getItem('updrl')) {
        sessionStorage.setItem('updrl', '1');
        return location.reload();
      }
    } catch (x) {}
    const b = document.createElement('button');
    b.textContent = '⬆ توجد نسخة جديدة من البرنامج — اضغط هنا للتحديث';
    /* v345: تحت الكاميرا/الجزيرة بالآيفون (safe-area)، وبيلتف على الشاشة الضيقة بدل ما يطلع برا */
    b.style.cssText =
      'position:fixed;left:50%;transform:translateX(-50%);top:calc(10px + env(safe-area-inset-top,0px));z-index:9999;background:#16a34a;color:#fff;border:0;border-radius:999px;padding:10px 18px;font-size:14px;font-weight:bold;box-shadow:0 2px 10px #0006;cursor:pointer;max-width:calc(100vw - 24px);width:max-content';
    b.onclick = () => {
      try {
        if (
          typeof V != 'undefined' &&
          V.cart &&
          V.cart.length &&
          !confirm(I18N.tr('توجد فاتورة مفتوحة — هل أنت متأكد أنك تريد التحديث الآن؟'))
        )
          return;
      } catch (x) {}
      location.reload();
    };
    document.body.appendChild(b);
  }
  if (web && navigator.serviceWorker)
    navigator.serviceWorker.addEventListener('message', ev => ev.data && ev.data.t == 'upd' && updBtn());
  /* v345: run = النسخة اللي شغّالة، net = آخر نسخة على النت، cached = اللي نزّلها الـ service worker، sw = في service worker.
     'btn' = الملفات جاهزة (أو ما في service worker) فبيطلع الزر، 'chk' = بنطلب من الـ service worker ينزّلها وهو بيبعت upd */
  window.updDecide = (run, net, cached, sw) => (!(net > run) ? 'none' : !sw || cached >= net ? 'btn' : 'chk');
  /* v345: «تحديث الآن» (من صفحة التحديثات): بنطلب النسخة الجديدة من الـ service worker ومنعيد الفتح أول ما توصل.
     لو ما وصلت خلال 20 ثانية (أو ما في service worker) بنمسح النسخة المحفوظة ومنفتح من النت */
  window.updNow = async () => {
    const sw = navigator.serviceWorker && navigator.serviceWorker.controller;
    const hard = () =>
      (window.caches ? caches.keys().then(ks => Promise.all(ks.map(k => caches.delete(k)))) : Promise.resolve())
        .catch(() => {})
        .then(() => location.reload());
    if (!sw) return hard();
    if ((await cacheVer()) > (window.__appVer || 0)) return location.reload();
    toast('جاري تنزيل النسخة الجديدة…');
    navigator.serviceWorker.addEventListener('message', ev => ev.data && ev.data.t == 'upd' && location.reload());
    sw.postMessage('chk');
    setTimeout(hard, 20e3);
  };
  async function chk() {
    if (!web || shown || Date.now() - lastChk < 60e3) return;
    lastChk = Date.now();
    try {
      const j = await fetch('version.json?' + Date.now(), { cache: 'no-store' }).then(r => r.json());
      const v = +j.version || 0;
      if (v0 == null) {
        v0 = (await window.__runVer) || v; /* v345: النسخة الشغّالة فعلاً، مش أول رقم من النت */
        window.__appVer = v0;
        window.__appName = v0 == v ? j.name || String(v) : String(v0); /* v270: اسم النسخة (10.1) بشاشة الإعدادات */
      }
      window.__appNet = v;
      /* v298: البرنامج بيفتح من النسخة المحفوظة؛ النسخة الجديدة بينزّلها الـ service worker كاملة وبعدين بيبعت upd (تحت).
         بدونه (نسخة الوندز أو التجربة) الزر بيطلع مباشرة زي قبل */
      const sw = navigator.serviceWorker && navigator.serviceWorker.controller;
      const d = updDecide(v0, v, sw ? await cacheVer() : 0, !!sw);
      if (d == 'btn') updBtn();
      else if (d == 'chk') sw.postMessage('chk');
    } catch (x) {}
  }
  if (web) {
    setTimeout(chk, 5e3);
    setInterval(() => {
      if (!document.hidden) chk();
    }, 10 * 60e3);
  }
})();
