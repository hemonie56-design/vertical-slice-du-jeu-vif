// Référence bot pour le test A/B : mêmes 200 graines pour chaque variante, une seule valeur change.
// Le bot ne remplace pas un humain : il sert à voir dans quel sens une valeur pousse, pas à décider.
import { CFG } from '../src/engine/config.js';
import { createSim, step } from '../src/engine/sim.js';
import { setVariant, VARIANTS } from '../src/platform/variants.js';
import { choose } from '../src/engine/upgrades.js';

const RUNS = 200, REACTION = 12; // 12 pas = 100 ms de temps de réaction
function play(seed) {
  const s = createSim(seed); let ax = CFG.W / 2, ay = CFG.H / 2, dash = false;
  for (let i = 0; i < 180 / CFG.DT && !s.over; i++) {
    if (i % REACTION === 0) {
      const p = s.player; let best = null, bd = 1e9;
      for (const e of s.enemies) { if (e.spawnT > 0) continue; const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < bd) { bd = d; best = e; } }
      dash = false;
      if (!best) { ax = CFG.W / 2; ay = CFG.H / 2; }
      else if (bd < 140 && p.dashCd <= 0) { ax = best.x + (best.x - p.x); ay = best.y + (best.y - p.y); dash = true; }
      else { const a = Math.atan2(p.y - best.y, p.x - best.x) + 0.9; ax = best.x + Math.cos(a) * 60; ay = best.y + Math.sin(a) * 60; } // tourne autour pour frôler
    }
    if (s.choice) choose(s, 0);
    step(s, { ax, ay, dash }, CFG.DT); s.events.length = 0;
  }
  return s;
}
const q = (arr, f) => arr.slice().sort((a, b) => a - b)[Math.floor((arr.length - 1) * f)];
console.log('| variante | changement | temps médian (s) | temps 10 %-90 % | score médian | frôlements méd. | mult max méd. | morts < 10 s |');
console.log('|---|---|---|---|---|---|---|---|');
for (const id of Object.keys(VARIANTS)) {
  setVariant(id);
  const runs = Array.from({ length: RUNS }, (_, i) => play(i + 1)), t = runs.map((s) => s.t);
  const change = VARIANTS[id].map(([a, b, v]) => `${a}.${b} = ${v}`).join(', ') || 'référence';
  console.log(`| ${id} | ${change} | ${q(t, 0.5).toFixed(1)} | ${q(t, 0.1).toFixed(0)}-${q(t, 0.9).toFixed(0)} | ${q(runs.map((s) => s.score), 0.5)} | ${q(runs.map((s) => s.grazes), 0.5)} | x${q(runs.map((s) => s.maxMult), 0.5)} | ${Math.round(100 * runs.filter((s) => s.t < 10).length / RUNS)} % |`);
}
setVariant('A');
