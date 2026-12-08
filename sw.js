// Keeps the last-loaded pages and data so the site still opens without a signal.
// Own files: network first (so an online visit is always fresh), the saved copy when the network
// fails or takes too long. Fonts: saved copy first. Crests and live scores are not stored.
const CACHE = 'perdball-v1';
const WAIT = 5000;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const own = url.origin === self.location.origin;
  const font = /^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!own && !font) return;
  // Version stamps and the hourly data stamp change the query; the saved copy is kept per path.
  const key = own ? url.origin + url.pathname : req.url;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(key);
    if (font && saved) return saved;
    const fresh = fetch(req).then((res) => {
      if (res.ok) cache.put(key, res.clone());
      return res;
    });
    if (!saved) return fresh;
    const slow = new Promise((resolve) => setTimeout(() => resolve(saved), WAIT));
    return Promise.race([fresh.catch(() => saved), slow]);
  })());
});

// Tapping a goal alert brings the site to the front.
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window' });
    if (all.length) return all[0].focus();
    return self.clients.openWindow(self.registration.scope);
  })());
});
