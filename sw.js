/* Each release installs a complete app shell before it can take control. */
const PREFIX = 'pdf-mono-compressor:' + self.registration.scope + ':';
const CACHE = PREFIX + 'REV_3.1';
const files = [
  'index.html',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png'
];
const appURLs = new Set(files.map(file => new URL(file,self.registration.scope).href));
const entry = new URL('index.html',self.registration.scope).href;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache =>
    cache.addAll([...appURLs].map(url => new Request(url,{cache:'reload',redirect:'error'})))
  ));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const {request} = event;
  if (request.method !== 'GET') return;
  const rootNavigation = request.mode === 'navigate' && request.url === self.registration.scope;
  const url = rootNavigation ? entry : request.url;
  if (!appURLs.has(url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(url)) || fetch(request);
  })());
});
