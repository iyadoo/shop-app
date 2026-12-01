/* POS BY IYAD — يخلي البرنامج يفتح حتى لو النت مقطوع.
   البرنامج نفسه: من الإنترنت أولاً (عشان التحديثات)، وإذا ما في نت من النسخة المحفوظة.
   المكتبات والخطوط والأيقونات: من النسخة المحفوظة أولاً.
   طلبات Supabase وFirebase ما بنلمسها أبداً. */
const CACHE = 'posiyad-v1';
const SHELL = ['./sales.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
const LIBS = /^https:\/\/(cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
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
  if (same && (req.mode === 'navigate' || /sales\.html$/.test(url.pathname))) {
    e.respondWith(timeout(fetch(req, { cache: 'no-store' }), 6000).then(r => {
      if (r && r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put('./sales.html', cp)) }
      return r;
    }).catch(() => caches.match('./sales.html')));
    return;
  }
  if (same || LIBS.test(req.url)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r && (r.ok || r.type === 'opaque')) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)) }
      return r;
    })));
  }
});
