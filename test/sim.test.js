import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CFG } from '../src/engine/config.js';
import { createSim, step } from '../src/engine/sim.js';
import { addEnemy, addBullet } from '../src/engine/entities.js';
import { makeRng } from '../src/engine/rng.js';

const DT = CFG.DT;
const still = (s) => ({ ax: s.player.x, ay: s.player.y, dash: false });

// Joueur automatique : vise des points au hasard et dashe de temps en temps.
function runBot(seed, seconds, onStep) {
  const s = createSim(seed), r = makeRng(seed * 7919 + 1);
  let ax = CFG.W / 2, ay = CFG.H / 2;
  for (let i = 0; i < seconds / DT && !s.over; i++) {
    if (i % 30 === 0) { ax = r() * CFG.W; ay = r() * CFG.H; }
    step(s, { ax, ay, dash: r() < 0.03 }, DT);
    onStep?.(s);
    s.events.length = 0;
  }
  return s;
}

test('déterminisme : même graine et mêmes entrées donnent la même run', () => {
  const a = runBot(42, 30), b = runBot(42, 30);
  assert.deepEqual([a.t, a.score, a.kills, a.grazes, a.enemies.length], [b.t, b.score, b.kills, b.grazes, b.enemies.length]);
});

test('invariants de simulation sur 40 graines', () => {
  let deaths = 0, totalScore = 0;
  for (let seed = 1; seed <= 40; seed++) {
    let last = 0;
    const s = runBot(seed, 90, (s) => {
      const p = s.player;
      assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y), 'position finie');
      assert.ok(p.x >= 0 && p.x <= CFG.W && p.y >= 0 && p.y <= CFG.H, 'joueur dans l\'arène');
      assert.ok(s.heat >= 0 && s.heat <= CFG.heat.max, 'chauffe bornée');
      assert.ok(s.mult >= 1 && s.mult <= 8, 'multiplicateur borné');
      assert.ok(s.score >= last, 'le score ne baisse jamais'); last = s.score;
      assert.ok(s.enemies.length <= CFG.spawn.cap, 'plafond d\'ennemis');
      assert.ok(s.bullets.length < 300, 'pas de fuite de balles');
      for (const e of s.enemies) assert.ok(Number.isFinite(e.x + e.y) && e.x >= 0 && e.x <= CFG.W && e.y >= 0 && e.y <= CFG.H, 'ennemi dans l\'arène');
    });
    if (s.over) deaths++;
    totalScore += s.score;
  }
  assert.ok(deaths >= 30, `un joueur aléatoire doit mourir (${deaths}/40)`);
  assert.ok(totalScore > 0);
});

test('rien ne bouge après la mort', () => {
  const s = createSim(1);
  addEnemy(s, 'chaser', s.player.x, s.player.y, 0);
  step(s, still(s), DT);
  assert.equal(s.over, true);
  assert.equal(s.events.filter((e) => e.type === 'death').length, 1);
  const t = s.t; step(s, still(s), DT);
  assert.equal(s.t, t);
});

test('un ennemi en cours d\'apparition est inoffensif', () => {
  const s = createSim(1);
  addEnemy(s, 'chaser', s.player.x, s.player.y, 0.5);
  step(s, still(s), DT);
  assert.equal(s.over, false);
});

test('frôlement puis clutch selon la distance, une seule fois par temps de recharge', () => {
  const gapAt = (gap) => {
    const s = createSim(1);
    addBullet(s, s.player.x + CFG.player.r + CFG.bullet.r + gap, s.player.y, 0, 0);
    step(s, still(s), DT); step(s, still(s), DT);
    return s;
  };
  let s = gapAt(20); assert.deepEqual([s.grazes, s.clutches, s.over], [1, 0, false]); assert.equal(s.heat, CFG.graze.heat);
  s = gapAt(3); assert.deepEqual([s.grazes, s.clutches, s.over], [1, 1, false]); assert.equal(s.mult, 2);
  s = gapAt(60); assert.equal(s.grazes, 0);
  s = gapAt(-1); assert.equal(s.over, true);
});

