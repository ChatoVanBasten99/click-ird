const VERSION = 'v23';
const CACHE = 'canciones-' + VERSION;
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './logo.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Archivos propios: primero caché; fuentes de Google: se guardan al primer uso
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (e.request.url.includes('workers.dev')) return; // la búsqueda siempre va a la red
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      const u = new URL(e.request.url);
      if (res.ok && (u.origin === location.origin || u.host.endsWith('googleapis.com') || u.host.endsWith('gstatic.com'))) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
