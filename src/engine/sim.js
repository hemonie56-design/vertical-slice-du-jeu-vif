// Simulation pure : aucun DOM, aucun rendu, aucun son. step() avance d'un pas fixe
// et pousse dans s.events ce qui s'est passé ; la couche d'affichage réagit aux événements.
import { hypot, exp, atan2, cos, sin } from './dmath.js';
import { CFG } from './config.js';
import { addBullet } from './entities.js';
import { updateSpawner } from './spawn.js';
import { levelRules, diff } from './levels.js';
import { updateBoss, hitBoss } from './boss.js';
import { updateTuto } from './tuto.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// loadout : ce que la progression permanente apporte au départ { heat, shield, rerolls, choices, perk, skin }.
// perk est l'avantage du skin choisi : des ajouts et des multiplications sur les statistiques de la partie.
export function createSim(seed = 1, loadout = {}, levelId = 'arene', diffId = 'nor', tuto = false) {
  const df = diff(diffId);
  const perk = loadout.perk || {};
  const heat = Math.min(CFG.heat.max, (loadout.heat || 0) + (perk.heat || 0));
  const st = { grazeR: CFG.graze.r, dashCd: CFG.player.dashCd, dashDist: CFG.player.dashDist, killR: CFG.player.killR, heatDelay: CFG.heat.delay, heatDecay: CFG.heat.decay,
    grazeHeat: 1, scoreMult: 1, shardMult: 1, enemySpeed: 1, chaserSpeed: 1, shield: loadout.shield || 0, shock: 0, choices: loadout.choices || 3,
    hurtR: CFG.player.hurtR, clutch: CFG.graze.clutch, clutchPts: 1, contre: 0, echo: 0, slice: 0, overheat: 0 };
  st.enemySpeed = df.enemySpeed;
  if (df.shield) st.shield = Math.min(3, st.shield + df.shield);
  if (perk.shieldFor) st.shield += 1; // bouclier de départ qui s'éteint tout seul après perk.shieldFor secondes
  for (const [k, v] of Object.entries(perk.add || {})) if (k in st) st[k] += v;
  for (const [k, v] of Object.entries(perk.mul || {})) if (k in st) st[k] *= v;
  return {
    t: 0, seed, over: false, nextId: 1, df, tuto: tuto ? { step: 0, t: 0, n: 0, done: false } : null,
    player: { x: CFG.W / 2, y: CFG.H / 2, vx: 0, vy: 0, dx: 1, dy: 0, dashT: 0, dashCd: 0, grace: 0, sx: 0, sy: 0, echoed: false, sliced: 0 },
    // Statistiques de la run : copiées de la config, puis modifiées par les cartes (engine/upgrades.js).
    st, skin: loadout.skin || 'cyan', tempShield: perk.shieldFor || 0,
    lv: levelRules(levelId),
    taken: {}, choice: null, rerolls: loadout.rerolls || 0,
    enemies: [], bullets: [], events: [], echoes: [], shockCd: 0,
    spawnN: 0, waveN: 0, choiceN: 0, boss: null, bosses: 0, bossN: 0, nextBoss: df.bossAt, startMult: 1 + Math.floor(heat),
    score: 0, heat, heatIdle: 0, mult: 1 + Math.floor(heat), maxMult: 1 + Math.floor(heat),
    kills: 0, grazes: 0, clutches: 0, chain: 0, chainT: 0, bestChain: 0,
    spawnT: CFG.spawn.first, waveT: CFG.spawn.waveEvery,
  };
}

// input : { ax, ay } cible de visée en pixels logiques, { dash } demande de dash.
// La simulation est gelée tant qu'un choix de carte est en attente (s.choice).
export function step(s, input, dt) {
  if (s.over || s.choice) return;
  s.t += dt;
  if (s.tempShield && s.t >= s.tempShield) { s.tempShield = 0; if (s.st.shield > 0) { s.st.shield--; s.events.push({ type: 'shieldout', x: s.player.x, y: s.player.y }); } }
  const dashing = movePlayer(s, input, dt);
  if (s.tuto) updateTuto(s, dt); else updateSpawner(s, dt);
  for (const e of s.enemies) updateEnemy(s, e, dt);
  for (const b of s.bullets) { b.x += b.vx * dt; b.y += b.vy * dt; b.grazeCd -= dt; }
  s.bullets = s.bullets.filter((b) => b.x > -20 && b.x < CFG.W + 20 && b.y > -20 && b.y < CFG.H + 20);
  collide(s, dashing);
  updateEchoes(s, dt);
  updateHeat(s, dt);
}

