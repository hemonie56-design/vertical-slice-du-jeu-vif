// Tutoriel jouable : trois gestes, une vingtaine de secondes, aucune mort possible.
// Chaque étape passe toute seule au bout d'un moment : on ne reste jamais bloqué.
import { hypot } from './dmath.js';
import { CFG } from './config.js';
import { addEnemy, addBullet } from './entities.js';

export const TUTO = { target: { x: 700, y: 270, r: 34 }, limit: [10, 12, 12] };

export function updateTuto(s, dt) {
  const u = s.tuto, p = s.player;
  if (u.done) return;
  u.t += dt;
  let ok = false;
  if (u.step === 0) ok = hypot(p.x - TUTO.target.x, p.y - TUTO.target.y) < TUTO.target.r;
  else if (u.step === 1) { // des balles lentes passent juste à côté du joueur
    if (u.t >= u.n * 1.5) { const left = p.x > CFG.W / 2; addBullet(s, left ? p.x - 260 : p.x + 260, p.y + (p.y > CFG.H / 2 ? -30 : 30), left ? 160 : -160, 0); u.n++; }
    ok = s.grazes > 0;
  } else { // trois cibles immobiles, alignées
    if (!s.enemies.length) { const x = p.x > CFG.W / 2 ? 330 : 560, y = p.y; for (let i = 0; i < 3; i++) addEnemy(s, 'chaser', x + i * 45, y).still = true; }
    ok = s.kills > 0;
  }
  if (!ok && u.t < TUTO.limit[u.step]) return;
  u.step++; u.t = 0; u.n = 0; s.bullets = [];
  if (u.step >= 3) u.done = true;
  s.events.push({ type: 'tutostep', x: p.x, y: p.y, done: u.done });
}
