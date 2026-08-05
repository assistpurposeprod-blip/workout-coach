/* Workout Coach — service worker
   · Airtable  : network-first (les poids doivent etre frais)
   · statiques : cache-first, revalides en arriere-plan                */
const CACHE = 'workout-coach-v2';
const CORE  = ['./', './index.html', './manifest.json',
               './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(CORE))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;                       // POST Airtable : jamais intercepte

  const url = new URL(req.url);

  // API Airtable : reseau d'abord, jamais servi depuis le cache
  if (url.hostname.endsWith('airtable.com')) {
    e.respondWith(fetch(req));
    return;
  }

  if (url.origin !== self.location.origin) return;        // tiers : laisse passer

  // Statiques : cache d'abord, mise a jour silencieuse derriere
  e.respondWith(
    caches.match(req).then(hit => {
      const net = fetch(req).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
