// Sauvegarde locale : record, stats, journal des runs et progression (meta).
// Si le stockage est indisponible, on joue quand même. Attention : une sauvegarde locale est modifiable
// par le joueur ; rien de payant ne doit reposer dessus.
import { normalizeMeta, buyTrail, challengeOf, applyRun, claimDaily, dailyState, buyPerm, buySkin, selectSkin, claimTier, rollMissions } from '../engine/meta.js';
import { LEVELS, level, levelUnlocked, diffUnlocked, diff, recordKey } from '../engine/levels.js';

const KEY = 'vif.save.v1', LOG_MAX = 20;
const EMPTY = { best: 0, bestMult: 1, bestChain: 0, runs: 0, kills: 0, playTime: 0, log: [] };
let mem = null;

export function loadSave() {
  if (mem) return mem;
  let raw = null;
  try { raw = localStorage.getItem(KEY); mem = { ...EMPTY, ...JSON.parse(raw || '{}') }; }
  catch { mem = { ...EMPTY }; try { if (raw) localStorage.setItem('vif.save.bad', raw); } catch { /* rien de plus à faire */ } } // illisible : on en garde une copie
  if (!Array.isArray(mem.log)) mem.log = [];
  mem.meta = normalizeMeta(mem.meta);
  if (mem.meta.levelBest.arene === undefined && mem.best > 0) mem.meta.levelBest.arene = mem.best; // record d'avant les niveaux
  if (!levelUnlocked(mem.meta, mem.meta.level)) mem.meta.level = 'arene';
  if (!diffUnlocked(mem.meta, mem.meta.diff)) mem.meta.diff = 'nor';
  mem.meta.tot.runs = Math.max(mem.meta.tot.runs, mem.runs || 0); mem.meta.tot.kills = Math.max(mem.meta.tot.kills, mem.kills || 0); // parties d'avant les succès
  return mem;
}
// Un autre onglet a enregistré : on relira la sauvegarde au lieu de l'écraser avec l'ancienne.
window.addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) mem = null; });
function persist() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { /* stockage refusé : reste en mémoire */ } }

const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const days = () => [dayKey(new Date())];
export const challenge = () => challengeOf(new Date().toISOString().slice(0, 10)); // date UTC : le même défi partout dans le monde
export const daily = () => dailyState(loadSave().meta, ...days());
export function claimDailyBonus() { const r = claimDaily(loadSave().meta, ...days()); if (r) persist(); return r; }
export function buy(id) { const ok = buyPerm(loadSave().meta, id); if (ok) persist(); return ok; }
export function claimPass(t) { const got = claimTier(loadSave().meta, t); if (got) persist(); return got; }
// Missions du jour : tirées à la première lecture de la journée.
export function missions() { const m = loadSave().meta; if (rollMissions(m, days()[0])) persist(); return m.missions.list; }
export function purchaseSkin(id) { const ok = buySkin(loadSave().meta, id); if (ok) persist(); return ok; }
export function setLevel(id) { const m = loadSave().meta; if (level(id).id !== id || !levelUnlocked(m, id)) return false; m.level = id; persist(); return true; }
export function setDiff(id) { const m = loadSave().meta; if (diff(id).id !== id || !diffUnlocked(m, id)) return false; m.diff = id; persist(); return true; }
export function pickTrail(id) { const ok = buyTrail(loadSave().meta, id); if (ok) persist(); return ok; }
export const levelBest = () => { const m = loadSave().meta; return m.levelBest[recordKey(m.level, m.diff)] || 0; };
export function setSkin(id) { const ok = selectSkin(loadSave().meta, id); if (ok) persist(); return ok; }

export function recordRun(sim, info) {
  const s = loadSave(), m = s.meta, defi = info.defi || '', lv = recordKey(sim.lv.id, sim.df.id);
  const old = defi ? (m.challenge.day === defi ? m.challenge.best : 0) : m.levelBest[lv] || 0, record = sim.score > old;
  const locked = LEVELS.filter((l) => !levelUnlocked(m, l.id)).map((l) => l.id);
  if (!defi) m.levelBest[lv] = Math.max(old, sim.score); // le défi a son propre record
  s.best = Math.max(s.best, sim.score); s.bestMult = Math.max(s.bestMult, sim.maxMult); s.bestChain = Math.max(s.bestChain, sim.bestChain);
  s.runs++; s.kills += sim.kills; s.playTime = Math.round((s.playTime + sim.t) * 10) / 10;
  s.log.push({ n: s.runs, v: info.variant, entry: info.entry, score: sim.score, t: Math.round(sim.t * 10) / 10, mult: sim.maxMult,
    kills: sim.kills, chain: sim.bestChain, grazes: sim.grazes, clutches: sim.clutches, by: info.by, level: defi ? 'défi' : lv });
  if (s.log.length > LOG_MAX) s.log.splice(0, s.log.length - LOG_MAX);
  const reward = applyRun(m, sim, days()[0], defi);
  const newLevels = locked.filter((id) => levelUnlocked(m, id)).map((id) => level(id).name);
  persist();
  return { record, best: Math.max(old, sim.score), defi: !!defi, n: s.runs, reward, newLevels };
}

// Journal au format du tableau de PLAYTEST.md, prêt à coller.
export function logMarkdown() {
  const rows = loadSave().log.map((r) => `| ${r.n} | ${r.v} | ${r.entry ?? (r.touch ? 'tactile direct' : 'souris')} | ${r.score} | ${r.t} | x${r.mult} | ${r.kills} | x${r.chain} | ${r.grazes} | ${r.clutches} | ${r.by} |`);
  return ['| run | variante | entrée | score | temps (s) | mult max | kills | chaîne | frôlements | clutchs | tué par |', '|---|---|---|---|---|---|---|---|---|---|---|', ...rows].join('\n');
}
