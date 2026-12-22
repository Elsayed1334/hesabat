const C = 'sanad-v123';
const F = ['./', 'index.html', 'app.js', 'qr.js', 'auth.js', 'sub.js', 'faq.js', 'faq.json', 'payroll.js', 'calc.js', 'docs.js', 'rent.js', 'import.js', 'roles.js', 'pricing.html', 'manifest.json',
  'assets/logo-sanad.png', 'assets/logo-wordmark.png', 'assets/logo-icon.png', 'assets/favicon-32.png', 'assets/icon-512-maskable.png',
  'assets/icon-192.png', 'assets/icon-512.png', 'assets/apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(r => {
      const cp = r.clone();
      caches.open(C).then(c => c.put(e.request, cp)).catch(() => {});
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
