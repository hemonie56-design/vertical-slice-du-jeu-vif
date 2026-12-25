// Simulation pure : aucun DOM, aucun rendu, aucun son. step() avance d'un pas fixe
// et pousse dans s.events ce qui s'est passé ; la couche d'affichage réagit aux événements.
import { CFG } from './config.js';
import { makeRng } from './rng.js';
import { addBullet } from './entities.js';
import { updateSpawner } from './spawn.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export function createSim(seed = 1) {
  return {
    t: 0, seed, rng: makeRng(seed), over: false, nextId: 1,
    player: { x: CFG.W / 2, y: CFG.H / 2, vx: 0, vy: 0, dx: 1, dy: 0, dashT: 0, dashCd: 0, grace: 0 },
    enemies: [], bullets: [], events: [],
    score: 0, heat: 0, heatIdle: 0, mult: 1, maxMult: 1,
    kills: 0, grazes: 0, clutches: 0, chain: 0, chainT: 0, bestChain: 0,
    spawnT: CFG.spawn.first, waveT: CFG.spawn.waveEvery,
  };
}

// input : { ax, ay } cible de visée en pixels logiques, { dash } demande de dash.
export function step(s, input, dt) {
  if (s.over) return;
  s.t += dt;
  const dashing = movePlayer(s, input, dt);
  updateSpawner(s, dt);
  for (const e of s.enemies) updateEnemy(s, e, dt);
  for (const b of s.bullets) { b.x += b.vx * dt; b.y += b.vy * dt; b.grazeCd -= dt; }
  s.bullets = s.bullets.filter((b) => b.x > -20 && b.x < CFG.W + 20 && b.y > -20 && b.y < CFG.H + 20);
  collide(s, dashing);
  updateHeat(s, dt);
}

function movePlayer(s, input, dt) {
  const p = s.player, P = CFG.player;
  let ax = input.ax - p.x, ay = input.ay - p.y;
  const ad = Math.hypot(ax, ay);
  if (ad > 1) { ax /= ad; ay /= ad; if (p.dashT <= 0) { p.dx = ax; p.dy = ay; } }
  if (input.dash && p.dashCd <= 0 && p.dashT <= 0) {
    p.dashT = P.dashTime; p.dashCd = P.dashCd;
    s.events.push({ type: 'dash', x: p.x, y: p.y, dx: p.dx, dy: p.dy });
  }
  const dashing = p.dashT > 0;
  if (dashing) {
    const v = P.dashDist / P.dashTime;
    p.vx = p.dx * v; p.vy = p.dy * v;
    p.dashT -= dt;
    if (p.dashT <= 0) { p.grace = P.grace; p.vx = p.dx * P.speed * 0.4; p.vy = p.dy * P.speed * 0.4; }
  } else {
    const tv = Math.min(P.speed, ad * P.arrive), k = 1 - Math.exp(-P.accel * dt);
    p.vx += (ax * tv - p.vx) * k; p.vy += (ay * tv - p.vy) * k;
    p.dashCd = Math.max(0, p.dashCd - dt);
    p.grace = Math.max(0, p.grace - dt);
  }
  p.x = clamp(p.x + p.vx * dt, P.r, CFG.W - P.r);
  p.y = clamp(p.y + p.vy * dt, P.r, CFG.H - P.r);
  return dashing;
}

