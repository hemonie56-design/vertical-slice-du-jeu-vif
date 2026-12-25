// Rogue-lite : améliorations proposées pendant la run (une carte à choisir à chaque vague).
// Chaque carte modifie s.st, les statistiques de la run en cours. Aucune ne survit à la mort.
export const UPGRADES = [
  { id: 'aura', name: 'AURA', desc: ['Zone de frôlement', 'plus large (+6)'], max: 3, apply: (st) => { st.grazeR += 6; } },
  { id: 'reflexe', name: 'RÉFLEXE', desc: ['Dash rechargé', '12 % plus vite'], max: 3, apply: (st) => { st.dashCd *= 0.88; } },
  { id: 'lame', name: 'LAME', desc: ['Le dash tue', 'plus large (+6)'], max: 3, apply: (st) => { st.killR += 6; } },
  { id: 'elan', name: 'ÉLAN', desc: ['Dash plus long', '(+30)'], max: 2, apply: (st) => { st.dashDist += 30; } },
  { id: 'braise', name: 'BRAISE', desc: ['Le multiplicateur', 'tient 0,8 s de plus'], max: 3, apply: (st) => { st.heatDelay += 0.8; } },
  { id: 'fievre', name: 'FIÈVRE', desc: ['Chaque frôlement', 'chauffe 50 % de plus'], max: 2, apply: (st) => { st.grazeHeat += 0.5; } },
  { id: 'avide', name: 'AVIDE', desc: ['Score +25 %'], max: 4, apply: (st) => { st.scoreMult += 0.25; } },
  { id: 'bouclier', name: 'BOUCLIER', desc: ['Encaisse un coup', 'à ta place'], max: 2, apply: (st) => { st.shield += 1; } },
  { id: 'onde', name: 'ONDE', desc: ['Un clutch tue', 'tout ce qui est proche'], max: 1, apply: (st) => { st.shock = 95; } },
  { id: 'pacte', name: 'PACTE', desc: ['Score x2, mais', 'tout va 15 % plus vite'], max: 1, apply: (st) => { st.scoreMult += 1; st.enemySpeed *= 1.15; } },
];
const BY_ID = Object.fromEntries(UPGRADES.map((u) => [u.id, u]));
export const upgrade = (id) => BY_ID[id];

// Tire les cartes proposées. Utilise le générateur de la run : même graine, mêmes cartes.
export function rollChoice(s) {
  const pool = UPGRADES.filter((u) => (s.taken[u.id] || 0) < u.max);
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(s.rng() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  s.choice = pool.length ? pool.slice(0, s.st.choices).map((u) => u.id) : null;
  if (s.choice) s.events.push({ type: 'choice' });
}

export function choose(s, i) {
  const id = s.choice && s.choice[i];
  if (!id) return false;
  BY_ID[id].apply(s.st);
  s.taken[id] = (s.taken[id] || 0) + 1;
  s.choice = null;
  s.events.push({ type: 'upgrade', id });
  return true;
}

export function reroll(s) {
  if (!s.choice || s.rerolls <= 0) return false;
  s.rerolls--;
  rollChoice(s);
  return true;
}
