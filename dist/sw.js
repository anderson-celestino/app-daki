const cacheName = 'daki-app-v5';
const photos = ['sofa', 'consul', 'bike', 'notebook', 'cama', 'frigobar', 'brastemp',
  'electrolux', 'esmaltec', 'mesa', 'ventilador'].map(id => `./images/${id}.webp`);
const files = ['./', './index.html', './app.js', './catalog.js', './style.css',
  './manifest.webmanifest', './icon-192.png', './icon-512.png', ...photos];
const assets = new Set(files.map(file => new URL(file, self.registration.scope).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith('daki-app-') && key !== cacheName)
      .map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  url.hash = '';
  if (request.method !== 'GET' || !assets.has(url.href)) return;
  event.respondWith(fetch(request).catch(() => caches.match(url.href)));
});