function updateEnemy(s, e, dt) {
  e.grazeCd -= dt;
  if (e.spawnT > 0) { e.spawnT -= dt; return; }
  const p = s.player;
  let tx = p.x - e.x, ty = p.y - e.y;
  const d = Math.hypot(tx, ty) || 1;
  tx /= d; ty /= d;
  if (e.kind === 'chaser') {
    const C = CFG.chaser, sp = Math.min(C.speedMax, C.speed + s.t * C.speedRamp), k = 1 - Math.exp(-C.turn * dt);
    e.vx += (tx * sp - e.vx) * k; e.vy += (ty * sp - e.vy) * k;
    e.dx = tx; e.dy = ty;
  } else if (e.kind === 'charger') {
    const C = CFG.charger;
    e.stT -= dt;
    if (e.state === 'aim') {
      e.vx = e.vy = 0;
      if (e.stT > C.lock) { e.dx = tx; e.dy = ty; }
      if (e.stT <= 0) { e.state = 'rush'; e.vx = e.dx * C.rush; e.vy = e.dy * C.rush; s.events.push({ type: 'rush', x: e.x, y: e.y }); }
    } else if (e.state === 'rush') {
      const nx = e.x + e.vx * dt, ny = e.y + e.vy * dt;
      if (nx < e.r || nx > CFG.W - e.r || ny < e.r || ny > CFG.H - e.r) { e.state = 'rest'; e.stT = C.rest; e.vx = e.vy = 0; s.events.push({ type: 'wall', x: e.x, y: e.y }); }
    } else if (e.stT <= 0) { e.state = 'aim'; e.stT = C.aim; }
  } else {
    const C = CFG.shooter, dir = d > C.keep + 30 ? 1 : d < C.keep - 30 ? -1 : 0;
    e.vx = tx * C.speed * dir; e.vy = ty * C.speed * dir;
    e.dx = tx; e.dy = ty;
    e.fireT -= dt;
    if (e.fireT <= 0) {
      e.fireT = C.every;
      const a = Math.atan2(ty, tx);
      for (const o of [-C.spread, 0, C.spread]) addBullet(s, e.x, e.y, Math.cos(a + o) * C.bullet, Math.sin(a + o) * C.bullet);
      s.events.push({ type: 'shoot', x: e.x, y: e.y });
    }
  }
  e.x = clamp(e.x + e.vx * dt, e.r, CFG.W - e.r);
  e.y = clamp(e.y + e.vy * dt, e.r, CFG.H - e.r);
}

function addHeat(s, v) {
  s.heat = Math.min(CFG.heat.max, s.heat + v);
  s.heatIdle = 0;
}

function collide(s, dashing) {
  const p = s.player, P = CFG.player, G = CFG.graze;
  if (dashing) {
    let killed = false;
    for (const e of s.enemies) {
      if (e.spawnT > 0 || Math.hypot(e.x - p.x, e.y - p.y) > P.killR + e.r) continue;
      e.dead = killed = true;
      s.chain = s.chainT > 0 ? s.chain + 1 : 1;
      s.chainT = CFG.chainWindow;
      s.bestChain = Math.max(s.bestChain, s.chain);
      const pts = CFG[e.kind].pts * s.mult * Math.min(s.chain, CFG.chainMax);
      s.score += pts; s.kills++;
      addHeat(s, CFG.heat.perKill);
      s.events.push({ type: 'kill', x: e.x, y: e.y, kind: e.kind, pts, chain: s.chain, mult: s.mult });
    }
    if (killed) { p.dashCd = 0; s.enemies = s.enemies.filter((e) => !e.dead); }
    return;
  }
  if (p.grace > 0) return;
  const check = (e) => {
    if (e.spawnT > 0) return false;
    const gap = Math.hypot(e.x - p.x, e.y - p.y) - e.r - P.r;
    if (gap <= 0) { s.over = true; s.events.push({ type: 'death', x: p.x, y: p.y, by: e.kind }); return true; }
    if (gap < G.r && e.grazeCd <= 0) {
      const clutch = gap < G.clutch;
      e.grazeCd = G.cd;
      const pts = (clutch ? G.clutchPts : G.pts) * s.mult;
      s.score += pts; s.grazes++; if (clutch) s.clutches++;
      addHeat(s, clutch ? G.clutchHeat : G.heat);
      s.events.push({ type: clutch ? 'clutch' : 'graze', x: p.x, y: p.y, ex: e.x, ey: e.y, pts });
    }
    return false;
  };
  for (const e of s.enemies) if (check(e)) return;
  for (const b of s.bullets) if (check(b)) return;
}

function updateHeat(s, dt) {
  s.chainT -= dt;
  s.heatIdle += dt;
  if (s.heatIdle > CFG.heat.delay) s.heat = Math.max(0, s.heat - CFG.heat.decay * dt);
  const m = 1 + Math.floor(s.heat);
  if (m !== s.mult) { s.events.push({ type: m > s.mult ? 'multUp' : 'multDown', mult: m }); s.mult = m; }
  s.maxMult = Math.max(s.maxMult, m);
}
