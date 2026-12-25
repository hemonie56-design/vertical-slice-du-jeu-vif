// Écrans et HUD. Ne lit que des valeurs déjà calculées ; aucune règle de jeu ici.
// Chaque écran déclare ses boutons en les dessinant ; hit(pos) dit lequel est sous le pointeur.
import { CFG } from '../engine/config.js';
import { upgrade } from '../engine/upgrades.js';
import { PERMS, PASS, SKINS, SHOP_SKINS, MISSIONS, MISSION_REWARD, permLevel, permCost, passInfo, claimable } from '../engine/meta.js';
import { PAL, FONT } from '../render/palette.js';
import { SPRITES } from '../render/sprites.js';
import { LEVELS, level, levelUnlocked } from '../engine/levels.js';
import { tr, getLang, LANG_NAMES } from './i18n.js';

const { W, H } = CFG;
const GREY = '#8a90b8', PANEL = '#141833';
const KILLER = { chaser: 'un chasseur', charger: 'un chargeur', shooter: 'un tireur', bullet: 'une balle' };
export const SOUND_ZONE = { x: W - 130, y: 0, w: 130, h: 50 };
export const inSoundZone = (p) => !!p && p.x >= SOUND_ZONE.x && p.y <= SOUND_ZONE.h;

const buttons = [];
export const beginUi = () => { buttons.length = 0; };
export function hit(p) {
  if (!p) return null;
  for (let i = buttons.length - 1; i >= 0; i--) { const b = buttons[i]; if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) return b.id; }
  return null;
}

function txt(ctx, s, x, y, size, color, align = 'center', weight = 800) {
  ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(s, x, y);
}
function button(ctx, id, label, x, y, w, h, { color = PAL.white, fill = PANEL, size = 16, enabled = true } = {}) {
  ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = enabled ? color : PAL.ink; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  ctx.font = `800 ${size}px ${FONT}`; const tw = ctx.measureText(label).width; // un libellé traduit plus long rétrécit pour tenir dans le bouton
  txt(ctx, label, x + w / 2, y + h / 2 + 1, tw > w - 14 ? Math.floor(size * (w - 14) / tw) : size, enabled ? color : GREY);
  if (enabled) buttons.push({ id, x, y, w, h });
}
const blink = (t) => 0.8 + 0.2 * Math.sin(t * 6);
const veil = (ctx, a) => { ctx.fillStyle = `rgba(11,13,26,${a})`; ctx.fillRect(0, 0, W, H); };
function corner(ctx, ui) {
  txt(ctx, tr(ui.muted ? 'SON : NON' : 'SON : OUI'), W - 20, 24, 14, ui.muted ? PAL.red : GREY, 'right');
  const tag = [ui.variant !== 'A' ? `VARIANTE ${ui.variant}` : '', ui.relative ? 'TACTILE RELATIF' : ''].filter(Boolean).join('  ·  ');
  if (tag) txt(ctx, tag, 20, 50, 12, PAL.yellow, 'left');
}
const wallet = (ctx, meta) => txt(ctx, `◆ ${meta.shards}`, 20, 24, 18, PAL.yellow, 'left');
const rewardLabel = (r) => (r.shards ? `◆${r.shards}` : tr(SKINS[r.skin].name));
// Dessine un skin tel qu'il apparaît en jeu, agrandi.
function skinIcon(ctx, id, x, y, scale = 1.6, alpha = 1) {
  const k = SKINS[id];
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.globalAlpha = alpha;
  SPRITES.player(ctx, 9, true, k.color, k.shape); ctx.restore();
}

