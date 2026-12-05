/* Gate check: keeps the scanner opening even when the internet is weak.
   Page: network first, saved copy when offline. Build files (/assets): saved once, used again. Never caches the backend. */
const CACHE = 'gate-v1';
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['/verify', '/verify.webmanifest', '/gate-icon-192.png']).catch(() => {}))); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then((r) => { const c = r.clone(); caches.open(CACHE).then((x) => x.put('/verify', c)); return r; })
      .catch(() => caches.match('/verify')));
    return;
  }
  if (u.pathname.startsWith('/assets/') || u.pathname.startsWith('/logos/') || u.pathname.startsWith('/gate-icon')) {
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then((x) => x.put(e.request, c)); } return r; })));
  }
});
