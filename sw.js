// Service Worker de Mekatikos — solo para cumplir el criterio de "instalable"
// y dar una base offline mínima. NO cachea datos de Firestore (siempre en vivo).
const CACHE = 'mekatikos-v1';
const SHELL = ['./', './index.html', './manifest.json'];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Network-first para todo: si hay internet, siempre se usa la versión más reciente
// (precios/stock/pedidos deben ser en vivo). Si no hay internet, se sirve el cascarón
// cacheado para que la app al menos abra en vez de mostrar el error del navegador.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(event.request).then((hit) => hit || caches.match('./index.html')))
  );
});
