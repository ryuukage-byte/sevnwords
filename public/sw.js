// Service worker sederhana: cache-first untuk aset statis, network-first untuk navigasi.
const CACHE_NAME = 'sevnwords-v2';
// Path relatif terhadap scope SW agar jalan di root maupun subfolder (GitHub Pages).
const INDEX = new URL('./index.html', self.registration.scope).href;
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(['./', './index.html', './icon.svg', './assets/linen.svg', './assets/avatar.png'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE_NAME).then((c) => c.put(INDEX, copy)); return res; }).catch(() => caches.match(INDEX)));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE_NAME).then((c) => c.put(req, copy)); } return res; })));
});
