// Progression entre les runs : éclats, atelier, bonus de connexion, pass de saison.
// Fonctions pures sur un objet « meta » : pas d'horloge ici (les dates sont passées en argument),
// pour que la même logique tourne côté serveur (Roblox) sans changement.
export const DAILY = [40, 50, 60, 70, 80, 100, 160]; // éclats pour les jours 1 à 7 de la série

export const PERMS = [
  { id: 'prime', name: 'PRIME', desc: '+10 % d\'éclats ◆ par partie', costs: [150, 350, 700] },
  { id: 'relance', name: 'RELANCE', desc: 'Change tes cartes 1 fois de plus par partie', costs: [250, 800] },
  { id: 'depart', name: 'DÉPART CHAUD', desc: 'Commence avec +1 au multiplicateur', costs: [400, 1200] },
  { id: 'garde', name: 'GARDE', desc: 'Commence la partie avec un bouclier', costs: [1500] },
  { id: 'carte', name: '4e CARTE', desc: '4 cartes au choix au lieu de 3', costs: [2000] },
];

// Skins : une forme, une couleur (jamais rouge ni jaune, réservés aux dangers) et un style de jeu.
// how : comment on l'obtient. pass = palier du pass ; cost = achat en éclats ; feat = exploit en jeu ; premium = pas en vente.
// perk : avantage léger avec sa contrepartie. add s'ajoute et mul multiplie une statistique de la partie (voir s.st dans sim.js),
// heat = crans de multiplicateur au départ, shieldFor = durée en secondes d'un bouclier de départ. Les skins premium n'ont jamais de perk : on ne vend pas de puissance.
export const SKINS = {
  cyan: { name: 'VIF', color: '#2ee6d6', shape: 'losange', how: { start: true } },
  ambre: { name: 'AMBRE', color: '#ffb347', shape: 'losange', how: { pass: 3 }, perk: { text: 'le multiplicateur tient 0,5 s de plus', add: { heatDelay: 0.5 } } },
  rose: { name: 'ROSE', color: '#ff7ad9', shape: 'losange', how: { pass: 6 }, perk: { text: '+10 % d\'éclats gagnés', mul: { shardMult: 1.1 } } },
  givre: { name: 'GIVRE', color: '#f4f6ff', shape: 'losange', how: { pass: 10 }, perk: { text: 'chasseurs 8 % plus lents, mais score −5 %', mul: { chaserSpeed: 0.92 }, add: { scoreMult: -0.05 } } },
  fleche: { name: 'FLÈCHE', color: '#2ee6d6', shape: 'fleche', how: { cost: 400 }, perk: { text: 'dash plus long, mais recharge un peu plus lente', add: { dashDist: 35 }, mul: { dashCd: 1.12 } } },
  etoile: { name: 'ÉTOILE', color: '#8ab4ff', shape: 'etoile', how: { cost: 900 }, perk: { text: 'frôlement plus large, mais dash qui tue moins large', add: { grazeR: 8, killR: -5 } } },
  comete: { name: 'COMÈTE', color: '#f4f6ff', shape: 'orbe', how: { feat: 'atteins le x8 en NORMAL ou plus', label: 'x8' }, perk: { text: 'commence à x2, mais le multiplicateur redescend plus vite', heat: 1, mul: { heatDecay: 1.3 } } },
  eclair: { name: 'ÉCLAIR', color: '#9dff6a', shape: 'eclair', how: { feat: 'survis 60 s en NORMAL ou plus', label: '60 s' }, perk: { text: 'dash rechargé plus vite, mais plus court', mul: { dashCd: 0.9 }, add: { dashDist: -30 } } },
  spectre: { name: 'SPECTRE', color: '#c7b8ff', shape: 'anneau', how: { feat: 'récupère 7 bonus du jour', label: '7 BONUS' }, perk: { text: 'un bouclier pendant les 20 premières secondes', shieldFor: 20 } },
  violet: { name: 'VIOLET', color: '#a78bfa', shape: 'losange', how: { premium: true } },
  or: { name: 'OR', color: '#e8c36a', shape: 'losange', how: { premium: true } },
  prisme: { name: 'PRISME', color: '#7dffb0', shape: 'etoile', how: { premium: true } },
};
export const SHOP_SKINS = Object.keys(SKINS).filter((id) => !SKINS[id].how.premium);

