const CACHE_NAME = 'nan-2027-v2';
const APP_SHELL = [
  '/2027/',
  '/2027/index.html',
  '/2027/manifest.webmanifest',
  '/2027/letter-modal.css',
  '/2027/letter-modal.js',
  '/2027/assets/index-BfIRmNCE.js',
  '/2027/assets/index-C3q-0uHm.css',
  '/2027/fonts/Melon%20Tea.otf',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('nan-2027-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Only cache same-origin /2027/ assets; never cache Supabase API calls or unlocked notes.
  if (url.origin !== self.location.origin || !url.pathname.startsWith('/2027')) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('/2027/index.html', copy));
          }
          return res;
        })
        .catch(() => caches.match('/2027/index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
