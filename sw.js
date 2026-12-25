const CACHE_NAME = 'webs-v39';
const ASSETS = [
  './',
  './index.html',
  './styles.css?v=39',
  './i18n.js?v=39',
  './app.js?v=39',
  './manifest.json?v=39',
  './favicon.ico?v=39',
  './favicon-32.png?v=39',
  './apple-touch-icon.png?v=39',
  './assets/webs-icon-curved-192.png?v=39',
  './assets/webs-icon-curved-512.png?v=39',
  './assets/webs-logo-curved-256.png?v=39',
  './assets/webs-mark-obsidian.png?v=39',
  './assets/webs-mark-obsidian.webp?v=39',
  './assets/webs-mark-ivory.png?v=39',
  './assets/webs-mark-ivory.webp?v=39',
  './assets/webs-mark-ivory-512.png?v=39',
  './assets/webs-mark-ivory-512.webp?v=39',
  './assets/icon-maskable-512.png?v=39',
  './assets/icon-180.png?v=39',
  './assets/icon-192.png?v=39',
  './assets/icon-512.png?v=39',
  './assets/black-diamond-logo.svg',
  './assets/black-diamond-logo-dark.svg',
  './assets/gb-logo.png',
  './data/live-metrics.json?v=39'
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

function isHtmlRequest(request, url) {
  return request.mode === 'navigate' ||
    url.pathname.endsWith('/') ||
    url.pathname.endsWith('/index.html') ||
    url.pathname.endsWith('.html');
}

function isStaticAsset(url) {
  return /\.(css|js|mjs|png|webp|jpg|jpeg|svg|ico|json|woff2?|webmanifest)$/i.test(url.pathname) ||
    /[?&]v=39(?:&|$)/.test(url.search);
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  if (isHtmlRequest(event.request, url)) {
    // Stale-while-revalidate for HTML / navigations, with cache fallback.
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(event.request).then((cached) => {
          const networked = fetch(event.request)
            .then((res) => {
              if (res && res.status === 200) cache.put(event.request, res.clone()).catch(() => {});
              return res;
            })
            .catch(() => cached || cache.match('./index.html'));
          return cached || networked;
        })
      )
    );
    return;
  }

  if (isStaticAsset(url)) {
    // Cache-first for versioned CSS/JS/images/icons so repeat opens feel instant.
    event.respondWith(
      caches.match(event.request).then((cached) => {
        const networked = fetch(event.request)
          .then((res) => {
            if (res && res.status === 200 && (res.type === 'basic' || res.type === 'default')) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
            }
            return res;
          })
          .catch(() => cached);
        if (cached) {
          event.waitUntil(networked.catch(() => {}));
          return cached;
        }
        return networked;
      })
    );
    return;
  }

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
