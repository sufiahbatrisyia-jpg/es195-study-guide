/* ES195 Study Guide: offline support.
   - Everything except the lecture slide pictures is saved on install (the "app shell", about 9 MB).
   - Slide pictures (slides/<lecture>/pNN.jpg, 501 files, about 29 MB) are saved the first time you see them,
     or all at once with "Download all slides for offline" on the Home page.
   - Saved files are shown straight away and quietly refreshed in the background when online,
     so updates arrive without you doing anything. Bump VERSION to force a full refresh. */
const VERSION = 'v1';
const SHELL = 'es195-shell-' + VERSION;
const SLIDES = 'es195-slides-v1'; // separate so a shell update does not re-download 29 MB of slides
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'offline.js',
  'app.css',
  'app.js',
  'data/ch1.js',
  'data/ch2.js',
  'data/ch3.js',
  'data/ch4.js',
  'data/extras.js',
  'data/mock.js',
  'data/papers.js',
  'data/slidenotes.js',
  'dg.js',
  'icons/apple-touch-icon.png',
  'icons/favicon-32.png',
  'icons/icon-192.png',
  'icons/icon-512-maskable.png',
  'icons/icon-512.png',
  'img/Exam2018_p01.jpg',
  'img/Exam2018_p02.jpg',
  'img/Exam2018_p03.jpg',
  'img/Exam2018_p04.jpg',
  'img/Exam2018_p05.jpg',
  'img/Exam2018_p06.jpg',
  'img/Exam2018_p07.jpg',
  'img/Exam2019_p01.jpg',
  'img/Exam2019_p02.jpg',
  'img/Exam2019_p03.jpg',
  'img/Exam2019_p04.jpg',
  'img/Exam2019_p05.jpg',
  'img/Exam2019_p06.jpg',
  'img/Exam2019_p07.jpg',
  'img/Exam2019_p08.jpg',
  'img/Exam2019_p09.jpg',
  'img/Exam2020_p01.jpg',
  'img/Exam2020_p02.jpg',
  'img/Exam2020_p03.jpg',
  'img/Exam2020_p04.jpg',
  'img/Exam2020_p05.jpg',
  'img/Exam2020_p06.jpg',
  'img/Exam2020_p07.jpg',
  'img/Exam2020_p08.jpg',
  'img/Exam2020_p09.jpg',
  'img/Exam2020_p10.jpg',
  'img/Mock2027_p01.jpg',
  'img/Mock2027_p02.jpg',
  'img/Mock2027_p03.jpg',
  'img/Mock2027_p04.jpg',
  'img/Mock2027_p05.jpg',
  'img/Mock2027_p06.jpg',
  'img/Mock2027_p07.jpg',
  'img/Mock2027_p08.jpg',
  'img/Mock2027_p09.jpg',
  'img/Mock2027_p10.jpg',
  'img/Mock2027_p11.jpg',
  'img/Mock2027_p12.jpg',
  'img/Mock2027_p13.jpg',
  'img/Mock2027_p14.jpg',
  'img/Mock2027_p15.jpg',
  'img/Mock2027_p16.jpg',
  'vendor/fonts/pjs-LDIoaomQNQcsA88c7O9yZ4KMCoOg4Ko20yw.woff2',
  'vendor/fonts/pjs-LDIoaomQNQcsA88c7O9yZ4KMCoOg4Ko40yyygA.woff2',
  'vendor/fonts/pjs-LDIoaomQNQcsA88c7O9yZ4KMCoOg4Ko50yyygA.woff2',
  'vendor/fonts/pjs-LDIoaomQNQcsA88c7O9yZ4KMCoOg4Ko70yyygA.woff2',
  'vendor/fonts/plus-jakarta-sans.css',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('es195-') && k !== SHELL && k !== SLIDES).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  const rel = url.pathname.slice(new URL(self.registration.scope).pathname.length);

  // lecture slide pictures: cache-first in their own cache
  if (/^slides\/[A-Za-z0-9]+\/p\d+\.jpg$/.test(rel)) {
    e.respondWith(caches.open(SLIDES).then(async c => {
      const hit = await c.match(req, { ignoreSearch: true });
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) c.put(req, res.clone());
      return res;
    }));
    return;
  }

  // the app page itself (any #route): network first, saved index.html when offline
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(SHELL).then(c => c.put('index.html', copy))); }
      return res;
    }).catch(() => caches.match('index.html', { cacheName: SHELL })));
    return;
  }

  // everything else: saved copy first, refresh in the background
  e.respondWith(caches.open(SHELL).then(async c => {
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
});
