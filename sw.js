const CACHE = 'personal-writer-29';
const HOME = new URL('./index.html', self.registration.scope).href;
self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('personal-writer-') && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const navigation = request.mode === 'navigate';
    const key = navigation ? HOME : request;
    try {
      const response = await fetch(request, {cache: 'no-store'});
      if (response.ok) {
        try { const cache = await caches.open(CACHE); await cache.put(key, response.clone()); } catch (_) {}
      }
      return response;
    } catch (_) {
      try { const cached = await caches.match(key, {cacheName: CACHE}); if (cached) return cached; } catch (_) {}
      return new Response(navigation ? 'Нет подключения к интернету. Откройте Writer’s Space снова после восстановления связи.' : 'Offline', {status: 503, headers: {'Content-Type': 'text/plain; charset=utf-8'}});
    }
  })());
});
