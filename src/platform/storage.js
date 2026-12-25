// Meilleur score, stats et journal des dernières runs, en local. Si le stockage est indisponible, on joue quand même.
const KEY = 'vif.save.v1', LOG_MAX = 20;
const EMPTY = { best: 0, bestMult: 1, bestChain: 0, runs: 0, kills: 0, playTime: 0, log: [] };
let mem = null;

export function loadSave() {
  if (mem) return mem;
  try { mem = { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { mem = { ...EMPTY }; }
  if (!Array.isArray(mem.log)) mem.log = [];
  return mem;
}

export function recordRun(sim, meta) {
  const s = loadSave(), record = sim.score > s.best;
  s.best = Math.max(s.best, sim.score); s.bestMult = Math.max(s.bestMult, sim.maxMult); s.bestChain = Math.max(s.bestChain, sim.bestChain);
  s.runs++; s.kills += sim.kills; s.playTime = Math.round((s.playTime + sim.t) * 10) / 10;
  s.log.push({ n: s.runs, v: meta.variant, entry: meta.entry, score: sim.score, t: Math.round(sim.t * 10) / 10, mult: sim.maxMult,
    kills: sim.kills, chain: sim.bestChain, grazes: sim.grazes, clutches: sim.clutches, by: meta.by });
  if (s.log.length > LOG_MAX) s.log.splice(0, s.log.length - LOG_MAX);
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* stockage refusé : la sauvegarde reste en mémoire */ }
  return { record, best: s.best, n: s.runs };
}

// Journal au format du tableau de PLAYTEST.md, prêt à coller.
export function logMarkdown() {
  const rows = loadSave().log.map((r) => `| ${r.n} | ${r.v} | ${r.entry ?? (r.touch ? 'tactile direct' : 'souris')} | ${r.score} | ${r.t} | x${r.mult} | ${r.kills} | x${r.chain} | ${r.grazes} | ${r.clutches} | ${r.by} |`);
  return ['| run | variante | entrée | score | temps (s) | mult max | kills | chaîne | frôlements | clutchs | tué par |', '|---|---|---|---|---|---|---|---|---|---|---|', ...rows].join('\n');
}