export function drawHud(ctx, sim, best, ui) {
  txt(ctx, String(sim.score), 20, 28, 30, PAL.white, 'left', 900);
  const cards = Object.entries(sim.taken).map(([id, n]) => tr(upgrade(id).name) + (n > 1 ? `×${n}` : '')).join('  ');
  if (cards) txt(ctx, cards, 20, 54, 11, GREY, 'left', 600);
  txt(ctx, tr('RECORD {n}', { n: Math.max(best, sim.score) }), W - 20, 24, 14, sim.score > best && best > 0 ? PAL.yellow : GREY, 'right');
  txt(ctx, `${sim.t.toFixed(1)}s${ui.muted ? '  ·  ' + tr('SON : NON') : ''}`, W - 20, 44, 14, GREY, 'right');
  if (sim.t < 6) { ctx.globalAlpha = Math.min(1, 6 - sim.t); txt(ctx, ui.touch ? tr('FRÔLE LE ROUGE  ·  TOUCHE = DASH QUI TUE') : tr('FRÔLE LE ROUGE  ·  CLIC = DASH QUI TUE'), W / 2, 78, 15, PAL.white); ctx.globalAlpha = 1; }
  if (sim.lv.id !== 'arene') txt(ctx, tr(level(sim.lv.id).name), W / 2, 20, 12, GREY);
  if (ui.resume > 0) txt(ctx, tr('PRÊT'), W / 2, 120, 30, PAL.yellow, 'center', 900);
}

// Choix de carte pendant la run.
export function drawChoice(ctx, sim, ui) {
  veil(ctx, 0.8);
  txt(ctx, tr('VAGUE EN APPROCHE  ·  CHOISIS UNE CARTE'), W / 2, 90, 20, PAL.yellow);
  const n = sim.choice.length, cw = 190, gap = 20, x0 = W / 2 - (n * cw + (n - 1) * gap) / 2;
  sim.choice.forEach((id, i) => {
    const u = upgrade(id), x = x0 + i * (cw + gap), y = 140, lvl = sim.taken[id] || 0;
    button(ctx, `card${i}`, '', x, y, cw, 230, { color: id === 'pacte' ? PAL.red : PAL.cyan });
    txt(ctx, tr(u.name), x + cw / 2, y + 44, 22, id === 'pacte' ? PAL.red : PAL.cyan, 'center', 900);
    u.desc.forEach((l, k) => txt(ctx, tr(l), x + cw / 2, y + 100 + k * 22, 13, PAL.white, 'center', 600));
    txt(ctx, u.max > 1 ? tr('niveau {a} / {b}', { a: lvl + 1, b: u.max }) : tr('unique'), x + cw / 2, y + 172, 12, GREY, 'center', 600);
    if (!ui.touch) txt(ctx, `[ ${i + 1} ]`, x + cw / 2, y + 204, 14, PAL.yellow);
  });
  button(ctx, 'quit', tr('MENU (abandonner la partie)'), W / 2 - 130, 470, 260, 36, { color: GREY, size: 12 });
  if (sim.rerolls > 0) button(ctx, 'reroll', tr('RELANCER LES CARTES ({n})', { n: sim.rerolls }), W / 2 - 160, 400, 320, 44, { color: PAL.yellow, size: 14 });
}

