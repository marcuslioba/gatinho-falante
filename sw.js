const CACHE = 'gatinho-v6';
const FILES = ['./', './index.html', './app.js', './privacidade.html', './manifest.webmanifest', './icon.svg', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // links de anúncio (?utm_...) usam a mesma entrada de cache da página
  const key = req.mode === 'navigate' ? new Request(new URL(req.url).pathname) : req;
  // rede primeiro (3 s), cache se estiver offline ou lento
  const net = new Promise((ok, no) => {
    const t = setTimeout(() => no(new Error('timeout')), 3000);
    fetch(req).then(r => { clearTimeout(t); ok(r); }, err => { clearTimeout(t); no(err); });
  });
  e.respondWith(net.then(res => {
    if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)); }
    return res;
  }).catch(() => caches.match(key, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});