function movePlayer(s, input, dt) {
  const p = s.player, P = CFG.player;
  let ax = input.ax - p.x, ay = input.ay - p.y;
  const ad = hypot(ax, ay);
  if (ad > 1) { ax /= ad; ay /= ad; if (p.dashT <= 0) { p.dx = ax; p.dy = ay; } }
  if (input.dash && p.dashCd <= 0 && p.dashT <= 0) {
    p.dashT = P.dashTime; p.dashCd = s.st.dashCd; p.sx = p.x; p.sy = p.y; p.echoed = false; p.sliced = 0;
    s.events.push({ type: 'dash', x: p.x, y: p.y, dx: p.dx, dy: p.dy });
  }
  const dashing = p.dashT > 0;
  if (dashing) {
    const v = s.st.dashDist / P.dashTime;
    p.vx = p.dx * v; p.vy = p.dy * v;
    p.dashT -= dt;
    if (p.dashT <= 0) { p.grace = Math.max(p.grace, P.grace); p.vx = p.dx * P.speed * 0.4; p.vy = p.dy * P.speed * 0.4; }
  } else {
    const tv = Math.min(P.speed, ad * P.arrive), k = 1 - exp(-P.accel * dt);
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
  if (e.still) return; // cible immobile du tutoriel
  if (e.kind === 'boss') { updateBoss(s, e, dt); return; }
  const p = s.player, fast = Math.min(CFG.speedCap, s.st.enemySpeed);
  let tx = p.x - e.x, ty = p.y - e.y;
  const d = hypot(tx, ty) || 1;
  tx /= d; ty /= d;
  if (e.kind === 'chaser') {
    const C = CFG.chaser, sp = Math.min(C.speedMax, C.speed + s.t * C.speedRamp) * fast * s.st.chaserSpeed, k = 1 - exp(-C.turn * dt);
    e.vx += (tx * sp - e.vx) * k; e.vy += (ty * sp - e.vy) * k;
    e.dx = tx; e.dy = ty;
  } else if (e.kind === 'charger') {
    const C = CFG.charger;
    e.stT -= dt;
    if (e.state === 'aim') {
      e.vx = e.vy = 0;
      if (e.stT > s.df.lock) { e.dx = tx; e.dy = ty; }
      if (e.stT <= 0) { e.state = 'rush'; e.vx = e.dx * C.rush * fast; e.vy = e.dy * C.rush * fast; s.events.push({ type: 'rush', x: e.x, y: e.y }); }
    } else if (e.state === 'rush') {
      const nx = e.x + e.vx * dt, ny = e.y + e.vy * dt;
      if (nx < e.r || nx > CFG.W - e.r || ny < e.r || ny > CFG.H - e.r) { e.state = 'rest'; e.stT = C.rest; e.vx = e.vy = 0; s.events.push({ type: 'wall', x: e.x, y: e.y }); }
    } else if (e.stT <= 0) { e.state = 'aim'; e.stT = s.df.aim; }
  } else {
    const C = CFG.shooter, dir = d > C.keep + 30 ? 1 : d < C.keep - 30 ? -1 : 0;
    e.vx = tx * C.speed * dir; e.vy = ty * C.speed * dir;
    e.dx = tx; e.dy = ty;
    e.fireT -= dt;
    if (e.fireT <= 0) {
      e.fireT = C.every;
      const a = atan2(ty, tx), v = C.bullet * fast;
      for (const o of [-C.spread, 0, C.spread]) addBullet(s, e.x, e.y, cos(a + o) * v, sin(a + o) * v);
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
const points = (s, base) => Math.round(base * s.st.scoreMult * s.df.score * (s.st.overheat && s.mult > CFG.heat.max ? 1.5 : 1)); // SURCHAUFFE : x1,5 au multiplicateur maximal

function kill(s, e, chained) {
  e.dead = true;
  if (chained) { s.chain = s.chainT > 0 ? s.chain + 1 : 1; s.chainT = CFG.chainWindow; s.bestChain = Math.max(s.bestChain, s.chain); }
  const pts = points(s, CFG[e.kind].pts * s.mult * (chained ? Math.min(s.chain, CFG.chainMax) : 1));
  s.score += pts; s.kills++;
  addHeat(s, CFG.heat.perKill);
  s.events.push({ type: 'kill', x: e.x, y: e.y, kind: e.kind, pts, chain: chained ? s.chain : 1, mult: s.mult });
}

function collide(s, dashing) {
  const p = s.player, P = CFG.player, G = CFG.graze;
  if (dashing) {
    let killed = false;
    for (const e of s.enemies) {
      if (e.spawnT > 0 || hypot(e.x - p.x, e.y - p.y) > s.st.killR + e.r) continue;
      if (e.kind === 'boss') { // le traverser protège un instant, sinon on mourrait en ressortant dedans
        p.grace = Math.max(p.grace, CFG.boss.passGrace);
        if (hitBoss(s, e, points(s, CFG.boss.pts * s.mult))) killed = true;
        continue;
      }
      kill(s, e, true); killed = true;
    }
    if (s.st.slice) for (const b of s.bullets) if (!b.dead && hypot(b.x - p.x, b.y - p.y) <= s.st.killR + b.r) { // carte TRANCHE
      b.dead = true; s.events.push({ type: 'slice', x: b.x, y: b.y });
      if (p.sliced < 4) { p.sliced++; addHeat(s, 0.25); }
    }
    s.bullets = s.bullets.filter((b) => !b.dead);
    if (killed && s.st.echo && !p.echoed) { p.echoed = true; s.echoes.push({ x: p.sx, y: p.sy, t: CFG.echo.delay }); }
    if (killed) { p.dashCd = 0; s.enemies = s.enemies.filter((e) => !e.dead); }
    return;
  }
  if (p.grace > 0) return;
  let shock = false;
  const check = (e) => {
    if (e.spawnT > 0 || e.dead) return false;
    const gap = hypot(e.x - p.x, e.y - p.y) - e.r - P.r;
    const quake = e.kind === 'boss' && e.state === 'quake' && gap <= CFG.boss.quakeR - e.r;
    if (quake || gap <= s.st.hurtR - P.r) { // contact réel : le cœur du joueur, pas son dessin
      if (s.tuto) { p.grace = 0.8; s.events.push({ type: 'bump', x: p.x, y: p.y }); return true; } // on ne meurt pas dans le tutoriel
      if (s.st.shield > 0) { // le bouclier encaisse : il détruit ce qui a touché et offre 1 s d'invincibilité
        s.st.shield--; s.tempShield = 0; p.grace = 1; if (e.kind !== 'boss') e.dead = true; // le bouclier temporaire part en premier
        s.events.push({ type: 'shield', x: p.x, y: p.y, left: s.st.shield });
        return true;
      }
      s.over = true; s.events.push({ type: 'death', x: p.x, y: p.y, by: e.kind }); return true;
    }
    if (gap < s.st.grazeR && e.grazeCd <= 0) {
      const clutch = gap < s.st.clutch;
      e.grazeCd = G.cd;
      const pts = points(s, (clutch ? G.clutchPts * s.st.clutchPts : G.pts) * s.mult);
      s.score += pts; s.grazes++; if (clutch) s.clutches++;
      addHeat(s, (s.tuto || clutch ? G.clutchHeat : G.heat) * s.st.grazeHeat);
      s.events.push({ type: clutch ? 'clutch' : 'graze', x: p.x, y: p.y, ex: e.x, ey: e.y, pts });
      if (clutch && s.st.contre) p.dashCd = 0; // carte CONTRE
      if (clutch && s.st.shock > 0 && s.shockCd <= 0) { shock = true; s.shockCd = CFG.shockCd; }
    }
    return false;
  };
  let stop = false;
  for (const e of s.enemies) if (check(e)) { stop = true; break; }
  if (!stop) for (const b of s.bullets) if (check(b)) break;
  if (shock && !s.over) { // carte ONDE : le clutch tue autour du joueur (sans compter dans la chaîne)
    s.events.push({ type: 'shock', x: p.x, y: p.y, r: s.st.shock });
    for (const e of s.enemies) if (!e.dead && e.kind !== 'boss' && e.spawnT <= 0 && hypot(e.x - p.x, e.y - p.y) <= s.st.shock + e.r) kill(s, e, false);
  }
  s.enemies = s.enemies.filter((e) => !e.dead);
  s.bullets = s.bullets.filter((b) => !b.dead);
}

// Carte ÉCHO : là où un dash tueur a commencé, une explosion part une demi-seconde plus tard.
function updateEchoes(s, dt) {
  if (!s.echoes.length || s.over) return;
  for (const o of s.echoes) {
    o.t -= dt;
    if (o.t > 0) continue;
    s.events.push({ type: 'echo', x: o.x, y: o.y, r: s.st.echo });
    for (const e of s.enemies) if (!e.dead && e.kind !== 'boss' && e.spawnT <= 0 && hypot(e.x - o.x, e.y - o.y) <= s.st.echo + e.r) kill(s, e, true);
  }
  s.echoes = s.echoes.filter((o) => o.t > 0);
  s.enemies = s.enemies.filter((e) => !e.dead);
}

function updateHeat(s, dt) {
  s.shockCd -= dt;
  const hot = s.st.overheat ? 2 : 1; // SURCHAUFFE : la chauffe tient deux fois moins et tombe deux fois plus vite
  s.chainT -= dt;
  s.heatIdle += dt;
  if (s.heatIdle > s.st.heatDelay / hot) s.heat = Math.max(0, s.heat - s.st.heatDecay * hot * dt);
  const m = 1 + Math.floor(s.heat);
  if (m !== s.mult) { s.events.push({ type: m > s.mult ? 'multUp' : 'multDown', mult: m }); s.mult = m; }
  s.maxMult = Math.max(s.maxMult, m);
}