// Missions du jour : libellé, barre de progression, récompense.
function missionPanel(ctx, list, x, y) {
  if (!list.length) return;
  const w = 268, h = 34 + list.length * 40;
  ctx.fillStyle = 'rgba(20,24,51,0.92)'; ctx.fillRect(x, y, w, h);
  txt(ctx, tr('MISSIONS DU JOUR'), x + 12, y + 17, 12, PAL.yellow, 'left');
  txt(ctx, `◆${MISSION_REWARD.shards} + ${MISSION_REWARD.xp} XP`, x + w - 12, y + 17, 11, GREY, 'right', 600);
  list.forEach((m, i) => {
    const def = MISSIONS.find((d) => d.id === m.id), yy = y + 34 + i * 40;
    txt(ctx, tr(def.label), x + 12, yy + 10, 12, m.done ? PAL.cyan : PAL.white, 'left', 600);
    txt(ctx, m.done ? tr('FAIT') : `${m.progress}/${def.target}`, x + w - 12, yy + 10, 12, m.done ? PAL.cyan : GREY, 'right');
    ctx.fillStyle = PAL.ink; ctx.fillRect(x + 12, yy + 22, w - 24, 5);
    ctx.fillStyle = PAL.cyan; ctx.fillRect(x + 12, yy + 22, (w - 24) * (m.progress / def.target), 5);
  });
}
// Choix du niveau : record de chacun, ou ce qu'il faut pour le débloquer.
function levelPanel(ctx, meta, x, y) {
  const w = 268, h = 34 + LEVELS.length * 34;
  ctx.fillStyle = 'rgba(20,24,51,0.92)'; ctx.fillRect(x, y, w, h);
  txt(ctx, tr('NIVEAU'), x + 12, y + 17, 12, PAL.yellow, 'left');
  txt(ctx, tr(level(meta.level).desc), x + w - 12, y + 17, 10, GREY, 'right', 600);
  LEVELS.forEach((l, i) => {
    const yy = y + 30 + i * 34, open = levelUnlocked(meta, l.id), on = meta.level === l.id;
    if (on) { ctx.strokeStyle = PAL.cyan; ctx.lineWidth = 2; ctx.strokeRect(x + 7, yy + 1, w - 14, 30); }
    txt(ctx, tr(l.name), x + 18, yy + 16, 14, on ? PAL.cyan : open ? PAL.white : GREY, 'left');
    txt(ctx, open ? tr('record {n}', { n: meta.levelBest[l.id] || 0 }) : tr('{n} pts en {l}', { n: l.unlock.score, l: tr(level(l.unlock.level).name) }), x + w - 18, yy + 16, 11, open ? GREY : PAL.red, 'right', 600);
    if (open) buttons.push({ id: `level:${l.id}`, x: x + 6, y: yy, w: w - 12, h: 32 });
  });
}
function passBar(ctx, info, x, y, w) {
  ctx.fillStyle = PAL.ink; ctx.fillRect(x, y, w, 8);
  ctx.fillStyle = PAL.cyan; ctx.fillRect(x, y, w * (info.max ? 1 : info.into / info.need), 8);
}

export function drawTitle(ctx, t, save, ui) {
  if (ui.art) { ctx.drawImage(ui.art, 0, 0, W, H); veil(ctx, 0.66); } else veil(ctx, 0.82); corner(ctx, ui); wallet(ctx, save.meta);
  txt(ctx, 'VIF', W / 2, 130, 120, PAL.white, 'center', 900);
  ctx.fillStyle = PAL.red; ctx.fillRect(W / 2 - 120, 192, 240, 5);
  txt(ctx, tr('FRÔLE LA MORT. DASHE À TRAVERS.'), W / 2, 226, 18, PAL.cyan);
  if (ui.daily.available) button(ctx, 'daily', tr('BONUS DU JOUR {d}/7  ·  +{r} ◆  ·  RÉCUPÉRER', { d: ui.daily.day, r: ui.daily.reward }), W / 2 - 230, 258, 460, 44, { color: PAL.yellow, size: 15 });
  else txt(ctx, tr('bonus du jour récupéré  ·  série : jour {d}/7  ·  reviens demain', { d: ui.daily.day }), W / 2, 280, 13, GREY, 'center', 600);
  ctx.globalAlpha = blink(t);
  button(ctx, 'play', ui.portrait ? tr('TOURNE TON TÉLÉPHONE') : tr('JOUER'), W / 2 - 170, 322, 340, 70, { color: PAL.yellow, size: 30 });
  ctx.globalAlpha = 1;
  const waiting = claimable(save.meta).length, bw = ui.board ? 108 : 162; // trois boutons quand le classement est disponible
  button(ctx, 'shop', tr('ATELIER'), W / 2 - 170, 410, bw, 46, { color: PAL.cyan });
  button(ctx, 'pass', waiting ? tr('PASS  ·  {n} À PRENDRE', { n: waiting }) : tr('PASS  ·  {a}/{b}', { a: passInfo(save.meta).tier, b: PASS.tiers.length }), W / 2 - 170 + bw + 8, 410, bw, 46, { color: waiting ? PAL.yellow : PAL.cyan, size: waiting ? 13 : 16 });
  if (ui.board) button(ctx, 'board', tr('CLASSEMENT'), W / 2 + 62, 410, 108, 46, { color: PAL.cyan });
  missionPanel(ctx, ui.missions, 24, 316);
  levelPanel(ctx, save.meta, W - 24 - 268, 316);
  button(ctx, 'lang', LANG_NAMES[getLang()], W - 250, 9, 104, 30, { color: GREY, size: 12 });
  if (ui.install === 'prompt') button(ctx, 'install', tr('INSTALLER SUR CET APPAREIL'), W / 2 - 170, 468, 340, 34, { color: PAL.white, size: 13 });
  else if (ui.install === 'ios') txt(ctx, tr('pour installer : bouton Partager, puis « Sur l\'écran d\'accueil »'), W / 2, 486, 13, PAL.white, 'center', 600);
  else txt(ctx, ui.touch ? (ui.relative ? tr('glisse n\'importe où = pousser la visée   ·   tap = dash') : tr('glisse = bouger   ·   touche = dash')) : tr('souris = bouger   ·   clic / espace = dash   ·   M = son'), W / 2, 486, 13, GREY, 'center', 600);
  if (save.runs > 0) txt(ctx, tr('record {b}   ·   {n} runs', { b: save.best, n: save.runs }), W / 2, 510, 13, GREY, 'center', 600);
}

