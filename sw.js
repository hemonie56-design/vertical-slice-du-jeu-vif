// Service worker : rend le jeu jouable hors ligne une fois ouvert une première fois.
// Le cache d'abord. À chaque ouverture, le navigateur compare ce fichier à celui en ligne : si le nom du cache a
// changé, la nouvelle version s'installe en arrière-plan, puis l'accueil se recharge tout seul (platform/install.js).
// Le nom du cache est l'empreinte du jeu : « npm run stamp » la recalcule, et scripts/check.mjs refuse une empreinte périmée.
const CACHE = 'vif-0632d1f8';
const FILES = [
  './', 'index.html', 'manifest.webmanifest',
  'assets/keyart.jpg',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png',
  'src/audio/sfx.js',
  'src/engine/boss.js',
  'src/engine/config.js',
  'src/engine/dmath.js',
  'src/engine/entities.js',
  'src/engine/replay.js',
  'src/engine/levels.js',
  'src/engine/meta.js',
  'src/engine/rng.js',
  'src/engine/sim.js',
  'src/engine/spawn.js',
  'src/engine/tuto.js',
  'src/engine/upgrades.js',
  'src/main.js',
  'src/platform/input.js',
  'src/platform/install.js',
  'src/platform/leaderboard.js',
  'src/platform/options.js',
  'src/platform/storage.js',
  'src/platform/variants.js',
  'src/render/fx.js',
  'src/render/palette.js',
  'src/render/renderer.js',
  'src/render/sprites.js',
  'src/ui/i18n.js',
  'src/ui/screens.js',
];

// Tout le jeu est mis en cache d'un bloc, directement depuis le réseau : jamais de mélange entre deux versions.
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true }).then((hit) => hit || (e.request.mode === 'navigate' ? c.match('index.html') : null) || fetch(e.request))));
});
