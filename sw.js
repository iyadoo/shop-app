/* POS — يخلي البرنامج يفتح فوراً، وحتى لو النت مقطوع.
   v298: ملفات البرنامج من النسخة المحفوظة أولاً (فتح فوري، بدون ما ينزل ~1MB كل مرة). مع كل فتحة بنفحص version.json بالخلفية:
   إذا في نسخة جديدة بننزّل كل ملفاتها مع بعض (?v=رقم النسخة عشان ما نوخذ ملف قديم من الـ CDN)، وبس لما كلهم يوصلوا سليمين
   بنحطهم مكان القديمة دفعة وحدة (ما في خلط نسخ)، وبنبلّغ البرنامج (رسالة upd) فبيطلع زر «توجد نسخة جديدة».
   نسخة التجربة (/staging/) ورابط التجربة للناس (/test/) ما بنلمسهم. المكتبات الخارجية والخطوط: من النسخة المحفوظة أولاً. طلبات Supabase وFirebase ما بنلمسها أبداً. */
const CACHE = 'posiyad-v3';
const LIBS = /^https:\/\/(cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
/* v313: مكتبة الباركود بالكاميرا (zxing) انضافت، عشان المسح بالكاميرا يشتغل بدون نت من أول مرة */
const EXTRA = ['./manifest.webmanifest', './icon-192.png', './icon-512.png', './lib/supabase.min.js', './lib/lenis.min.js', './lib/zxing.min.js', './shopify-sales.mp3'];
const keyOf = u => './' + new URL(u, self.location).pathname.replace(/^.*\//, '');
const verNow = () => fetch('./version.json?' + Date.now(), { cache: 'no-store' }).then(r => r.json()).then(j => +j.version || 0);
const verCached = () => caches.open(CACHE).then(c => c.match('./__ver')).then(r => (r ? r.text() : '0')).then(Number);

async function fetchAll(ver) {
  const t = await fetch('./modules.txt?v=' + ver, { cache: 'no-store' }).then(r => (r.ok ? r.text() : Promise.reject(new Error('modules'))));
  const files = [...EXTRA, ...t.split('\n').filter(Boolean).map(f => './' + f.trim())];
  const rs = await Promise.all(files.map(f => fetch(f + '?v=' + ver, { cache: 'no-store' }).then(r => {
    if (!r.ok) throw new Error(f);
    return [keyOf(f), r];
  })));
  const c = await caches.open(CACHE);
  await Promise.all(rs.map(([k, r]) => c.put(k, r)));
  await c.put('./__ver', new Response(String(ver)));
}
let checking = null;
function check() {
  if (!checking)
    checking = (async () => {
      const [n, o] = await Promise.all([verNow(), verCached()]);
      if (n > o) {
        await fetchAll(n);
        (await self.clients.matchAll()).forEach(c => c.postMessage({ t: 'upd', v: n }));
      }
    })().catch(() => {}).finally(() => (checking = null));
  return checking;
}

/* v347: النسخة اللي كانت محفوظة قبل هالتحديث. نسخة الشاشة الرئيسية بالآيفون علقت على «جاري التحميل» بنسخة قبل 346
   وما كانت تاخذ التحديث، فلما ينزل هالـ service worker: لو المحفوظ أقدم من 347 بنعيد فتح البرنامج المفتوح لحاله.
   ولو تنزيل الملفات الجديدة ما كمل، بنمسح ملفات البرنامج المحفوظة (بس ملفات البرنامج، مش البيانات) فبيفتح من النت */
const FIXV = 347;
self.addEventListener('install', e => {
  e.waitUntil(
    (async () => {
      const old = await verCached().catch(() => 0);
      let n = 0;
      try {
        n = await verNow();
        await fetchAll(n);
      } catch (x) {}
      try {
        const c = await caches.open(CACHE);
        if (old && old < FIXV) await c.put('./__old', new Response(String(old)));
        if (n && (await verCached()) < n) await caches.delete(CACHE);
      } catch (x) {}
    })().then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches
      .keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
      .then(async () => {
        const c = await caches.open(CACHE);
        const r = await c.match('./__old');
        if (!r) return;
        await c.delete('./__old');
        const ws = await self.clients.matchAll({ type: 'window' });
        ws.forEach(w => {
          try {
            if (w.navigate) w.navigate(w.url).catch(() => w.postMessage({ t: 'upd' }));
            else w.postMessage({ t: 'upd' });
          } catch (x) {}
        });
      })
      .catch(() => {})
  );
});
self.addEventListener('message', e => {
  if (e.data === 'chk') e.waitUntil(check());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const same = url.origin === self.location.origin;
  const nav = req.mode === 'navigate' && /(\/|sales\.html)$/.test(url.pathname);
  if (same && req.mode === 'navigate' && !nav) return; // صفحات ثانية (مثل dev/) من النت
  /* من النت دايماً: فحص النسخة، نسخة التجربة، وأي طلب فيه ?… (غير فتح البرنامج نفسه مثل ?m=pos) */
  if (same && (/version\.json$/.test(url.pathname) || /\/(staging|test)\//.test(url.pathname) || (url.search && !nav))) return;
  if (same) {
    const key = nav ? './sales.html' : keyOf(req.url);
    if (nav) e.waitUntil(check());
    e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(hit => hit || fetch(req).then(r => {
      if (r && r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(key, cp)) }
      return r;
    })));
    return;
  }
  if (LIBS.test(req.url)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r && (r.ok || r.type === 'opaque')) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)) }
      return r;
    })));
  }
});