export function drawShop(ctx, save, ui) {
  const meta = save.meta;
  veil(ctx, 0.92); corner(ctx, ui); wallet(ctx, meta);
  txt(ctx, tr('ATELIER'), W / 2, 44, 34, PAL.white, 'center', 900);
  txt(ctx, tr('améliorations permanentes, payées en éclats gagnés en jouant'), W / 2, 76, 13, GREY, 'center', 600);
  PERMS.forEach((p, i) => {
    const y = 100 + i * 58, lvl = permLevel(meta, p.id), cost = permCost(meta, p.id);
    ctx.fillStyle = PANEL; ctx.fillRect(110, y, 740, 52);
    txt(ctx, tr(p.name), 130, y + 18, 17, PAL.cyan, 'left', 900);
    txt(ctx, tr(p.desc), 130, y + 38, 12, PAL.white, 'left', 600);
    for (let k = 0; k < p.costs.length; k++) { ctx.fillStyle = k < lvl ? PAL.cyan : PAL.ink; ctx.fillRect(560 + k * 22, y + 20, 16, 12); }
    if (cost === null) txt(ctx, tr('MAX'), 760, y + 26, 16, GREY);
    else button(ctx, `buy:${p.id}`, `${cost} ◆`, 680, y + 8, 160, 36, { color: PAL.yellow, enabled: meta.shards >= cost });
  });
  txt(ctx, tr('SKINS'), 110, 418, 14, GREY, 'left');
  SHOP_SKINS.forEach((id, i) => {
    const k = SKINS[id], x = 178 + i * 75, own = meta.skins.includes(id), focus = id === ui.skinFocus;
    ctx.fillStyle = PANEL; ctx.fillRect(x, 394, 66, 50);
    ctx.strokeStyle = id === meta.skin ? PAL.white : focus ? PAL.yellow : PAL.ink; ctx.lineWidth = id === meta.skin || focus ? 3 : 2; ctx.strokeRect(x + 1, 395, 64, 48);
    skinIcon(ctx, id, x + 31, 412, 1.5, own ? 1 : 0.35);
    const how = own ? tr(k.name) : k.how.cost ? `${k.how.cost} ◆` : k.how.pass ? tr('PASS {n}', { n: k.how.pass }) : tr(k.how.label);
    txt(ctx, how, x + 33, 435, 9, own ? PAL.white : GREY, 'center', 700);
    buttons.push({ id: `skin:${id}`, x, y: 394, w: 66, h: 50 });
  });
  // Fiche du skin regardé : son style de jeu, et comment l'obtenir s'il manque.
  const f = SKINS[ui.skinFocus] || SKINS[meta.skin], fid = SKINS[ui.skinFocus] ? ui.skinFocus : meta.skin, owned = meta.skins.includes(fid);
  const need = owned ? '' : f.how.cost ? '' : f.how.pass ? tr('  ·  à gagner au palier {n} du pass', { n: f.how.pass }) : tr('  ·  à gagner : {f}', { f: tr(f.how.feat) });
  const buyable = !owned && f.how.cost;
  txt(ctx, `${tr(f.name)} : ${tr(f.perk ? f.perk.text : 'aucun effet, le style de référence')}${need}`, buyable ? W / 2 - 90 : W / 2, 464, 12, owned ? PAL.white : GREY, 'center', 600);
  if (buyable) button(ctx, `buyskin:${fid}`, tr('ACHETER {n} ◆', { n: f.how.cost }), W / 2 + 200, 450, 170, 28, { color: PAL.yellow, size: 12, enabled: meta.shards >= f.how.cost });
  button(ctx, 'back', tr('RETOUR'), W / 2 - 100, 488, 200, 40);
}