// Pass de saison : 10 paliers, de plus en plus longs (le premier tombe en 2 ou 3 parties).
// La voie gratuite se gagne en jouant, et chaque palier atteint se récupère à la main sur l'écran du pass.
// La voie premium n'est pas en vente dans cette version : elle est affichée verrouillée, et rien ici ne permet de l'activer.
export const PASS = {
  season: 1, cost: [80, 120, 160, 200, 260, 320, 400, 480, 560, 650],
  tiers: [
    { free: { shards: 50 }, premium: { shards: 150 } },
    { free: { shards: 60 }, premium: { skin: 'violet' } },
    { free: { skin: 'ambre' }, premium: { shards: 200 } },
    { free: { shards: 80 }, premium: { shards: 250 } },
    { free: { shards: 100 }, premium: { skin: 'or' } },
    { free: { skin: 'rose' }, premium: { shards: 300 } },
    { free: { shards: 120 }, premium: { shards: 350 } },
    { free: { shards: 150 }, premium: { shards: 400 } },
    { free: { shards: 200 }, premium: { shards: 500 } },
    { free: { skin: 'givre' }, premium: { skin: 'prisme' } },
  ],
};
export const PASS_MAX_XP = PASS.cost.reduce((a, b) => a + b, 0);

// Missions du jour : 3 par jour, tirées de cette liste d'après la date (les mêmes pour tout le monde ce jour-là).
// mode 'sum' : cumul sur toutes les parties du jour ; mode 'best' : à réussir en une seule partie.
export const MISSIONS = [
  { id: 'graze', label: 'Frôle 25 fois', stat: 'grazes', mode: 'sum', target: 25 },
  { id: 'kills', label: 'Tue 20 ennemis', stat: 'kills', mode: 'sum', target: 20 },
  { id: 'clutch', label: 'Réussis 3 PARFAITS', stat: 'clutches', mode: 'sum', target: 3 },
  { id: 'mult', label: 'Atteins le x4', stat: 'maxMult', mode: 'best', target: 4 },
  { id: 'time', label: 'Survis 40 s', stat: 't', mode: 'best', target: 40 },
  { id: 'chain', label: 'Tue 3 ennemis à la suite', stat: 'bestChain', mode: 'best', target: 3 },
  { id: 'runs', label: 'Joue 5 parties', stat: 'runs', mode: 'sum', target: 5 },
  { id: 'score', label: 'Marque 1500 points', stat: 'score', mode: 'best', target: 1500 },
];
export const MISSION_REWARD = { shards: 40, xp: 60 };
const EASY = ['graze', 'kills', 'runs']; // chaque jour contient au moins une mission à la portée d'un débutant

