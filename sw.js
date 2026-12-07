importScripts('coach-push.js?v=4');
/* Basket Tagg Pro — service worker : l'app s'ouvre sans réseau (page + bibliothèques gardées sur l'appareil) */
var SHELL = 'btp-shell-v2';
var LIBS  = 'btp-libs-v1';
var LIB_URLS = [
  'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/hls.js/1.5.15/hls.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/lamejs/1.2.1/lame.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'
];
/* seuls ces hébergeurs de bibliothèques/polices sont gardés : jamais les flux vidéo ni les données */
var LIB_HOSTS = ['cdnjs.cloudflare.com', 'cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(Promise.all([
    caches.open(SHELL).then(function (c) {
      return Promise.all(['./', './index.html', './manifest.json'].map(function (u) { return c.add(u).catch(function () {}); }));
    }),
    caches.open(LIBS).then(function (c) {
      return Promise.all(LIB_URLS.map(function (u) {
        return fetch(new Request(u, { mode: 'no-cors' })).then(function (r) { return c.put(u, r); }).catch(function () {});
      }));
    })
  ]));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(Promise.all([
    self.clients.claim(),
    caches.keys().then(function (names) {
      return Promise.all(names.filter(function (n) { return n !== SHELL && n !== LIBS && n !== 'btp-coach-badge'; }).map(function (n) { return caches.delete(n); }));
    })
  ]));
});

function timeout(ms) { return new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, ms); }); }

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  var url = new URL(req.url);

  /* bibliothèques et polices : d'abord l'appareil, sinon le réseau (puis on les garde) */
  if (url.origin !== self.location.origin) {
    if (LIB_HOSTS.indexOf(url.hostname) < 0) return;
    e.respondWith(caches.open(LIBS).then(function (c) {
      return c.match(req).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (res) {
          if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone());
          return res;
        });
      });
    }));
    return;
  }

  /* l'app elle-même (page, manifest, icônes) : réseau d'abord (4 s max), sinon l'appareil */
  var isPage = req.mode === 'navigate' || /\/$|\/index\.html$/.test(url.pathname);
  e.respondWith(
    Promise.race([fetch(req), timeout(isPage ? 4000 : 8000)]).then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(SHELL).then(function (c) { c.put(req, copy); }); }
      return res;
    }).catch(function () {
      return caches.open(SHELL).then(function (c) {
        return c.match(req, { ignoreSearch: true }).then(function (hit) {
          if (hit) return hit;
          if (isPage) return c.match('./index.html').then(function (h) { return h || c.match('./'); });
          return Response.error();
        });
      });
    })
  );
});
