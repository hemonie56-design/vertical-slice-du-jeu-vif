import { CFG } from './config.js';

export function addEnemy(s, kind, x, y, telegraph = CFG.spawn.telegraph) {
  const e = { id: s.nextId++, kind, x, y, vx: 0, vy: 0, dx: 1, dy: 0, r: CFG[kind].r,
    spawnT: telegraph, grazeCd: 0, state: 'aim', stT: CFG.charger.aim, fireT: CFG.shooter.every * 0.6 };
  s.enemies.push(e);
  return e;
}

export function addBullet(s, x, y, vx, vy) {
  const b = { id: s.nextId++, kind: 'bullet', x, y, vx, vy, r: CFG.bullet.r, grazeCd: 0 };
  s.bullets.push(b);
  return b;
}