export function drawPass(ctx, save, ui) {
  const meta = save.meta, info = passInfo(meta), n = PASS.tiers.length, open = claimable(meta);
  veil(ctx, 0.92); corner(ctx, ui); wallet(ctx, meta);
  txt(ctx, tr('PASS  ·  SAISON {n}', { n: PASS.season }), W / 2, 44, 34, PAL.white, 'center', 900);
  txt(ctx, info.max ? tr('pass terminé, bravo') : tr('palier {t}/{n}  ·  encore {x} XP avant le palier {u}  ·  jouer et finir des missions rapporte de l\'XP', { t: info.tier, n, x: info.need - info.into, u: info.tier + 1 }), W / 2, 78, 13, GREY, 'center', 600);
  const x0 = 60, cw = (W - 120) / n;
  ctx.fillStyle = PAL.ink; ctx.fillRect(x0, 104, W - 120, 8);
  ctx.fillStyle = PAL.cyan; ctx.fillRect(x0, 104, cw * (info.tier + (info.max ? 0 : info.into / info.need)), 8);
  txt(ctx, tr('GRATUIT'), x0, 136, 12, PAL.cyan, 'left');
  txt(ctx, tr('PREMIUM  ·  pas encore en vente'), x0, 286, 12, GREY, 'left');
  PASS.tiers.forEach((t, i) => {
    const x = x0 + i * cw, reached = i < info.tier, take = open.includes(i + 1);
    txt(ctx, String(i + 1), x + cw / 2, 124, 11, reached ? PAL.cyan : GREY);
    ctx.fillStyle = PANEL; ctx.fillRect(x + 4, 150, cw - 8, 110);
    ctx.strokeStyle = take ? PAL.yellow : reached ? PAL.cyan : PAL.ink; ctx.lineWidth = take ? 3 : 2; ctx.strokeRect(x + 5, 151, cw - 10, 108);
    if (t.free.skin) skinIcon(ctx, t.free.skin, x + cw / 2 - 3, 176, 1.5, reached ? 1 : 0.6);
    txt(ctx, rewardLabel(t.free), x + cw / 2, t.free.skin ? 202 : 184, 13, reached ? PAL.white : GREY);
    if (take) button(ctx, `claim:${i + 1}`, tr('PRENDRE'), x + 8, 224, cw - 16, 30, { color: PAL.yellow, size: 11 });
    else txt(ctx, reached ? tr('obtenu') : `${PASS.cost[i]} XP`, x + cw / 2, 240, 10, reached ? PAL.cyan : GREY, 'center', 600);
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = PANEL; ctx.fillRect(x + 4, 300, cw - 8, 110);
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2; ctx.strokeRect(x + 5, 301, cw - 10, 108);
    if (t.premium.skin) skinIcon(ctx, t.premium.skin, x + cw / 2 - 3, 334, 1.5);
    txt(ctx, rewardLabel(t.premium), x + cw / 2, t.premium.skin ? 364 : 346, 13, GREY);
    ctx.globalAlpha = 1;
  });
  if (open.length) txt(ctx, tr('touche PRENDRE pour récupérer tes récompenses'), W / 2, 440, 14, PAL.yellow);
  button(ctx, 'back', tr('RETOUR'), W / 2 - 100, 480, 200, 44);
}

