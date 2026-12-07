/* Botica dos Antigos: guarda o app para abrir mesmo sem internet.
   Sempre tenta a internet primeiro (assim as atualizações chegam), e usa a cópia guardada se cair. */
const CACHE = 'botica-v3';
const BASE = ['./', './manifest.webmanifest', './assets/capa.jpg', './assets/icone-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.pathname.endsWith('.pdf')) return;
  const meu = u.origin === location.origin;
  const fonte = u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
  if (!meu && !fonte) return;
  e.respondWith(
    fetch(req).then(r => {
      if (r.ok || r.type === 'opaque') { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); }
      return r;
    }).catch(() => caches.match(req).then(m => m || (req.mode === 'navigate' ? caches.match('./') : undefined)))
  );
});