// Défi du jour : la même partie pour tout le monde (graine et niveau tirés de la date UTC, équipement neutre), essais illimités.
export const CHALLENGE = { first: { shards: 30, xp: 30 }, goals: [[500, 10], [1500, 10], [4000, 20]] };
const hash = (str) => { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
export const challengeOf = (day) => ({ day, seed: hash(`vif-defi-${day}`), level: ['arene', 'essaim', 'mitraille', 'ruee'][Math.floor(Date.parse(`${day}T00:00:00Z`) / 86400000) % 4], diff: 'nor' });
export const NEUTRAL = { heat: 0, shield: 0, rerolls: 0, choices: 3, perk: null, skin: 'cyan' };

// Maîtrise : l'XP gagnée une fois le pass terminé n'est jamais perdue.
export const MASTERY = { xp: 500, shards: 40 };
export const masteryLevel = (meta) => Math.floor(meta.mastery / MASTERY.xp);

// Traînées : purement décoratives, rien d'autre ne change.
export const TRAILS = [
  { id: 'aucune', name: 'AUCUNE', cost: 0 }, { id: 'bulles', name: 'BULLES', cost: 300 }, { id: 'neige', name: 'NEIGE', cost: 300 },
  { id: 'neon', name: 'NÉON', cost: 700 }, { id: 'aurore', name: 'AURORE', cost: 700 }, { id: 'galaxie', name: 'GALAXIE', cost: 1500 },
];

// Succès, payés une seule fois. val lit la partie qui vient de finir (s) et les cumuls (m.tot) ; on garde la meilleure valeur.
const ranked = (s) => !s.df || s.df.id !== 'dec', climbed = (s) => (s.maxMult > (s.startMult || 1) ? s.maxMult : 0);
export const ACHIEVEMENTS = [
  { id: 'premier', name: 'PREMIER PAS', desc: 'Finis une partie', target: 1, shards: 20, val: (s, m) => m.tot.runs },
  { id: 'tete', name: 'TÊTE BRÛLÉE', desc: 'Frôle 10 fois en une partie', target: 10, shards: 30, val: (s) => s.grazes },
  { id: 'habitue', name: 'HABITUÉ', desc: 'Joue 10 parties', target: 10, shards: 40, val: (s, m) => m.tot.runs },
  { id: 'survivant', name: 'SURVIVANT', desc: 'Survis 30 s', target: 30, shards: 40, val: (s) => s.t },
  { id: 'chaud', name: 'ÇA CHAUFFE', desc: 'Atteins le x4', target: 4, shards: 40, val: climbed },
  { id: 'score2', name: 'BEAU SCORE', desc: 'Marque 2000 points', target: 2000, shards: 60, val: (s) => s.score },
  { id: 'trait', name: 'D\'UN SEUL TRAIT', desc: 'Tue 5 ennemis à la suite', target: 5, shards: 60, val: (s) => s.bestChain },
  { id: 'milli', name: 'AU MILLIMÈTRE', desc: '5 PARFAITS en une partie', target: 5, shards: 80, val: (s) => s.clutches },
  { id: 'colosse', name: 'TOMBEUR DE COLOSSE', desc: 'Bats le Colosse', target: 1, shards: 80, val: (s) => s.bosses || 0 },
  { id: 'fidele', name: 'FIDÈLE', desc: 'Joue 7 défis du jour', target: 7, shards: 100, val: (s, m) => m.tot.challenges },
  { id: 'pilier', name: 'PILIER', desc: 'Joue 100 parties', target: 100, shards: 100, val: (s, m) => m.tot.runs },
  { id: 'score10', name: 'VIRTUOSE', desc: '10000 points, NORMAL ou plus', target: 10000, shards: 200, val: (s) => (ranked(s) ? s.score : 0) },
  { id: 'fond', name: 'À FOND', desc: 'x8 et 90 s en une partie', target: 90, shards: 200, val: (s) => (climbed(s) >= 8 ? s.t : 0) },
  { id: 'tornade', name: 'TORNADE', desc: 'Tue 10 ennemis à la suite', target: 10, shards: 200, val: (s) => s.bestChain },
  { id: 'increvable', name: 'INCREVABLE', desc: 'Survis 120 s, NORMAL ou plus', target: 120, shards: 250, val: (s) => (ranked(s) ? s.t : 0) },
  { id: 'terrain', name: 'TOUT TERRAIN', desc: '3000 points dans les 4 niveaux', target: 4, shards: 250, val: (s, m) => ['arene', 'essaim', 'mitraille', 'ruee'].filter((l) => Math.max(m.levelBest[l] || 0, m.levelBest[`${l}:ext`] || 0) >= 3000).length },
  { id: 'sanspeur', name: 'SANS PEUR', desc: 'Bats le Colosse en EXTRÊME', target: 1, shards: 300, val: (s) => (s.df && s.df.id === 'ext' ? s.bosses : 0) },
];
export const achieved = (meta, a) => (meta.ach[a.id] || 0) >= a.target;

const mission = (id) => MISSIONS.find((m) => m.id === id);

export const newMeta = () => ({ v: 2, shards: 0, perm: {}, daily: { last: '', streak: 0 }, pass: { season: PASS.season, xp: 0, claimed: [] }, missions: { day: '', list: [] }, premium: false, skin: 'cyan', skins: ['cyan'], level: 'arene', levelBest: {}, diff: 'nor', extreme: false, mastery: 0,
  trail: 'aucune', trails: ['aucune'], ach: {}, tot: { runs: 0, kills: 0, grazes: 0, bosses: 0, challenges: 0 }, challenge: { day: '', best: 0, tries: 0 } });

// Répare une sauvegarde ancienne ou abîmée sans rien perdre de valide.
export function normalizeMeta(m) {
  const d = newMeta(), int = (v) => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  if (!m || typeof m !== 'object') return d;
  const perm = {};
  for (const p of PERMS) perm[p.id] = Math.min(p.costs.length, int(m.perm && m.perm[p.id]));
  // Le prix de PRIME a baissé (version 2) : l'écart est rendu à ceux qui l'avaient déjà payée.
  const refund = m.v >= 2 ? 0 : [0, 150, 500, 1300][perm.prime];
  const trails = ['aucune', ...(Array.isArray(m.trails) ? m.trails.filter((t) => t !== 'aucune' && TRAILS.some((x) => x.id === t)) : [])];
  const nums = (o, keys) => Object.fromEntries(keys.map((k) => [k, int(o && o[k])])), ch = m.challenge || {};
  const skins = Array.isArray(m.skins) ? m.skins.filter((s) => SKINS[s]) : [];
  if (!skins.includes('cyan')) skins.unshift('cyan');
  const sameSeason = m.pass && m.pass.season === PASS.season;
  return {
    v: 2, shards: int(m.shards) + refund, perm,
    daily: { last: typeof (m.daily && m.daily.last) === 'string' ? m.daily.last : '', streak: int(m.daily && m.daily.streak) },
    pass: { season: PASS.season, xp: sameSeason ? int(m.pass.xp) : 0, claimed: sameSeason && Array.isArray(m.pass.claimed) ? m.pass.claimed.filter((t) => Number.isInteger(t) && t >= 1 && t <= PASS.tiers.length) : [] },
    missions: { day: typeof (m.missions && m.missions.day) === 'string' ? m.missions.day : '',
      list: Array.isArray(m.missions && m.missions.list) ? m.missions.list.filter((x) => x && mission(x.id)).slice(0, 3).map((x) => ({ id: x.id, progress: Math.min(mission(x.id).target, int(x.progress)), done: !!x.done })) : [] },
    premium: false, skin: skins.includes(m.skin) ? m.skin : 'cyan', skins,
    level: typeof m.level === 'string' ? m.level : 'arene',
    levelBest: Object.fromEntries(Object.entries(m.levelBest && typeof m.levelBest === 'object' ? m.levelBest : {}).filter(([, v]) => Number.isFinite(v) && v >= 0).map(([k, v]) => [k, Math.floor(v)])),
    diff: ['dec', 'nor', 'ext'].includes(m.diff) ? m.diff : 'nor', extreme: !!m.extreme, mastery: int(m.mastery),
    trail: trails.includes(m.trail) ? m.trail : 'aucune', trails,
    ach: nums(m.ach, ACHIEVEMENTS.map((a) => a.id)), tot: nums(m.tot, ['runs', 'kills', 'grazes', 'bosses', 'challenges']),
    challenge: { day: typeof ch.day === 'string' ? ch.day : '', best: int(ch.best), tries: int(ch.tries) },
  };
}

export const permLevel = (meta, id) => meta.perm[id] || 0;
export const loadoutFrom = (meta) => ({ heat: permLevel(meta, 'depart'), shield: permLevel(meta, 'garde'), rerolls: permLevel(meta, 'relance'), choices: 3 + permLevel(meta, 'carte'), perk: (SKINS[meta.skin] && SKINS[meta.skin].perk) || null, skin: meta.skin });

export function permCost(meta, id) {
  const p = PERMS.find((x) => x.id === id);
  return p ? p.costs[permLevel(meta, id)] ?? null : null; // null = niveau max
}
export function buyPerm(meta, id) {
  const cost = permCost(meta, id);
  if (cost === null || meta.shards < cost) return false;
  meta.shards -= cost; meta.perm[id] = permLevel(meta, id) + 1;
  return true;
}

export function buySkin(meta, id) {
  const cost = SKINS[id] && SKINS[id].how.cost;
  if (!cost || meta.skins.includes(id) || meta.shards < cost) return false;
  meta.shards -= cost; meta.skins.push(id); meta.skin = id;
  return true;
}
function earnSkin(meta, id, out) { if (!meta.skins.includes(id)) { meta.skins.push(id); out.push(SKINS[id].name); } }

export function selectSkin(meta, id) {
  if (!meta.skins.includes(id)) return false;
  meta.skin = id; return true;
}

export function buyTrail(meta, id) {
  const t = TRAILS.find((x) => x.id === id);
  if (!t) return false;
  if (!meta.trails.includes(id)) { if (meta.shards < t.cost) return false; meta.shards -= t.cost; meta.trails.push(id); }
  meta.trail = id;
  return true;
}

// Bonus de connexion : une fois par jour. Manquer un jour ne fait rien perdre : on reprend à la case suivante.
// Une date antérieure au dernier bonus (horloge reculée) ne donne rien.
export function dailyState(meta, today) {
  if (meta.daily.last >= today) return { available: false, day: ((meta.daily.streak - 1) % DAILY.length) + 1, reward: 0 };
  const streak = meta.daily.streak + 1, day = ((streak - 1) % DAILY.length) + 1;
  return { available: true, streak, day, reward: DAILY[day - 1] };
}
export function claimDaily(meta, today) {
  const st = dailyState(meta, today);
  if (!st.available) return 0;
  meta.daily = { last: today, streak: st.streak }; meta.shards += st.reward;
  if (st.streak >= 7) earnSkin(meta, 'spectre', []);
  return st.reward;
}

// Où en est le pass : palier atteint, XP dans le palier en cours, XP qu'il demande.
export function passInfo(meta) {
  let left = Math.min(meta.pass.xp, PASS_MAX_XP), tier = 0;
  while (tier < PASS.cost.length && left >= PASS.cost[tier]) { left -= PASS.cost[tier]; tier++; }
  return { tier, into: tier < PASS.cost.length ? left : 0, need: PASS.cost[tier] ?? 0, max: tier >= PASS.cost.length };
}
export const passTier = (meta) => passInfo(meta).tier;
export const claimable = (meta) => { const out = []; for (let t = 1; t <= passTier(meta); t++) if (!meta.pass.claimed.includes(t)) out.push(t); return out; };

function grant(meta, reward, out) {
  if (reward.shards) { meta.shards += reward.shards; out.push(`+${reward.shards} éclats`); }
  if (reward.skin && !meta.skins.includes(reward.skin)) { meta.skins.push(reward.skin); out.push(`skin ${SKINS[reward.skin].name}`); }
}
// Récupère la récompense d'un palier atteint. Renvoie ce qui a été obtenu, ou null si rien à prendre.
export function claimTier(meta, t) {
  if (!claimable(meta).includes(t)) return null;
  const out = [];
  meta.pass.claimed.push(t);
  grant(meta, PASS.tiers[t - 1].free, out);
  if (meta.premium) grant(meta, PASS.tiers[t - 1].premium, out);
  return out;
}

// Tire les 3 missions du jour si la date a changé. Aucun hasard : tout vient de la date.
export function rollMissions(meta, today) {
  if (!today || meta.missions.day >= today) return false;
  const h = hash(today), easy = EASY[h % EASY.length], rest = MISSIONS.filter((m) => m.id !== easy), a = (h >>> 8) % rest.length, b = (a + 1 + ((h >>> 16) % (rest.length - 1))) % rest.length;
  meta.missions = { day: today, list: [easy, rest[a].id, rest[b].id].map((id) => ({ id, progress: 0, done: false })) };
  return true;
}

// Ce qu'une partie rapporte. Lu depuis l'état final de la simulation.
// early : tout ce qui ne dépend pas de la survie monte en 20 s, pour que mourir exprès en boucle ne rapporte jamais plus que jouer.
export function runRewards(meta, sim) {
  const early = Math.min(1, sim.t / 20), df = sim.df || { shards: 1 };
  const base = Math.min(150, Math.floor(sim.score / 100)) + 3 * sim.maxMult * early + 2 * Math.floor(sim.t / 10) + 15 * (sim.bosses || 0);
  return { shards: Math.round(base * df.shards * (1 + 0.1 * permLevel(meta, 'prime')) * ((sim.st && sim.st.shardMult) || 1)),
    xp: Math.round((15 + 5 * (sim.maxMult - 1)) * early + Math.floor(sim.t) + Math.min(30, sim.kills || 0) + 20 * (sim.bosses || 0)) };
}

// today : date locale du joueur (missions). defi : jour du défi si la partie en était un.
export function applyRun(meta, sim, today = '', defi = '') {
  const r = runRewards(meta, sim), before = passTier(meta), missionsDone = [], isRanked = ranked(sim);
  const climb = climbed(sim); // un multiplicateur offert par l'équipement de départ ne valide rien
  rollMissions(meta, today);
  for (const m of meta.missions.list) {
    if (m.done) continue;
    const def = mission(m.id), v = def.stat === 'runs' ? 1 : def.stat === 'maxMult' ? climb : Math.floor(sim[def.stat] || 0);
    m.progress = Math.min(def.target, def.mode === 'sum' ? m.progress + v : Math.max(m.progress, v));
    if (m.progress >= def.target) { m.done = true; missionsDone.push(def.label); r.shards += MISSION_REWARD.shards; r.xp += MISSION_REWARD.xp; }
  }
  let challenge = null;
  if (defi && meta.challenge.day <= defi) {
    if (meta.challenge.day !== defi) { meta.challenge = { day: defi, best: 0, tries: 0 }; meta.tot.challenges++; r.shards += CHALLENGE.first.shards; r.xp += CHALLENGE.first.xp; }
    const c = meta.challenge, old = c.best; c.tries++; c.best = Math.max(old, sim.score);
    for (const [score, shards] of CHALLENGE.goals) if (old < score && c.best >= score) r.shards += shards;
    challenge = { record: c.best > old, best: c.best };
  }
  const T = meta.tot; T.runs++; T.kills += sim.kills || 0; T.grazes += sim.grazes || 0; T.bosses += sim.bosses || 0;
  const newAch = [];
  for (const a of ACHIEVEMENTS) {
    const had = achieved(meta, a); meta.ach[a.id] = Math.min(a.target, Math.max(meta.ach[a.id] || 0, Math.floor(a.val(sim, meta) || 0)));
    if (!had && achieved(meta, a)) { newAch.push(a.name); r.shards += a.shards; }
  }
  const newSkins = [], newExtreme = !meta.extreme && isRanked && (sim.t >= 60 || sim.bosses > 0);
  if (newExtreme) meta.extreme = true;
  if (climb >= 8 && isRanked) earnSkin(meta, 'comete', newSkins);
  if (sim.t >= 60 && isRanked) earnSkin(meta, 'eclair', newSkins);
  const over = Math.max(0, meta.pass.xp + r.xp - PASS_MAX_XP), lvl = masteryLevel(meta); // après le pass, l'XP nourrit la maîtrise
  meta.pass.xp = Math.min(PASS_MAX_XP, meta.pass.xp + r.xp); meta.mastery += over;
  const mastery = masteryLevel(meta) - lvl; r.shards += mastery * MASTERY.shards;
  meta.shards += r.shards;
  return { ...r, missionsDone, newSkins, newAch, newExtreme, challenge, mastery, tierUp: passTier(meta) > before, pass: passInfo(meta), toClaim: claimable(meta).length };
}
