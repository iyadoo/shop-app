/* POS BY IYAD — يخلي البرنامج يفتح حتى لو النت مقطوع.
   ملفات البرنامج: من الإنترنت أولاً (عشان التحديثات)، وإذا ما في نت من النسخة المحفوظة.
   المكتبات (lib/) جزء من ملفات البرنامج، ومكتبة Supabase بتنحفظ من أول مرة. الخطوط: من النسخة المحفوظة أولاً.
   طلبات Supabase وFirebase ما بنلمسها أبداً. */
const CACHE = 'posiyad-v2';
const LIBS = /^https:\/\/(cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;

self.addEventListener('install', e => {
  e.waitUntil(fetch('./modules.txt', { cache: 'no-store' }).then(r => r.ok ? r.text() : 'sales.html')
    .catch(() => 'sales.html')
    .then(t => caches.open(CACHE).then(c => c.addAll(['./manifest.webmanifest', './icon-192.png', './icon-512.png', './lib/supabase.min.js', './shopify-sales.mp3', ...t.split('\n').filter(Boolean).map(f => './' + f.trim())])))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const timeout = (p, ms) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('timeout')), ms); p.then(r => { clearTimeout(t); ok(r) }, er => { clearTimeout(t); no(er) }) });

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const same = url.origin === self.location.origin;
  if (same && /version\.json$/.test(url.pathname)) return; // فحص التحديثات دايماً من النت
  if (same) {
    const key = req.mode === 'navigate' ? './sales.html' : url.pathname.replace(/^.*\//, './');
    e.respondWith(timeout(fetch(req, { cache: 'no-store' }), 6000).then(r => {
      if (r && r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(key, cp)) }
      return r;
    }).catch(() => caches.match(key).then(h => h || caches.match(req))));
    return;
  }
  if (LIBS.test(req.url)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r && (r.ok || r.type === 'opaque')) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)) }
      return r;
    })));
  }
});