test('le dash tue, rend le dash, et enchaîne', () => {
  const s = createSim(1), p = s.player;
  addEnemy(s, 'chaser', p.x + 60, p.y, 0);
  addEnemy(s, 'chaser', p.x + 150, p.y, 0);
  for (let i = 0; i < 0.2 / DT; i++) step(s, { ax: p.x + 400, ay: p.y, dash: i === 0 }, DT);
  assert.equal(s.kills, 2);
  assert.equal(s.bestChain, 2);
  assert.equal(s.score, 10 + 20);
  assert.equal(s.over, false);
  assert.equal(p.dashCd, 0, 'dash rendu après un kill');
});

test('un dash dans le vide coûte le temps de recharge complet', () => {
  const s = createSim(1), p = s.player;
  for (let i = 0; i < 0.2 / DT; i++) step(s, { ax: p.x + 400, ay: p.y, dash: true }, DT);
  assert.equal(s.events.filter((e) => e.type === 'dash').length, 1);
  assert.ok(p.dashCd > 0.5);
});

test('la chauffe redescend sans prise de risque', () => {
  const s = createSim(1);
  s.heat = 3; s.spawnT = s.waveT = 999;
  for (let i = 0; i < 1 / DT; i++) step(s, still(s), DT);
  assert.equal(s.heat, 3, 'stable pendant le délai');
  for (let i = 0; i < 6 / DT; i++) step(s, still(s), DT);
  assert.equal(s.heat, 0);
  assert.equal(s.mult, 1);
});

test('télégraphie : un chargeur ne rue jamais avant son temps de visée', () => {
  const s = createSim(1); s.spawnT = s.waveT = 999;
  const e = addEnemy(s, 'charger', 100, 100, 0);
  let t = 0; while (e.state === 'aim') { step(s, { ax: 800, ay: 400, dash: false }, DT); t += DT; }
  assert.ok(t >= CFG.charger.aim - DT * 2);
});

// ---------- Passe 2 : non-régression ----------
import { setVariant, VARIANTS } from '../src/platform/variants.js';

test('un kill maintient la chauffe mais ne la monte jamais', () => {
  const s = createSim(1), p = s.player; s.spawnT = s.waveT = 999;
  s.heat = 2.2; s.heatIdle = 1.5;
  addEnemy(s, 'chaser', p.x + 60, p.y, 0);
  for (let i = 0; i < 0.15 / DT; i++) step(s, { ax: p.x + 400, ay: p.y, dash: i === 0 }, DT);
  assert.equal(s.kills, 1);
  assert.equal(s.heat, 2.2, 'chauffe inchangée par le kill');
  assert.ok(s.heatIdle < 0.2, 'le kill remet le délai de refroidissement à zéro');
  assert.equal(s.grazes, 0);
});

test('sans frôlement, 20 kills laissent le multiplicateur à x1', () => {
  const s = createSim(1), p = s.player; s.spawnT = s.waveT = 999;
  for (let k = 0; k < 20; k++) {
    const dir = k % 2 ? -1 : 1;
    addEnemy(s, 'chaser', p.x + 30 * dir, p.y, 0);
    step(s, { ax: p.x + 400 * dir, ay: p.y, dash: true }, DT);
    for (let i = 0; i < 0.2 / DT; i++) step(s, { ax: p.x + 400 * dir, ay: p.y, dash: false }, DT);
  }
  assert.equal(s.kills, 20);
  assert.deepEqual([s.mult, s.maxMult, s.heat], [1, 1, 0]);
});

test('la chaîne de kills est plafonnée à x5 dans le score', () => {
  const s = createSim(1), p = s.player; s.spawnT = s.waveT = 999;
  for (let i = 0; i < 8; i++) addEnemy(s, 'chaser', p.x + 30, p.y, 0); // 8 kills dans le même pas
  step(s, { ax: p.x + 400, ay: p.y, dash: true }, DT);
  const pts = s.events.filter((e) => e.type === 'kill').map((e) => e.pts);
  assert.deepEqual(pts, [10, 20, 30, 40, 50, 50, 50, 50]);
  assert.equal(s.bestChain, 8, 'la stat de chaîne, elle, n\'est pas plafonnée');
});

