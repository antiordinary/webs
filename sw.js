const CACHE_NAME = 'webs-v52';
const API_ORIGIN = 'https://api.bywebs.co';
const ASSETS = [
  './',
  './index.html',
  './work.html',
  './styles.css?v=52',
  './i18n.js?v=52',
  './app.js?v=52',
  './work.js?v=52',
  './manifest.json?v=45',
  './favicon.ico?v=45',
  './favicon-32.png?v=45',
  './apple-touch-icon.png?v=45',
  './assets/webs-icon-curved-192.png?v=45',
  './assets/webs-icon-curved-512.png?v=45',
  './assets/webs-logo-curved-256.png?v=45',
  './assets/webs-logo-curved-256-light.png?v=45',
  './assets/webs-mark-obsidian.png?v=45',
  './assets/webs-mark-obsidian.webp?v=45',
  './assets/webs-mark-ivory.png?v=45',
  './assets/webs-mark-ivory.webp?v=45',
  './assets/webs-mark-ivory-512.png?v=45',
  './assets/webs-mark-ivory-512.webp?v=45',
  './assets/icon-maskable-512.png?v=45',
  './assets/icon-180.png?v=45',
  './assets/icon-192.png?v=45',
  './assets/icon-512.png?v=45',
  './assets/black-diamond-logo.svg',
  './assets/black-diamond-logo-dark.svg',
  './assets/showcase-awtar-desktop.webp?v=51',
  './assets/showcase-awtar-mobile.webp?v=51',
  './assets/showcase-black-diamond-desktop.webp?v=51',
  './assets/showcase-black-diamond-mobile.webp?v=51',
  './assets/showcase-golden-balloon-desktop.webp?v=51',
  './assets/showcase-golden-balloon-mobile.webp?v=51'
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
    /[?&]v=45(?:&|$)/.test(url.search);
}

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  // Never cache the live API. Pass those requests straight through to the network.
  if (url.origin === API_ORIGIN || url.hostname === 'api.bywebs.co') return;
  if (event.request.method !== 'GET') return;
  if (url.origin !== self.location.origin) return;

  if (isHtmlRequest(event.request, url)) {
    // Network-first for HTML / navigations so launch fixes appear on the first open.
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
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
