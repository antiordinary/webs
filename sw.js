const CACHE_NAME = 'webs-v37';
const ASSETS = [
  './',
  './index.html',
  './styles.css?v=37',
  './i18n.js?v=37',
  './app.js?v=37',
  './manifest.json?v=37',
  './favicon.ico?v=37',
  './favicon-32.png?v=37',
  './apple-touch-icon.png?v=37',
  './assets/webs-icon-curved-192.png?v=37',
  './assets/webs-icon-curved-512.png?v=37',
  './assets/webs-logo-curved-256.png?v=37',
  './assets/webs-mark-obsidian.png?v=37',
  './assets/webs-mark-ivory.png?v=37',
  './assets/webs-mark-ivory-512.png?v=37',
  './assets/icon-maskable-512.png?v=37',
  './assets/icon-180.png?v=37',
  './assets/icon-192.png?v=37',
  './assets/icon-512.png?v=37',
  './assets/black-diamond-logo.svg',
  './assets/black-diamond-logo-dark.svg',
  './assets/awtar-emblem.png',
  './assets/gb-logo.png',
  './data/live-metrics.json?v=37'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const isSameOrigin = url.origin === self.location.origin;
  const isCoreAsset =
    event.request.mode === 'navigate' ||
    /\.(html|css|js|json)$/i.test(url.pathname) ||
    url.pathname.endsWith('/');

  if (isSameOrigin && isCoreAsset) {
    // Strictly Network-First for HTML/CSS/JS/manifest & navigations
    event.respondWith(
      fetch(event.request, { cache: 'no-store' })
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(event.request).then((m) => m || caches.match('./index.html')))
    );
    return;
  }

  // Network-First with cache fallback for images & other static assets
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