// Classement mondial : les meilleurs du jour et de toujours pour un niveau, et la place du joueur.
export function drawBoard(ctx, board, ui) {
  veil(ctx, 0.94); corner(ctx, ui);
  txt(ctx, tr('CLASSEMENT MONDIAL'), W / 2, 40, 30, PAL.white, 'center', 900);
  LEVELS.forEach((l, i) => button(ctx, `board:${l.id}`, tr(l.name), W / 2 - 322 + i * 164, 66, 152, 32, { color: l.id === board.level ? PAL.yellow : GREY, size: 13 }));
  const d = board.data, me = d && d.me;
  if (!d) txt(ctx, board.status === 'loading' ? tr('chargement…') : board.status === 'update' ? tr('ferme et rouvre le jeu pour le mettre à jour, puis reviens') : tr('classement indisponible pour le moment'), W / 2, 260, 15, GREY, 'center', 600);
  else [[tr('AUJOURD\'HUI'), d.today, me && me.today], [tr('DEPUIS TOUJOURS'), d.all, me && me.all]].forEach(([title, rows, mine], c) => {
    const x = 70 + c * 430, w = 390;
    txt(ctx, title, x, 128, 14, PAL.yellow, 'left');
    if (!rows.length) txt(ctx, tr('personne encore : sois le premier'), x + w / 2, 200, 13, GREY, 'center', 600);
    rows.slice(0, 10).forEach((r, i) => {
      const y = 158 + i * 26, own = me && r.name === me.name && mine && r.score === mine.score;
      if (own) { ctx.fillStyle = PANEL; ctx.fillRect(x - 8, y - 12, w + 16, 24); }
      txt(ctx, String(i + 1), x + 18, y, 13, i < 3 ? PAL.yellow : GREY, 'right');
      if (SKINS[r.skin]) skinIcon(ctx, r.skin, x + 40, y, 0.8);
      txt(ctx, r.name, x + 62, y, 14, own ? PAL.cyan : PAL.white, 'left', 700);
      txt(ctx, String(r.score), x + w, y, 14, own ? PAL.cyan : PAL.white, 'right');
    });
    txt(ctx, mine ? tr('toi : {name}  ·  n°{r}  ·  {s}', { name: me.name, r: mine.rank, s: mine.score }) : tr('pas encore de score ici'), x, 436, 13, mine ? PAL.cyan : GREY, 'left', 600);
  });
  button(ctx, 'back', tr('RETOUR'), W / 2 - 100, 480, 200, 44);
}

