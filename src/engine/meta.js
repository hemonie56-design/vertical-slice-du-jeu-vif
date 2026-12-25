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

export const SKINS = { cyan: '#2ee6d6', ambre: '#ffb347', rose: '#ff7ad9', givre: '#f4f6ff', violet: '#a78bfa', or: '#ffd23f', prisme: '#7dffb0' };

// Pass de saison : 10 paliers. La voie gratuite se gagne en jouant. La voie premium n'est pas en vente
// dans cette version : elle est affichée verrouillée, et rien ici ne permet de l'activer.
export const PASS = {
  season: 1, xpPerTier: 700,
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

export const newMeta = () => ({ shards: 0, perm: {}, daily: { last: '', streak: 0 }, pass: { season: PASS.season, xp: 0, claimed: [] }, premium: false, skin: 'cyan', skins: ['cyan'] });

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
    premium: false, skin: skins.includes(m.skin) ? m.skin : 'cyan', skins,
  };
}

export const permLevel = (meta, id) => meta.perm[id] || 0;
export const loadoutFrom = (meta) => ({ heat: permLevel(meta, 'depart'), shield: permLevel(meta, 'garde'), rerolls: permLevel(meta, 'relance'), choices: 3 + permLevel(meta, 'carte') });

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
  return st.reward;
}

export const passTier = (meta) => Math.min(PASS.tiers.length, Math.floor(meta.pass.xp / PASS.xpPerTier));

function grant(meta, reward, out) {
  if (reward.shards) { meta.shards += reward.shards; out.push(`+${reward.shards} éclats`); }
  if (reward.skin && !meta.skins.includes(reward.skin)) { meta.skins.push(reward.skin); out.push(`skin ${reward.skin.toUpperCase()}`); }
}

// Ce qu'une run rapporte. Lu depuis l'état final de la simulation.
export function runRewards(meta, sim) {
  const base = Math.floor(sim.score / 100) + 3 * sim.maxMult + 2 * Math.floor(sim.t / 10);
  return { shards: Math.round(base * (1 + 0.1 * permLevel(meta, 'prime'))), xp: 10 + Math.floor(sim.t) };
}
export function applyRun(meta, sim) {
  const r = runRewards(meta, sim), unlocked = [];
  meta.shards += r.shards;
  meta.pass.xp = Math.min(PASS.tiers.length * PASS.xpPerTier, meta.pass.xp + r.xp);
  for (let t = 1; t <= passTier(meta); t++) {
    if (meta.pass.claimed.includes(t)) continue;
    meta.pass.claimed.push(t);
    grant(meta, PASS.tiers[t - 1].free, unlocked);
    if (meta.premium) grant(meta, PASS.tiers[t - 1].premium, unlocked);
  }
  return { ...r, unlocked, tier: passTier(meta) };
}
