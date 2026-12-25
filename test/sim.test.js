import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CFG } from '../src/engine/config.js';
import { createSim, step } from '../src/engine/sim.js';
import { addEnemy, addBullet } from '../src/engine/entities.js';
import { makeRng } from '../src/engine/rng.js';
import { choose, reroll, rollChoice, UPGRADES } from '../src/engine/upgrades.js';
import * as M from '../src/engine/meta.js';
import { readFileSync } from 'node:fs';
import * as I from '../src/ui/i18n.js';
import { LEVELS, levelRules, levelUnlocked } from '../src/engine/levels.js';

const DT = CFG.DT;
const still = (s) => ({ ax: s.player.x, ay: s.player.y, dash: false });

// Joueur automatique : vise des points au hasard et dashe de temps en temps.
function runBot(seed, seconds, onStep) {
  const s = createSim(seed), r = makeRng(seed * 7919 + 1);
  let ax = CFG.W / 2, ay = CFG.H / 2;
  for (let i = 0; i < seconds / DT && !s.over; i++) {
    if (i % 30 === 0) { ax = r() * CFG.W; ay = r() * CFG.H; }
    if (s.choice) choose(s, Math.floor(r() * s.choice.length));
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
  s = gapAt(-1); assert.deepEqual([s.over, s.clutches], [false, 1], 'le dessin se touche, pas le cœur : clutch, pas mort');
  s = gapAt(CFG.player.hurtR - CFG.player.r - 0.5); assert.equal(s.over, true);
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
    assert.ok(P.hurtR >= 3 && P.hurtR <= P.r, `${id} : cœur plus petit que le dessin`);
    assert.ok(P.grace >= 0.1 && P.grace <= 0.3, `${id} : grâce en sortie de dash`);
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
    assert.ok((C.rush + P.speed) * CFG.DT < C.r + P.hurtR, `${id} : chargeur`);
    assert.ok((Sh.bullet + P.speed) * CFG.DT < B.r + P.hurtR, `${id} : balle`);
    assert.ok((P.dashDist / P.dashTime) * CFG.DT < P.killR + Math.min(Ch.r, C.r, Sh.r), `${id} : le dash ne saute par-dessus personne`);
  }
  setVariant('A');
  assert.deepEqual([CFG.graze.r, CFG.player.dashCd, CFG.spawn.every], [34, 0.7, 1.8], 'la variante A restaure la référence');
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

// ---------- Rogue-lite et progression ----------
test('une vague propose des cartes distinctes et gèle la simulation jusqu\'au choix', () => {
  const s = createSim(5); s.spawnT = 999; s.waveT = 0;
  step(s, still(s), DT);
  assert.equal(s.choice.length, 3);
  assert.equal(new Set(s.choice).size, 3);
  const t = s.t; step(s, still(s), DT); assert.equal(s.t, t, 'gelée');
  const id = s.choice[1]; assert.equal(choose(s, 1), true);
  assert.equal(s.taken[id], 1); assert.equal(s.choice, null);
  step(s, still(s), DT); assert.ok(s.t > t, 'repart');
  assert.equal(choose(s, 0), false, 'pas de carte sans proposition');
});

test('aucune carte ne dépasse son maximum, et la relance est comptée', () => {
  const s = createSim(9, { rerolls: 1, choices: 4 });
  for (let i = 0; i < 60; i++) { rollChoice(s); if (!s.choice) break; assert.ok(s.choice.length <= 4); choose(s, 0); }
  for (const u of UPGRADES) assert.equal(s.taken[u.id], u.max, u.id);
  assert.equal(s.choice, null, 'plus rien à proposer');
  const r = createSim(9, { rerolls: 1 }); rollChoice(r);
  assert.equal(reroll(r), true); assert.equal(reroll(r), false); assert.equal(r.rerolls, 0);
});

test('le bouclier encaisse un coup, puis on meurt au suivant', () => {
  const s = createSim(1, { shield: 1 }), p = s.player; s.spawnT = s.waveT = 999;
  addEnemy(s, 'chaser', p.x, p.y, 0);
  step(s, still(s), DT);
  assert.deepEqual([s.over, s.st.shield, s.enemies.length], [false, 0, 0]);
  addEnemy(s, 'chaser', p.x, p.y, 0);
  for (let i = 0; i < 0.9 / DT; i++) step(s, still(s), DT);
  assert.equal(s.over, false, 'invincible pendant 1 s');
  s.enemies.length = 0; addEnemy(s, 'chaser', p.x, p.y, 0);
  for (let i = 0; i < 0.3 / DT; i++) step(s, still(s), DT);
  assert.equal(s.over, true);
});

test('les cartes restent dans des bornes jouables, même toutes cumulées', () => {
  const s = createSim(1); for (const u of UPGRADES) for (let i = 0; i < u.max; i++) u.apply(s.st);
  assert.ok(s.st.dashCd > 0.4 && s.st.grazeR <= 60 && s.st.killR <= 50 && s.st.scoreMult <= 3);
  assert.ok((CFG.charger.rush * s.st.enemySpeed + CFG.player.speed) * DT < CFG.charger.r + CFG.player.hurtR, 'pas de traversée avec PACTE');
  assert.ok((s.st.dashDist / CFG.player.dashTime) * DT < s.st.killR + CFG.chaser.r);
});

test('le départ chaud commence au bon multiplicateur', () => {
  const s = createSim(1, { heat: 2 }); assert.deepEqual([s.mult, s.maxMult], [3, 3]);
});

test('bonus de connexion : une fois par jour, série sur 7 jours, remise à zéro après un jour manqué', () => {
  const m = M.newMeta(); const days = ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8'];
  let total = 0;
  for (let i = 0; i < 8; i++) { const got = M.claimDaily(m, days[i], days[i - 1] ?? 'd0'); assert.equal(got, M.DAILY[i % 7]); total += got; assert.equal(M.claimDaily(m, days[i], days[i - 1] ?? 'd0'), 0, 'pas deux fois le même jour'); }
  assert.equal(m.shards, total); assert.equal(m.daily.streak, 8);
  assert.equal(M.claimDaily(m, 'd10', 'd9'), M.DAILY[0], 'jour manqué : retour au jour 1');
});

test('atelier : on ne paie que si on a assez, et jamais au-delà du niveau max', () => {
  const m = M.newMeta();
  assert.equal(M.buyPerm(m, 'garde'), false);
  m.shards = M.permCost(m, 'garde'); assert.equal(M.buyPerm(m, 'garde'), true); assert.equal(m.shards, 0);
  assert.equal(M.permCost(m, 'garde'), null);
  m.shards = 9999; assert.equal(M.buyPerm(m, 'garde'), false, 'niveau max'); assert.equal(m.shards, 9999);
  assert.equal(M.buyPerm(m, 'inconnu'), false);
  assert.deepEqual(M.loadoutFrom(m), { heat: 0, shield: 1, rerolls: 0, choices: 3, perk: null, skin: 'cyan' });
});

test('pass : paliers progressifs, récompense prise à la main et une seule fois, voie premium jamais', () => {
  const m = M.newMeta();
  assert.deepEqual(M.passInfo(m), { tier: 0, into: 0, need: M.PASS.cost[0], max: false });
  m.pass.xp = M.PASS.cost[0] + 10;
  assert.deepEqual(M.passInfo(m), { tier: 1, into: 10, need: M.PASS.cost[1], max: false });
  assert.deepEqual(M.claimable(m), [1]); assert.equal(m.shards, 0, 'rien n\'est donné avant d\'être pris');
  assert.deepEqual(M.claimTier(m, 1), ['+50 éclats']); assert.equal(m.shards, 50);
  assert.equal(M.claimTier(m, 1), null, 'pas deux fois'); assert.equal(M.claimTier(m, 2), null, 'palier pas encore atteint');
  m.pass.xp = 10 ** 9; const r = M.applyRun(m, { score: 0, maxMult: 1, t: 10 });
  assert.equal(m.pass.xp, M.PASS_MAX_XP, 'XP plafonnée'); assert.equal(r.pass.max, true);
  for (const t of M.claimable(m)) M.claimTier(m, t);
  assert.deepEqual(m.skins.sort(), ['ambre', 'cyan', 'givre', 'rose']);
  assert.ok(!m.skins.includes('or') && !m.skins.includes('prisme'), 'aucune récompense premium');
});

test('un débutant atteint le premier palier du pass en 3 parties au plus', () => {
  const m = M.newMeta(), novice = { score: 300, maxMult: 2, t: 15, kills: 3, grazes: 8, clutches: 0, bestChain: 1 };
  let n = 0; while (M.passTier(m) < 1) { M.applyRun(m, novice, 'jour'); n++; }
  assert.ok(n <= 3, `${n} parties`);
});

test('missions du jour : 3 distinctes, mêmes pour une même date, progression et récompense une seule fois', () => {
  const a = M.newMeta(), b = M.newMeta();
  assert.equal(M.rollMissions(a, '2026-12-25'), true); M.rollMissions(b, '2026-12-25');
  assert.deepEqual(a.missions.list, b.missions.list); assert.equal(new Set(a.missions.list.map((x) => x.id)).size, 3);
  assert.equal(M.rollMissions(a, '2026-12-25'), false, 'pas de nouveau tirage le même jour');
  const m = M.newMeta(); m.missions = { day: 'j', list: [{ id: 'kills', progress: 0, done: false }, { id: 'mult', progress: 0, done: false }, { id: 'runs', progress: 0, done: false }] };
  const run = { score: 0, maxMult: 3, t: 5, kills: 12, grazes: 0, clutches: 0, bestChain: 0 };
  let r = M.applyRun(m, run, 'j'); assert.deepEqual(r.missionsDone, []); assert.deepEqual(m.missions.list.map((x) => x.progress), [12, 3, 1]);
  const base = M.runRewards(m, run);
  r = M.applyRun(m, { ...run, maxMult: 5 }, 'j');
  assert.deepEqual(r.missionsDone, ['Tue 20 ennemis', 'Atteins le x4']);
  assert.equal(r.shards, M.runRewards(m, { ...run, maxMult: 5 }).shards + 2 * M.MISSION_REWARD.shards);
  r = M.applyRun(m, { ...run, maxMult: 5 }, 'j'); assert.deepEqual(r.missionsDone, [], 'déjà récompensées');
  M.applyRun(m, run, 'lendemain'); assert.equal(m.missions.day, 'lendemain'); assert.ok(m.missions.list.every((x) => x.progress <= 12));
});

test('une sauvegarde trafiquée est ramenée à des valeurs valides', () => {
  const m = M.normalizeMeta({ shards: -50, perm: { garde: 99, triche: 5 }, premium: true, skin: 'prisme', skins: ['prisme', 'nimporte'], pass: { season: 1, xp: 'beaucoup', claimed: [0, 3, 99] }, missions: { day: 5, list: [{ id: 'kills', progress: 9999 }, { id: 'faux' }] } });
  assert.deepEqual(m.missions, { day: '', list: [{ id: 'kills', progress: 20, done: false }] });
  assert.equal(m.shards, 0); assert.equal(m.perm.garde, 1); assert.equal(m.perm.triche, undefined);
  assert.equal(m.premium, false); assert.equal(m.pass.xp, 0); assert.deepEqual(m.pass.claimed, [3]);
  assert.deepEqual(M.normalizeMeta(null), M.newMeta());
});

// ---------- Niveaux et skins ----------
test('niveaux : chacun change vraiment le mélange d\'ennemis, et reste jouable par le bot', () => {
  const mix = (id) => { const kinds = { chaser: 0, charger: 0, shooter: 0 }, seen = new Set(); const s = createSim(11, {}, id);
    for (let i = 0; i < 25 / DT; i++) { if (s.choice) choose(s, 0); s.player.grace = 1; step(s, still(s), DT); for (const e of s.enemies) if (!seen.has(e.id)) { seen.add(e.id); kinds[e.kind]++; } s.events.length = 0; }
    return { ...kinds, n: seen.size }; };
  const a = mix('arene'), e = mix('essaim'), m = mix('mitraille'), r = mix('ruee');
  assert.deepEqual([e.charger, e.shooter], [0, 0]); assert.ok(e.n > a.n * 1.3, `essaim plus dense (${e.n} contre ${a.n})`);
  assert.ok(m.shooter > a.shooter && m.shooter >= 5, `mitraille : ${m.shooter} tireurs`);
  assert.ok(r.charger > a.charger && r.charger >= 5, `ruée : ${r.charger} chargeurs`);
  assert.equal(levelRules('inconnu').id, 'arene', 'niveau inconnu : retour à l\'arène');
});

test('niveaux : déblocage par le record du niveau précédent', () => {
  const m = M.newMeta();
  assert.deepEqual(LEVELS.map((l) => levelUnlocked(m, l.id)), [true, false, false, false]);
  m.levelBest.arene = LEVELS[1].unlock.score; assert.equal(levelUnlocked(m, 'essaim'), true); assert.equal(levelUnlocked(m, 'mitraille'), false);
});

test('skins : achat, exploits, et jamais de rouge ni de jaune', () => {
  const m = M.newMeta();
  assert.equal(M.buySkin(m, 'fleche'), false, 'pas assez d\'éclats');
  m.shards = 400; assert.equal(M.buySkin(m, 'fleche'), true); assert.deepEqual([m.shards, m.skin], [0, 'fleche']);
  m.shards = 9999; assert.equal(M.buySkin(m, 'fleche'), false, 'déjà possédé'); assert.equal(M.buySkin(m, 'comete'), false, 'ne s\'achète pas'); assert.equal(M.buySkin(m, 'or'), false, 'premium');
  let r = M.applyRun(m, { score: 0, maxMult: 8, t: 20, kills: 0 }, 'j'); assert.deepEqual(r.newSkins, ['COMÈTE']);
  r = M.applyRun(m, { score: 0, maxMult: 8, t: 61, kills: 0 }, 'j'); assert.deepEqual(r.newSkins, ['ÉCLAIR'], 'un exploit ne se gagne qu\'une fois');
  const d = M.newMeta(); for (let i = 1; i <= 7; i++) M.claimDaily(d, `j${i}`, `j${i - 1}`); assert.ok(d.skins.includes('spectre'));
  for (const [id, k] of Object.entries(M.SKINS)) { const [R, G, B] = [1, 3, 5].map((i) => parseInt(k.color.slice(i, i + 2), 16));
    assert.ok(!(R > 220 && G < 110), `${id} trop proche du rouge des ennemis`); assert.ok(!(R > 240 && G > 190 && B < 110), `${id} trop proche du jaune des balles`); }
});

test('skins : chaque avantage a sa contrepartie, les skins premium n\'en ont aucun', () => {
  const base = createSim(1).st;
  for (const [id, k] of Object.entries(M.SKINS)) {
    if (k.how.premium || k.how.start) { assert.equal(k.perk, undefined, `${id} ne doit donner aucun avantage`); continue; }
    assert.ok(k.perk && k.perk.text, `${id} : effet décrit`);
    const st = createSim(1, { perk: k.perk }).st;
    if (k.perk.shieldFor) continue;
    for (const key of [...Object.keys(k.perk.add || {}), ...Object.keys(k.perk.mul || {})]) { assert.ok(key in base, `${id} : statistique inconnue ${key}`); assert.notEqual(st[key], base[key], `${id} : ${key} inchangé`); }
  }
  const s = (id) => createSim(1, M.loadoutFrom({ ...M.newMeta(), skin: id, skins: [id] }));
  assert.deepEqual([s('comete').mult, s('spectre').st.shield, s('cyan').mult], [2, 1, 1]);
  assert.ok(s('fleche').st.dashDist > base.dashDist && s('fleche').st.dashCd > base.dashCd);
  assert.ok(s('eclair').st.dashCd < base.dashCd && s('eclair').st.dashDist < base.dashDist);
  assert.ok(s('etoile').st.grazeR > base.grazeR && s('etoile').st.killR < base.killR);
  assert.ok(Math.abs(s('givre').st.scoreMult - 0.95) < 1e-9); assert.equal(s('spectre').st.scoreMult, 1);
  assert.equal(s('or').st.scoreMult, 1);
});

test('skins : ROSE rapporte 10 % d\'éclats en plus, et rien d\'autre', () => {
  const m = M.newMeta(), run = (id) => ({ score: 5000, maxMult: 4, t: 50, kills: 10, st: createSim(1, { perk: M.SKINS[id].perk }).st });
  assert.equal(M.runRewards(m, run('rose')).shards, Math.round(M.runRewards(m, run('cyan')).shards * 1.1));
  assert.equal(M.runRewards(m, run('rose')).xp, M.runRewards(m, run('cyan')).xp);
});

test('skins : avec toutes les cartes cumulées, chaque skin reste dans des bornes jouables', () => {
  for (const [id, k] of Object.entries(M.SKINS)) {
    const s = createSim(1, { perk: k.perk }); for (const u of UPGRADES) for (let i = 0; i < u.max; i++) u.apply(s.st);
    assert.ok(s.st.dashCd >= 0.4, `${id} : dash ${s.st.dashCd.toFixed(2)} s`); assert.ok(s.st.grazeR <= 62 && s.st.killR >= 15 && s.st.dashDist >= 150, id);
    assert.ok(s.st.scoreMult > 0.5 && s.st.scoreMult <= 3, id);
    assert.ok((s.st.dashDist / CFG.player.dashTime) * DT < s.st.killR + CFG.chaser.r, `${id} : le dash saute par-dessus un ennemi`);
  }
});

test('SPECTRE : le bouclier de départ s\'éteint à 20 s, sans emporter un bouclier gagné par une carte', () => {
  const run = (extra) => { const s = createSim(1, { perk: M.SKINS.spectre.perk }); s.st.shield += extra; s.spawnT = 1e9; s.waveT = 1e9;
    const seen = []; for (let i = 0; i < 21 / DT; i++) { if (s.choice) choose(s, 0); step(s, still(s), DT); for (const e of s.events) seen.push(e.type); s.events.length = 0; if (i === Math.floor(19 / DT)) seen.push(`à19:${s.st.shield}`); }
    return { left: s.st.shield, seen }; };
  const a = run(0); assert.equal(a.left, 0); assert.ok(a.seen.includes('à19:1') && a.seen.includes('shieldout'));
  assert.equal(run(1).left, 1, 'le bouclier de carte reste');
});

// ---------- Langues ----------
test('langues : chaque texte du jeu est traduit dans chaque langue, avec les mêmes variables', () => {
  const keys = new Set();
  for (const f of ['src/ui/screens.js', 'src/render/fx.js']) for (const m of readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').matchAll(/\btr\('((?:[^'\\]|\\.)*)'/g)) keys.add(m[1].replace(/\\'/g, "'"));
  for (const u of UPGRADES) { keys.add(u.name); u.desc.forEach((d) => keys.add(d)); }
  for (const p of M.PERMS) { keys.add(p.name); keys.add(p.desc); }
  for (const k of Object.values(M.SKINS)) { keys.add(k.name); if (k.perk) keys.add(k.perk.text); if (k.how.feat) { keys.add(k.how.feat); keys.add(k.how.label); } }
  for (const m of M.MISSIONS) keys.add(m.label);
  for (const l of LEVELS) { keys.add(l.name); keys.add(l.desc); }
  assert.ok(keys.size > 120, `${keys.size} textes trouvés`);
  const vars = (t) => (t.match(/\{\w+\}/g) || []).sort().join();
  for (const k of keys) { const row = I.T[k]; assert.ok(row, `pas de traduction pour « ${k} »`);
    assert.equal(row.length, I.LANGS.length - 1, k); for (const t of row) { assert.ok(t, k); assert.equal(vars(t), vars(k), `variables différentes : ${k}`); } }
  I.setLang('en'); assert.equal(I.tr('record {n}', { n: 5 }), 'best 5'); I.setLang('es'); assert.equal(I.tr('JOUER'), 'JUGAR');
  assert.equal(I.setLang('ja'), 'en', 'langue inconnue : anglais'); I.setLang('fr'); assert.equal(I.tr('JOUER'), 'JOUER');
});

// ---------- Relecture (classement mondial) ----------
import * as D from '../src/engine/dmath.js';
import { createRec, recStep, recPick, recData, replay, REROLL } from '../src/engine/replay.js';

test('dmath : proche des fonctions natives sur toute la plage utile', () => {
  for (let i = -2000; i <= 2000; i++) { const x = i * 0.0137;
    assert.ok(Math.abs(D.sin(x) - Math.sin(x)) < 1e-12 && Math.abs(D.cos(x) - Math.cos(x)) < 1e-12, `sin/cos ${x}`);
    assert.ok(Math.abs(D.exp(-Math.abs(x)) - Math.exp(-Math.abs(x))) < 1e-12, `exp ${x}`);
    const y = Math.sin(i * 7.1) * 500, z = Math.cos(i * 3.3) * 500; assert.ok(Math.abs(D.atan2(y, z) - Math.atan2(y, z)) < 1e-12, `atan2 ${y} ${z}`); }
  assert.equal(D.atan2(0, 0), 0); assert.ok(Math.abs(D.atan2(0, -1) - Math.PI) < 1e-12); assert.ok(Math.abs(D.atan2(-1, 0) + Math.PI / 2) < 1e-12);
});

// Joue une partie de bot en l'enregistrant, comme le fait le jeu.
function recorded(seed, loadout, levelId) {
  const s = createSim(seed, loadout, levelId), rec = createRec(); let k = 0;
  for (let i = 0; i < 240 / DT && !s.over; i++) {
    while (s.choice) { if (s.rerolls > 0 && k++ % 2 === 0) { reroll(s); recPick(rec, REROLL); } else { const a = k++ % s.choice.length; choose(s, a); recPick(rec, a); } }
    const p = s.player, e = s.enemies.find((x) => x.spawnT <= 0);
    const inp = e ? { ax: p.x + (p.x - e.x) * 0.7 + Math.sin(i / 37) * 90.3, ay: p.y + (p.y - e.y) * 0.7 + Math.cos(i / 53) * 70.7, dash: i % 97 === 0 } : { ax: 480.26, ay: 270.74, dash: false };
    step(s, recStep(rec, inp), DT); s.events.length = 0;
  }
  return { s, data: JSON.parse(JSON.stringify(recData(rec))) };
}

test('relecture : rejouer l\'enregistrement redonne exactement le même score, pour chaque niveau et avec équipement', () => {
  for (const [seed, loadout, lv] of [[1, {}, 'arene'], [2, { rerolls: 2, shield: 1, heat: 1, choices: 4 }, 'essaim'], [3, { perk: M.SKINS.spectre.perk }, 'mitraille'], [4, { perk: M.SKINS.eclair.perk, rerolls: 1 }, 'ruee']]) {
    const { s, data } = recorded(seed, loadout, lv); assert.ok(s.over, 'la partie de test doit se terminer');
    const r = replay(seed, loadout, lv, data); assert.ok(r, `relecture refusée (graine ${seed})`);
    assert.deepEqual([r.score, r.t, r.kills, r.maxMult, r.grazes], [s.score, s.t, s.kills, s.maxMult, s.grazes]);
  }
});

test('relecture : un enregistrement trafiqué est refusé ou ne donne pas un meilleur score par magie', () => {
  const { s, data } = recorded(5, {}, 'arene');
  assert.equal(replay(5, {}, 'arene', { ...data, n: data.n - 50 }), null, 'partie coupée avant la mort');
  assert.equal(replay(5, {}, 'arene', { ...data, n: data.n + 50 }), null, 'pas après la mort');
  assert.equal(replay(5, {}, 'arene', { ...data, picks: [] }) && data.picks.length > 0, false, 'choix de carte manquants');
  assert.equal(replay(5, {}, 'arene', { ...data, picks: [...data.picks, 0] }), null, 'choix en trop');
  assert.equal(replay(5, {}, 'arene', { ...data, moves: [...data.moves, 1.5, 0, 0] }), null, 'valeurs non entières');
  assert.equal(replay(5, {}, 'arene', { ...data, n: 1e9 }), null); assert.equal(replay(5, {}, 'arene', null), null);
  const other = replay(6, {}, 'arene', data); assert.ok(!other || other.score !== s.score || other.t !== s.t, 'une autre graine ne redonne pas la même partie');
});
