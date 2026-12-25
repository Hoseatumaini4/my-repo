// Network first, so updates show at once; the saved copy is used when offline.
const CACHE = 'lab-v1';
const CDN = ['cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com',
  'cdn.jsdelivr.net', 'webr.r-wasm.org', 'repo.r-wasm.org'];
const BOOKS = ['sql', 'python', 'r', 'spark', 'hadoop', 'cloud', 'apps', 'ml', 'stats'].map(b => `books/${b}.json`);
const SHELL = ['/', 'runner.js', 'app.js', 'play.js', 'road.js', 'plan.js', 'app.css', 'manifest.webmanifest', 'icon-192.png', 'books/index.json', ...BOOKS,
  'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-asm.js'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(SHELL.map(u => c.add(u)))));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const mine = url.origin === location.origin && !url.pathname.startsWith('/api/');
  if (e.request.method !== 'GET' || !(mine || CDN.includes(url.hostname))) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok || res.type === 'opaque') {
      const copy = res.clone();
      e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy)));
    }
    return res;
  }).catch(async () => (await caches.match(e.request)) || Response.error()));
});
