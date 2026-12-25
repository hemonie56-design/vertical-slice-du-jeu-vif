// Progression entre les runs : éclats, atelier, bonus de connexion, pass de saison.
// Fonctions pures sur un objet « meta » : pas d'horloge ici (les dates sont passées en argument),
// pour que la même logique tourne côté serveur (Roblox) sans changement.
export const DAILY = [30, 40, 50, 60, 80, 100, 200]; // éclats pour les jours 1 à 7 de la série

export const PERMS = [
  { id: 'prime', name: 'PRIME', desc: '+10 % d\'éclats gagnés par run', costs: [300, 700, 1500] },
  { id: 'relance', name: 'RELANCE', desc: '+1 relance des cartes par run', costs: [250, 800] },
  { id: 'depart', name: 'DÉPART CHAUD', desc: 'Commence un cran de multiplicateur plus haut', costs: [400, 1200] },
  { id: 'garde', name: 'GARDE', desc: 'Commence la run avec un bouclier', costs: [1500] },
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
  comete: { name: 'COMÈTE', color: '#f4f6ff', shape: 'orbe', how: { feat: 'atteins le x8', label: 'x8' }, perk: { text: 'commence à x2, mais le multiplicateur redescend plus vite', heat: 1, mul: { heatDecay: 1.3 } } },
  eclair: { name: 'ÉCLAIR', color: '#9dff6a', shape: 'eclair', how: { feat: 'survis 60 s', label: '60 s' }, perk: { text: 'dash rechargé plus vite, mais plus court', mul: { dashCd: 0.9 }, add: { dashDist: -30 } } },
  spectre: { name: 'SPECTRE', color: '#c7b8ff', shape: 'anneau', how: { feat: '7 jours de bonus d\'affilée', label: '7 JOURS' }, perk: { text: 'un bouclier pendant les 20 premières secondes', shieldFor: 20 } },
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
  { id: 'clutch', label: 'Réussis 3 clutchs', stat: 'clutches', mode: 'sum', target: 3 },
  { id: 'mult', label: 'Atteins le x4', stat: 'maxMult', mode: 'best', target: 4 },
  { id: 'time', label: 'Survis 40 s', stat: 't', mode: 'best', target: 40 },
  { id: 'chain', label: 'Enchaîne 3 kills', stat: 'bestChain', mode: 'best', target: 3 },
  { id: 'runs', label: 'Joue 5 parties', stat: 'runs', mode: 'sum', target: 5 },
  { id: 'score', label: 'Marque 1500 points', stat: 'score', mode: 'best', target: 1500 },
];
export const MISSION_REWARD = { shards: 40, xp: 60 };
const mission = (id) => MISSIONS.find((m) => m.id === id);

export const newMeta = () => ({ shards: 0, perm: {}, daily: { last: '', streak: 0 }, pass: { season: PASS.season, xp: 0, claimed: [] }, missions: { day: '', list: [] }, premium: false, skin: 'cyan', skins: ['cyan'], level: 'arene', levelBest: {} });

// Répare une sauvegarde ancienne ou abîmée sans rien perdre de valide.
export function normalizeMeta(m) {
  const d = newMeta(), int = (v) => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  if (!m || typeof m !== 'object') return d;
  const perm = {};
  for (const p of PERMS) perm[p.id] = Math.min(p.costs.length, int(m.perm && m.perm[p.id]));
  const skins = Array.isArray(m.skins) ? m.skins.filter((s) => SKINS[s]) : [];
  if (!skins.includes('cyan')) skins.unshift('cyan');
  const sameSeason = m.pass && m.pass.season === PASS.season;
  return {
    shards: int(m.shards), perm,
    daily: { last: typeof (m.daily && m.daily.last) === 'string' ? m.daily.last : '', streak: int(m.daily && m.daily.streak) },
    pass: { season: PASS.season, xp: sameSeason ? int(m.pass.xp) : 0, claimed: sameSeason && Array.isArray(m.pass.claimed) ? m.pass.claimed.filter((t) => Number.isInteger(t) && t >= 1 && t <= PASS.tiers.length) : [] },
    missions: { day: typeof (m.missions && m.missions.day) === 'string' ? m.missions.day : '',
      list: Array.isArray(m.missions && m.missions.list) ? m.missions.list.filter((x) => x && mission(x.id)).slice(0, 3).map((x) => ({ id: x.id, progress: Math.min(mission(x.id).target, int(x.progress)), done: !!x.done })) : [] },
    premium: false, skin: skins.includes(m.skin) ? m.skin : 'cyan', skins,
    level: typeof m.level === 'string' ? m.level : 'arene',
    levelBest: Object.fromEntries(Object.entries(m.levelBest && typeof m.levelBest === 'object' ? m.levelBest : {}).filter(([, v]) => Number.isFinite(v) && v >= 0).map(([k, v]) => [k, Math.floor(v)])),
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

// Bonus de connexion : une fois par jour ; la série continue si le dernier bonus date d'hier, sinon elle repart au jour 1.
export function dailyState(meta, today, yesterday) {
  if (meta.daily.last === today) return { available: false, day: ((meta.daily.streak - 1) % DAILY.length) + 1, reward: 0 };
  const streak = meta.daily.last === yesterday ? meta.daily.streak + 1 : 1, day = ((streak - 1) % DAILY.length) + 1;
  return { available: true, streak, day, reward: DAILY[day - 1] };
}
export function claimDaily(meta, today, yesterday) {
  const st = dailyState(meta, today, yesterday);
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
  if (!today || meta.missions.day === today) return false;
  let h = 0; for (const c of today) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  meta.missions = { day: today, list: [0, 1, 2].map((i) => ({ id: MISSIONS[(h + i * 3) % MISSIONS.length].id, progress: 0, done: false })) };
  return true;
}

// Ce qu'une partie rapporte. Lu depuis l'état final de la simulation.
export function runRewards(meta, sim) {
  const base = Math.floor(sim.score / 100) + 3 * sim.maxMult + 2 * Math.floor(sim.t / 10);
  return { shards: Math.round(base * (1 + 0.1 * permLevel(meta, 'prime')) * ((sim.st && sim.st.shardMult) || 1)), xp: 15 + Math.floor(sim.t) + 5 * (sim.maxMult - 1) + Math.min(30, sim.kills || 0) };
}
export function applyRun(meta, sim, today = '') {
  const r = runRewards(meta, sim), before = passTier(meta), missionsDone = [];
  rollMissions(meta, today);
  for (const m of meta.missions.list) {
    if (m.done) continue;
    const def = mission(m.id), v = def.stat === 'runs' ? 1 : Math.floor(sim[def.stat] || 0);
    m.progress = Math.min(def.target, def.mode === 'sum' ? m.progress + v : Math.max(m.progress, v));
    if (m.progress >= def.target) { m.done = true; missionsDone.push(def.label); r.shards += MISSION_REWARD.shards; r.xp += MISSION_REWARD.xp; }
  }
  const newSkins = [];
  if (sim.maxMult >= 8) earnSkin(meta, 'comete', newSkins);
  if (sim.t >= 60) earnSkin(meta, 'eclair', newSkins);
  meta.shards += r.shards;
  meta.pass.xp = Math.min(PASS_MAX_XP, meta.pass.xp + r.xp);
  return { ...r, missionsDone, newSkins, tierUp: passTier(meta) > before, pass: passInfo(meta), toClaim: claimable(meta).length };
}
