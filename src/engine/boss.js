// Boss : un grand ennemi qui se bat à coups de dash. Il répète ses attaques dans un ordre fixe, toutes annoncées.
import { hypot, cos, sin } from './dmath.js';
import { CFG } from './config.js';
import { addEnemy, addBullet } from './entities.js';
import { rngAt, SALT } from './rng.js';
import { rollChoice } from './upgrades.js';

const B = CFG.boss, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export function spawnBoss(s) {
  const y = s.player.y > CFG.H / 2 ? 90 : CFG.H - 90, e = addEnemy(s, 'boss', CFG.W / 2, y, B.telegraph);
  e.maxHp = e.hp = Math.min(B.hpMax, s.df.bossHp + s.bossN);
  e.inv = 0; e.life = B.life; e.state = 'move'; e.stT = B.pause; e.atk = 0; e.gap = 0; e.n = s.bossN;
  // La secousse, plus difficile, n'arrive qu'en EXTRÊME ou à partir du deuxième boss.
  e.attacks = s.df.id === 'ext' || s.bossN > 0 ? ['aim', 'ring', 'quakeAim'] : ['aim', 'ring'];
  s.bossN++; s.boss = e;
  s.events.push({ type: 'boss', x: e.x, y: e.y });
}

function end(s, e) { e.dead = true; s.boss = null; s.nextBoss = s.t + B.again; s.waveT = CFG.spawn.waveEvery; }

export function updateBoss(s, e, dt) {
  const p = s.player, fast = Math.min(CFG.speedCap, s.st.enemySpeed), tele = s.df.tele;
  let tx = p.x - e.x, ty = p.y - e.y; const d = hypot(tx, ty) || 1; tx /= d; ty /= d;
  e.inv = Math.max(0, e.inv - dt); e.life -= dt; e.stT -= dt;
  if (e.life <= 0) { end(s, e); s.events.push({ type: 'bossflee', x: e.x, y: e.y }); return; }
  const next = () => { e.state = 'move'; e.stT = B.pause; e.vx = e.vy = 0; };
  if (e.state === 'move') {
    e.dx = tx; e.dy = ty; e.vx = tx * B.speed * fast; e.vy = ty * B.speed * fast;
    if (e.stT <= 0) {
      e.state = e.attacks[e.atk % e.attacks.length]; e.atk++; e.vx = e.vy = 0;
      e.stT = tele * (e.state === 'aim' ? B.aim : e.state === 'ring' ? B.ringAim : B.quakeAim);
      if (e.state === 'ring') e.gap = Math.floor(rngAt(s.seed, SALT.boss, e.n * 100 + e.atk)() * B.ringN);
    }
  } else if (e.state === 'aim') {
    if (e.stT > B.lock * tele) { e.dx = tx; e.dy = ty; }
    if (e.stT <= 0) { e.state = 'rush'; e.vx = e.dx * B.rush * fast; e.vy = e.dy * B.rush * fast; s.events.push({ type: 'rush', x: e.x, y: e.y }); }
  } else if (e.state === 'rush') {
    const nx = e.x + e.vx * dt, ny = e.y + e.vy * dt;
    if (nx < e.r || nx > CFG.W - e.r || ny < e.r || ny > CFG.H - e.r) { e.state = 'stun'; e.stT = B.stun; e.vx = e.vy = 0; s.events.push({ type: 'wall', x: e.x, y: e.y }); }
  } else if (e.state === 'ring') {
    if (e.stT <= 0) { // couronne de balles avec deux places vides côte à côte
      for (let i = 0; i < B.ringN; i++) {
        if (i === e.gap || i === (e.gap + 1) % B.ringN) continue;
        const a = (i / B.ringN) * 6.283185307179586; addBullet(s, e.x + cos(a) * e.r, e.y + sin(a) * e.r, cos(a) * B.ringV * fast, sin(a) * B.ringV * fast);
      }
      s.events.push({ type: 'shoot', x: e.x, y: e.y }); next();
    }
  } else if (e.state === 'quakeAim') {
    if (e.stT <= 0) { e.state = 'quake'; e.stT = B.quakeT; s.events.push({ type: 'quake', x: e.x, y: e.y, r: B.quakeR }); }
  } else if (e.stT <= 0) next(); // fin de l'étourdissement ou de la secousse
  e.x = clamp(e.x + e.vx * dt, e.r, CFG.W - e.r); e.y = clamp(e.y + e.vy * dt, e.r, CFG.H - e.r);
}

// Un dash qui touche. Renvoie true si le coup a porté (le dash est alors rendu).
export function hitBoss(s, e, pts) {
  if (e.inv > 0 || e.dead) return false;
  e.hp--; e.inv = B.inv;
  if (e.hp > 0) { s.events.push({ type: 'bosshit', x: e.x, y: e.y, hp: e.hp }); return true; }
  end(s, e); s.bosses++; s.kills++; s.score += pts; s.bullets = [];
  s.events.push({ type: 'bossdown', x: e.x, y: e.y, pts });
  rollChoice(s); // sa récompense : une carte
  return true;
}
