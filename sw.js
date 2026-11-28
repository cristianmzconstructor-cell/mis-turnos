/* Mis Turnos - Service Worker
   - La página (index.html) se pide primero a internet, así SIEMPRE ves la última versión.
   - Si no hay internet, usa la última copia guardada (funciona sin conexión).
   - Los demás archivos (íconos, xlsx, manifest) se guardan al usarlos.
   Para forzar una actualización en el futuro, cambia el número de VERSION. */
const VERSION = 'v7';
const CACHE = 'mis-turnos-' + VERSION;

self.addEventListener('install', () => { self.skipWaiting(); });

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const isPage = req.mode === 'navigate' || /\/(index\.html)?$/.test(new URL(req.url).pathname);

  if (isPage) {
    e.respondWith(
      fetch(new Request(req.url, { cache: 'no-cache' }))
        .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res; })
        .catch(() => caches.match(req).then(m => m || caches.match('/index.html') || caches.match('/')))
    );
    return;
  }
  e.respondWith(
    caches.match(req).then(m => m || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }))
  );
});