export function drawOver(ctx, t, sim, result, ready, ui) {
  veil(ctx, 0.76); corner(ctx, ui); wallet(ctx, ui.meta);
  txt(ctx, String(sim.score), W / 2, 130, 110, result.record ? PAL.yellow : PAL.white, 'center', 900);
  txt(ctx, result.record ? tr('NOUVEAU RECORD') : sim.score === result.best ? tr('record égalé : {n}', { n: result.best }) : tr('record {l} : {b}  ·  il te manquait {d}', { l: tr(level(sim.lv.id).name), b: result.best, d: result.best - sim.score }), W / 2, 206, 18, result.record ? PAL.yellow : GREY);
  const stats = [[tr('MULT MAX'), `x${sim.maxMult}`], [tr('KILLS'), sim.kills], [tr('CHAÎNE'), `x${sim.bestChain}`], [tr('FRÔLEMENTS'), sim.grazes], [tr('CLUTCHS'), sim.clutches], [tr('TEMPS'), `${sim.t.toFixed(1)}s`]];
  const cw = 140, x0 = W / 2 - (stats.length * cw) / 2 + cw / 2;
  stats.forEach(([k, v], i) => { txt(ctx, String(v), x0 + i * cw, 262, 24, PAL.cyan); txt(ctx, k, x0 + i * cw, 288, 11, GREY, 'center', 600); });
  txt(ctx, tr('run n°{n}  ·  skin {s}  ·  tué par {k}', { n: result.n, s: tr(SKINS[sim.skin] ? SKINS[sim.skin].name : 'VIF'), k: KILLER[ui.by] ? tr(KILLER[ui.by]) : '?' }), W / 2, 322, 13, PAL.red, 'center', 600);
  const r = result.reward, pi = r.pass;
  txt(ctx, `+${r.shards} ◆   ·   +${r.xp} XP`, W / 2, 350, 16, PAL.yellow);
  passBar(ctx, pi, W / 2 - 200, 368, 400);
  txt(ctx, pi.max ? tr('pass terminé') : r.tierUp ? tr('PALIER {t} ATTEINT  ·  récompense à prendre dans le pass', { t: pi.tier }) : tr('pass : encore {x} XP avant le palier {u}', { x: pi.need - pi.into, u: pi.tier + 1 }), W / 2, 390, 13, r.tierUp ? PAL.yellow : GREY, 'center', 600);
  if (ui.rank && ui.rank.today) txt(ctx, tr('MONDIAL AUJOURD\'HUI : n°{r}  ·  {name}', { r: ui.rank.today.rank, name: ui.rank.name }), W / 2, 232, 13, PAL.cyan);
  const news = [...(result.newLevels || []).map((n) => tr('NIVEAU DÉBLOQUÉ : {n}', { n: tr(n) })), ...(r.newSkins || []).map((n) => tr('SKIN GAGNÉ : {n}', { n: tr(n) })), ...r.missionsDone.map((n) => tr('MISSION RÉUSSIE : {n}', { n: tr(n) }))];
  if (news.length) txt(ctx, news.join('   ·   '), W / 2, 410, 13, PAL.cyan);
  if (ready) {
    ctx.globalAlpha = blink(t); txt(ctx, ui.touch ? tr('TOUCHE POUR REJOUER') : tr('R  OU  CLIC  =  REJOUER'), W / 2, 440, 24, PAL.yellow); ctx.globalAlpha = 1;
    const nb = ui.board ? 4 : 3, bw = ui.board ? 124 : 162, bx = (i) => W / 2 - (nb * bw + (nb - 1) * 12) / 2 + i * (bw + 12);
    button(ctx, 'menu', tr('MENU'), bx(0), 468, bw, 40, { size: 14 });
    button(ctx, 'shop', tr('ATELIER'), bx(1), 468, bw, 40, { color: PAL.cyan, size: 14 });
    button(ctx, 'pass', r.toClaim ? tr('PASS  ·  {n} À PRENDRE', { n: r.toClaim }) : tr('PASS'), bx(2), 468, bw, 40, { color: r.toClaim ? PAL.yellow : PAL.cyan, size: r.toClaim ? 12 : 14 });
    if (ui.board) button(ctx, 'board', tr('CLASSEMENT'), bx(3), 468, bw, 40, { color: PAL.cyan, size: 14 });
  }
  if (!ui.touch) txt(ctx, ui.copied ? tr('journal copié') : tr('L = copier le journal'), W - 20, H - 26, 11, GREY, 'right', 600);
}