test('bornes de config : lisibilité, équité, pas de traversée', () => {
  for (const id of Object.keys(VARIANTS)) {
    setVariant(id);
    const { player: P, graze: G, heat: Ht, spawn: S, charger: C, shooter: Sh, chaser: Ch, bullet: B } = CFG;
    assert.ok(G.clutch > 0 && G.clutch < G.r && G.r <= 60, `${id} : clutch < frôlement <= 60 px`);
    assert.ok(G.cd >= 0.3, `${id} : pas de frôlement en rafale sur la même cible`);
    assert.ok(P.dashCd >= 0.4 && P.dashCd <= 1.5 && P.dashTime > 0 && P.dashTime < P.dashCd, `${id} : dash`);
    assert.ok(P.killR >= P.r, `${id} : le dash tue au moins ce qu'il touche`);
    assert.equal(Ht.perKill, 0, `${id} : seul le frôlement monte la chauffe`);
    assert.equal(1 + Ht.max, 8, `${id} : multiplicateur max x8`);
    assert.equal(CFG.chainMax, 5);
    assert.ok(Math.min(S.telegraph, S.waveTelegraph, C.aim, Sh.warn) >= 0.5, `${id} : toute menace est annoncée 0,5 s`);
    assert.ok(C.lock > 0.2 && C.lock < C.aim, `${id} : fenêtre de visée verrouillée lisible`);
    assert.ok(S.minEvery >= 0.25 && S.every >= S.minEvery && S.every <= 2, `${id} : cadence d'apparition`);
    assert.ok(S.waveMinDist >= 100 && S.minDist >= 150, `${id} : distance d'apparition`);
    assert.ok(P.speed > Ch.speedMax, `${id} : le joueur distance un chasseur`);
    // Hors dash, deux objets ne peuvent pas se traverser en un pas de simulation.
    assert.ok((C.rush + P.speed) * CFG.DT < C.r + P.r, `${id} : chargeur`);
    assert.ok((Sh.bullet + P.speed) * CFG.DT < B.r + P.r, `${id} : balle`);
    assert.ok((P.dashDist / P.dashTime) * CFG.DT < P.killR + Math.min(Ch.r, C.r, Sh.r), `${id} : le dash ne saute par-dessus personne`);
  }
  setVariant('A');
  assert.deepEqual([CFG.graze.r, CFG.player.dashCd, CFG.spawn.every], [34, 0.85, 1.3], 'la variante A restaure la référence');
});

test('déterminisme strict : même graine, même suite d\'événements', () => {
  const trace = (seed) => { let h = 0; runBot(seed, 40, (s) => { for (const e of s.events) for (const c of `${e.type}${Math.round((e.x ?? 0) * 1000)}`) h = (h * 31 + c.charCodeAt(0)) | 0; }); return h; };
  assert.equal(trace(7), trace(7));
  assert.notEqual(trace(7), trace(8));
});

test('une vague n\'apparaît jamais collée au joueur, même dans un coin', () => {
  for (const [x, y] of [[9, 9], [CFG.W - 9, CFG.H - 9], [9, CFG.H / 2], [CFG.W / 2, 9], [CFG.W / 2, CFG.H / 2]]) {
    const s = createSim(3); s.spawnT = 999; s.waveT = 0; s.player.x = x; s.player.y = y;
    step(s, { ax: x, ay: y, dash: false }, DT);
    for (const e of s.enemies) assert.ok(Math.hypot(e.x - x, e.y - y) >= CFG.spawn.waveMinDist - 5, `apparition à ${Math.hypot(e.x - x, e.y - y).toFixed(0)} px`);
  }
});

test('pas de frôlement pendant le dash ni pendant la grâce', () => {
  const s = createSim(1), p = s.player; s.spawnT = s.waveT = 999;
  addBullet(s, p.x + 100, p.y + 20, 0, 0);
  for (let i = 0; i < (CFG.player.dashTime + CFG.player.grace) / DT - 1; i++) step(s, { ax: p.x + 400, ay: p.y, dash: i === 0 }, DT);
  assert.equal(s.grazes, 0);
});
