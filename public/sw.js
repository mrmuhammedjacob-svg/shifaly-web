// Offline support for a hosted copy. Pages are fetched from the network first, so a new release is never
// hidden behind an old cached page; the cache is only a fallback for offline use. Built files have hashed
// names and never change, so they are served from the cache once fetched. Recitation audio is streamed, not cached.
const CACHE = 'shifaly-v2';
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', './manifest.webmanifest', './mark.png', './logo320.png'])));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const old = (await caches.keys()).filter((k) => k !== CACHE);
    await Promise.all(old.map((k) => caches.delete(k)));
    await self.clients.claim();
    // An older version could leave a page stuck on "Loading". Reload open pages once so they pick up this release.
    if (old.length) for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});
  })());
});
const put = (req, res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; };
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.includes('/assets/')) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => put(req, r))));
    return;
  }
  e.respondWith(
    fetch(req).then((r) => put(req, r)).catch(async () =>
      (await caches.match(req)) || (req.mode === 'navigate' ? caches.match('./') : Response.error())),
  );
});
