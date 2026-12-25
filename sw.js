// Service worker : rend le jeu jouable hors ligne une fois ouvert une première fois.
// Réseau d'abord (on a toujours la dernière version en ligne), cache en secours (hors ligne).
// La liste FILES est vérifiée par scripts/check.mjs : tout fichier du jeu doit y figurer.
const CACHE = 'vif-cache-v2';
const FILES = [
  './', 'index.html', 'manifest.webmanifest',
  'assets/keyart.jpg',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png',
  'src/audio/sfx.js',
  'src/engine/config.js',
  'src/engine/dmath.js',
  'src/engine/entities.js',
  'src/engine/replay.js',
  'src/engine/levels.js',
  'src/engine/meta.js',
  'src/engine/rng.js',
  'src/engine/sim.js',
  'src/engine/spawn.js',
  'src/engine/upgrades.js',
  'src/main.js',
  'src/platform/input.js',
  'src/platform/install.js',
  'src/platform/leaderboard.js',
  'src/platform/storage.js',
  'src/platform/variants.js',
  'src/render/fx.js',
  'src/render/palette.js',
  'src/render/renderer.js',
  'src/render/sprites.js',
  'src/ui/i18n.js',
  'src/ui/screens.js',
];

self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())))
  );
});
