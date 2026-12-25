// Écrans et HUD. Ne lit que des valeurs déjà calculées ; aucune règle de jeu ici.
import { CFG } from '../engine/config.js';
import { PAL, FONT } from '../render/palette.js';

const { W, H } = CFG;
const GREY = '#8a90b8';
const KILLER = { chaser: 'un chasseur', charger: 'un chargeur', shooter: 'un tireur', bullet: 'une balle' };
export const SOUND_ZONE = { x: W - 130, y: 0, w: 130, h: 50 }; // zone tactile du bouton son (hors run)
export const inSoundZone = (p) => !!p && p.x >= SOUND_ZONE.x && p.y <= SOUND_ZONE.h;

function txt(ctx, s, x, y, size, color, align = 'center', weight = 800) {
  ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(s, x, y);
}
const blink = (t) => 0.8 + 0.2 * Math.sin(t * 6);
function corner(ctx, ui) {
  txt(ctx, ui.muted ? 'SON : NON' : 'SON : OUI', W - 20, 24, 14, ui.muted ? PAL.red : GREY, 'right');
  const tag = [ui.variant !== 'A' ? `VARIANTE ${ui.variant}` : '', ui.relative ? 'TACTILE RELATIF' : ''].filter(Boolean).join('  ·  ');
  if (tag) txt(ctx, tag, 20, 24, 14, PAL.yellow, 'left');
}

export function drawHud(ctx, sim, best, ui) {
  txt(ctx, String(sim.score), 20, 28, 30, PAL.white, 'left', 900);
  txt(ctx, `RECORD ${Math.max(best, sim.score)}`, W - 20, 24, 14, sim.score > best && best > 0 ? PAL.yellow : GREY, 'right');
  txt(ctx, `${sim.t.toFixed(1)}s${ui.muted ? '  ·  SON : NON' : ''}`, W - 20, 44, 14, GREY, 'right');
  // Consigne en haut : en bas elle serait sous le pouce.
  if (sim.t < 6) { ctx.globalAlpha = Math.min(1, 6 - sim.t); txt(ctx, ui.touch ? 'FRÔLE LE ROUGE  ·  TOUCHE = DASH QUI TUE' : 'FRÔLE LE ROUGE  ·  CLIC = DASH QUI TUE', W / 2, 70, 15, PAL.white); ctx.globalAlpha = 1; }
}

export function drawTitle(ctx, t, save, ui) {
  ctx.fillStyle = 'rgba(11,13,26,0.78)'; ctx.fillRect(0, 0, W, H);
  corner(ctx, ui);
  txt(ctx, 'VIF', W / 2, 190, 150, PAL.white, 'center', 900);
  ctx.fillStyle = PAL.red; ctx.fillRect(W / 2 - 150, 268, 300, 6);
  txt(ctx, 'FRÔLE LA MORT. DASHE À TRAVERS.', W / 2, 310, 20, PAL.cyan);
  txt(ctx, ui.touch && ui.relative ? 'glisse n\'importe où = pousser la visée   ·   tap = dash' : ui.touch ? 'glisse = bouger   ·   touche (même d\'un 2e doigt) = dash' : 'souris = bouger   ·   clic / espace = dash   ·   M = son', W / 2, 350, 14, GREY, 'center', 600);
  ctx.globalAlpha = blink(t); txt(ctx, ui.portrait ? 'TOURNE TON TÉLÉPHONE' : ui.touch ? 'TOUCHE POUR JOUER' : 'CLIC POUR JOUER', W / 2, 420, 26, PAL.yellow); ctx.globalAlpha = 1;
  if (save.runs > 0) txt(ctx, `record ${save.best}   ·   ${save.runs} runs`, W / 2, 470, 14, GREY, 'center', 600);
}

export function drawOver(ctx, t, sim, result, ready, ui) {
  ctx.fillStyle = 'rgba(11,13,26,0.72)'; ctx.fillRect(0, 0, W, H);
  corner(ctx, ui);
  txt(ctx, String(sim.score), W / 2, 170, 120, result.record ? PAL.yellow : PAL.white, 'center', 900);
  txt(ctx, result.record ? 'NOUVEAU RECORD' : sim.score === result.best ? `record égalé : ${result.best}` : `record ${result.best}  ·  il te manquait ${result.best - sim.score}`, W / 2, 252, 18, result.record ? PAL.yellow : GREY);
  const stats = [['MULT MAX', `x${sim.maxMult}`], ['KILLS', sim.kills], ['CHAÎNE', `x${sim.bestChain}`], ['FRÔLEMENTS', sim.grazes], ['CLUTCHS', sim.clutches], ['TEMPS', `${sim.t.toFixed(1)}s`]];
  const cw = 140, x0 = W / 2 - (stats.length * cw) / 2 + cw / 2;
  stats.forEach(([k, v], i) => { txt(ctx, String(v), x0 + i * cw, 320, 26, PAL.cyan); txt(ctx, k, x0 + i * cw, 348, 11, GREY, 'center', 600); });
  txt(ctx, `run n°${result.n}  ·  tué par ${KILLER[ui.by] || '?'}`, W / 2, 385, 14, PAL.red, 'center', 600);
  if (ready) { ctx.globalAlpha = blink(t); txt(ctx, ui.touch ? 'TOUCHE POUR REJOUER' : 'R  OU  CLIC  =  REJOUER', W / 2, 440, 26, PAL.yellow); ctx.globalAlpha = 1; }
  if (!ui.touch) txt(ctx, ui.copied ? 'journal copié' : 'L = copier le journal des runs', W / 2, 490, 12, GREY, 'center', 600);
}
