import { hypot, cos, sin } from './dmath.js';
import { CFG } from './config.js';
import { addEnemy } from './entities.js';
import { rollChoice } from './upgrades.js';
import { spawnBoss } from './boss.js';
import { rngAt, SALT } from './rng.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

function pickKind(s, rng) {
  const r = rng();
  if (s.boss) return 'chaser'; // pendant un boss, seuls de rares chasseurs arrivent
  const c = s.t >= s.lv.chargerFrom ? s.lv.chargerW : 0;
  const sh = s.t >= s.lv.shooterFrom ? s.lv.shooterW : 0;
  return r < c ? 'charger' : r < c + sh ? 'shooter' : 'chaser';
}

function edgePoint(s, rng) {
  const { W, H } = CFG, m = 20, p = s.player;
  let x = 0, y = 0;
  for (let i = 0; i < 8; i++) {
    const side = Math.floor(rng() * 4), u = rng();
    x = side < 2 ? m + u * (W - 2 * m) : side === 2 ? m : W - m;
    y = side < 2 ? (side === 0 ? m : H - m) : m + u * (H - 2 * m);
    if (hypot(x - p.x, y - p.y) >= CFG.spawn.minDist) break;
  }
  return [x, y];
}

export function updateSpawner(s, dt) {
  const S = CFG.spawn;
  s.spawnT -= dt;
  if (s.spawnT <= 0) {
    s.spawnT += s.boss ? CFG.boss.spawnEvery : Math.max(s.df.minEvery, (S.every - s.t * S.ramp) * s.lv.spawnMul * s.df.spawnMul);
    const rng = rngAt(s.seed, SALT.spawn, s.spawnN++), kind = pickKind(s, rng);
    if (s.enemies.length < S.cap) { const [x, y] = edgePoint(s, rng), e = addEnemy(s, kind, x, y); e.stT = s.df.aim; }
  }
  if (s.boss) return; // les vagues attendent la fin du boss
  s.waveT -= dt;
  if (s.waveT <= 0) {
    s.waveT += S.waveEvery;
    if (s.t >= s.nextBoss - 0.05) { spawnBoss(s); return; }
    const n = Math.min(s.df.waveMax, S.waveBase + s.lv.waveExtra + s.df.waveAdd + Math.floor(s.t / 20), S.cap - s.enemies.length);
    const a0 = rngAt(s.seed, SALT.wave, s.waveN++)() * Math.PI * 2, p = s.player;
    let made = 0;
    for (let i = 0; i < n; i++) {
      const a = a0 + (i / n) * Math.PI * 2;
      const x = clamp(p.x + cos(a) * S.waveRadius, 20, CFG.W - 20), y = clamp(p.y + sin(a) * S.waveRadius, 20, CFG.H - 20);
      // Près d'un mur l'anneau s'écrase : on n'apparaît jamais collé au joueur.
      if (hypot(x - p.x, y - p.y) < S.waveMinDist) continue;
      addEnemy(s, 'chaser', x, y, s.df.waveTele); made++;
    }
    if (made > 0) s.events.push({ type: 'wave', n: made });
    rollChoice(s); // chaque vague apporte un choix de carte ; la simulation attend la réponse
  }
}
