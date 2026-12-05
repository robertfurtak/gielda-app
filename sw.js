const CACHE = 'gielda-v13';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// najpierw sieć (świeża wersja), a bez internetu – ostatnia zapisana kopia
const netFirst = req => fetch(req, {cache: 'no-store'}).then(r => {
  if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
  return r;
}).catch(() => caches.match(req, {ignoreSearch: true}));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  // dane i sama strona aplikacji: zawsze najnowsze, gdy jest internet
  if (url.pathname.includes('/data/') || e.request.mode === 'navigate' || url.pathname.endsWith('/index.html')) {
    e.respondWith(netFirst(e.request));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
