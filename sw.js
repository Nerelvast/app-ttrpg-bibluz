// Magazyn TTRPG-UZ — tryb offline. Osobna pamięć (nie miesza się z Biblioteką TTRPG).
// Online: pobiera najnowszą wersję i odświeża kopię. Offline: używa zapisanej kopii.
const CACHE = 'magazyn-uz-v10';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'zxing.min.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  // usuwa tylko stare wersje pamięci Magazynu — pamięci Biblioteki nie rusza
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('magazyn-uz-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const scope = self.registration.scope;
  if (e.request.method !== 'GET' || !e.request.url.startsWith(scope)) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
        return res;
      })
      .catch(() => caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true }).then(hit => hit || c.match('index.html'))))
  );
});
