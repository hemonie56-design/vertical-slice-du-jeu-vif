// Enregistrement et relecture d'une partie. Une partie est entièrement déterminée par sa graine, son niveau,
// son équipement de départ, les gestes du joueur à chaque pas et ses choix de cartes : on peut donc la rejouer
// ailleurs (le serveur du classement) et retrouver le même score.
import { CFG } from './config.js';
import { createSim, step } from './sim.js';
import { choose, reroll } from './upgrades.js';

// À augmenter dès qu'une règle ou un réglage du moteur change : le serveur refuse les parties d'une autre version.
export const RULES = 2;
export const REROLL = 9;
const Q = 2;                        // la visée est arrondie au demi-pixel
const MAX_STEPS = 20 * 60 / CFG.DT; // 20 minutes : au-delà, la partie n'est pas acceptée

export const createRec = () => ({ n: 0, moves: [], dashes: [], picks: [], qx: 0, qy: 0, lastMove: 0, lastDash: 0 });

// Note les gestes d'un pas et renvoie l'entrée arrondie : c'est elle qu'il faut donner à step().
export function recStep(rec, inp) {
  const qx = Math.round(inp.ax * Q), qy = Math.round(inp.ay * Q);
  if (qx !== rec.qx || qy !== rec.qy) { rec.moves.push(rec.n - rec.lastMove, qx - rec.qx, qy - rec.qy); rec.qx = qx; rec.qy = qy; rec.lastMove = rec.n; }
  if (inp.dash) { rec.dashes.push(rec.n - rec.lastDash); rec.lastDash = rec.n; }
  rec.n++;
  return { ax: qx / Q, ay: qy / Q, dash: !!inp.dash };
}
export const recPick = (rec, action) => { rec.picks.push(action); };
export const recData = (rec) => ({ n: rec.n, moves: rec.moves, dashes: rec.dashes, picks: rec.picks });

const ints = (a, max) => Array.isArray(a) && a.length <= max && a.every((v) => Number.isInteger(v) && v > -100000 && v < 100000);

// Rejoue une partie. Renvoie la simulation finale, ou null si l'enregistrement est invalide
// (mal formé, choix de carte impossible, ou partie qui ne se termine pas par la mort du joueur au dernier pas).
export function replay(seed, loadout, levelId, data, diffId = 'nor') {
  if (!data || !Number.isInteger(data.n) || data.n < 1 || data.n > MAX_STEPS) return null;
  if (!ints(data.moves, data.n * 3) || data.moves.length % 3 || !ints(data.dashes, data.n) || !ints(data.picks, 500)) return null;
  const s = createSim(seed >>> 0, loadout, levelId, diffId), { moves, dashes, picks } = data;
  let mi = 0, nextMove = moves.length ? moves[0] : -1, di = 0, nextDash = dashes.length ? dashes[0] : -1, pi = 0, qx = 0, qy = 0;
  for (let i = 0; i < data.n; i++) {
    while (s.choice) {
      if (pi >= picks.length) return null;
      const a = picks[pi++];
      if (!(a === REROLL ? reroll(s) : choose(s, a))) return null;
    }
    if (s.over) return null; // mort avant la fin de l'enregistrement
    if (i === nextMove) { qx += moves[mi + 1]; qy += moves[mi + 2]; mi += 3; nextMove = mi < moves.length ? i + moves[mi] : -1; if (mi < moves.length && moves[mi] < 1) return null; }
    let dash = false;
    if (i === nextDash) { dash = true; di++; nextDash = di < dashes.length ? i + dashes[di] : -1; if (di < dashes.length && dashes[di] < 1) return null; }
    step(s, { ax: qx / Q, ay: qy / Q, dash }, CFG.DT);
    s.events.length = 0;
  }
  return s.over && mi === moves.length && di === dashes.length && pi === picks.length ? s : null;
}
