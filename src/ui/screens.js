// Écrans et HUD. Ne lit que des valeurs déjà calculées ; aucune règle de jeu ici.
// Chaque écran déclare ses boutons en les dessinant ; hit(pos) dit lequel est sous le pointeur.
// Repère : 960 x 540. Sur un téléphone, 40 px d'ici font environ 27 px réels : cibles de 48 et textes de 14 au minimum.
import { CFG } from '../engine/config.js';
import { upgrade } from '../engine/upgrades.js';
import { PERMS, PASS, SKINS, SHOP_SKINS, TRAILS, MISSIONS, ACHIEVEMENTS, CHALLENGE, MASTERY, permLevel, permCost, passInfo, claimable, masteryLevel, achieved } from '../engine/meta.js';
import { PAL, FONT } from '../render/palette.js';
import { SPRITES } from '../render/sprites.js';
import { LEVELS, DIFFS, level, diff, levelUnlocked, diffUnlocked, recordKey } from '../engine/levels.js';
import { TUTO } from '../engine/tuto.js';
import { PAD } from '../platform/input.js';
import { tr, getLang, LANG_NAMES } from './i18n.js';

const { W, H } = CFG, MID = W / 2;
const GREY = '#9aa1c9', PANEL = '#141833', GLASS = 'rgba(20,24,51,0.92)';
const KILLER = { chaser: 'un chasseur', charger: 'un chargeur', shooter: 'un tireur', bullet: 'une balle', boss: 'le Colosse' };

const buttons = [];
export const beginUi = () => { buttons.length = 0; };
export function hit(p) {
  if (!p) return null;
  for (let i = buttons.length - 1; i >= 0; i--) { const b = buttons[i]; if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) return b.id; }
  return null;
}
const zone = (id, x, y, w, h) => buttons.push({ id, x, y, w, h });

// maxW : le texte rétrécit pour tenir dans cette largeur (les traductions n'ont pas toutes la même longueur).
function txt(ctx, s, x, y, size, color, align = 'center', weight = 800, maxW = 0) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  if (maxW) { const w = ctx.measureText(s).width; if (w > maxW) ctx.font = `${weight} ${Math.floor(size * maxW / w)}px ${FONT}`; }
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(s, x, y);
}
const rect = (ctx, x, y, w, h, fill) => { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); };
const frame = (ctx, x, y, w, h, color, lw = 2) => { ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.strokeRect(x + lw / 2, y + lw / 2, w - lw, h - lw); };
function button(ctx, id, label, x, y, w, h, { color = PAL.white, fill = PANEL, size = 16, enabled = true, solid = false, sub = '', lw = 2 } = {}) {
  rect(ctx, x, y, w, h, solid ? color : fill);
  frame(ctx, x, y, w, h, enabled ? color : PAL.ink, lw);
  const c = solid ? PAL.bg : enabled ? color : GREY;
  txt(ctx, label, x + w / 2, y + (sub ? h * 0.38 : h / 2 + 1), size, c, 'center', solid ? 900 : 800, w - 14);
  if (sub) txt(ctx, sub, x + w / 2, y + h * 0.74, Math.max(14, size * 0.44), solid ? PAL.bg : GREY, 'center', 700, w - 14);
  if (enabled) zone(id, x, y, w, h);
}
const bar = (ctx, x, y, w, h, k, color = PAL.cyan) => { rect(ctx, x, y, w, h, PAL.ink); rect(ctx, x, y, w * Math.max(0, Math.min(1, k)), h, color); };
const blink = (t) => 0.8 + 0.2 * Math.sin(t * 6);
const veil = (ctx, a) => rect(ctx, 0, 0, W, H, `rgba(11,13,26,${a})`);
const wallet = (ctx, meta) => txt(ctx, `◆ ${meta.shards}`, 20, 32, 20, PAL.yellow, 'left');
const rewardLabel = (r) => (r.shards ? `◆${r.shards}` : tr(SKINS[r.skin].name));
const heading = (ctx, s) => txt(ctx, s, MID, 40, 32, PAL.white, 'center', 900, 560);
// Dessine un skin tel qu'il apparaît en jeu, agrandi.
function skinIcon(ctx, id, x, y, scale = 1.6, alpha = 1) {
  const k = SKINS[id];
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.globalAlpha = alpha;
  SPRITES.player(ctx, 9, true, k.color, k.shape); ctx.restore();
}

// ---------- En jeu ----------
export function drawHud(ctx, sim, best, ui) {
  txt(ctx, String(sim.score), 20, 28, 30, PAL.white, 'left', 900);
  const cards = Object.entries(sim.taken).map(([id, n]) => tr(upgrade(id).name) + (n > 1 ? `×${n}` : '')).join('  ');
  if (cards) txt(ctx, cards, 20, 56, 14, GREY, 'left', 600, 420);
  button(ctx, 'pause', '', W - 62, 6, 56, 48, { color: PAL.ink, fill: 'rgba(20,24,51,0.5)' });
  rect(ctx, W - 42, 20, 6, 20, GREY); rect(ctx, W - 32, 20, 6, 20, GREY);
  txt(ctx, tr('RECORD {n}', { n: Math.max(best, sim.score) }), W - 74, 22, 14, sim.score > best && best > 0 ? PAL.yellow : GREY, 'right');
  txt(ctx, `${sim.t.toFixed(1)}s${ui.muted ? '  ·  ' + tr('SON : NON') : ''}`, W - 74, 44, 14, GREY, 'right');
  const b = sim.boss;
  if (b) {
    txt(ctx, tr('LE COLOSSE'), MID, 18, 16, PAL.red, 'center', 900);
    const w = 300 / b.maxHp; for (let i = 0; i < b.maxHp; i++) rect(ctx, MID - 150 + i * w + 2, 32, w - 4, 12, i < b.hp ? PAL.red : PAL.ink);
    if (sim.bossN === 1 && b.hp === b.maxHp) txt(ctx, tr('Dashe à travers pour le blesser'), MID, 66, 18, PAL.white);
  } else if (ui.defi) txt(ctx, tr('DÉFI DU JOUR'), MID, 20, 14, PAL.cyan);
  else if (sim.lv.id !== 'arene' || sim.df.id !== 'nor') txt(ctx, `${tr(sim.lv.name)}  ·  ${tr(sim.df.name)}`, MID, 20, 14, GREY);
  if (ui.resume > 0 && !ui.grip) txt(ctx, tr('PRÊT'), MID, 120, 30, PAL.yellow, 'center', 900);
}

// Manette à l'écran : joystick à gauche, DASH à droite (l'anneau se remplit pendant la recharge).
export function drawPad(ctx, sim, pad) {
  const p = sim.player, ready = p.dashCd <= 0, on = pad.stickId !== null, ring = (x, y, r, c, a, lw, from = 0, to = Math.PI * 2) => { ctx.globalAlpha = a; ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(x, y, r, from, to); ctx.stroke(); };
  const disc = (x, y, r, c, a) => { ctx.globalAlpha = a; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
  disc(pad.bx, pad.by, PAD.r + 12, PAL.white, 0.06); ring(pad.bx, pad.by, PAD.r + 12, PAL.white, on ? 0.6 : 0.35, 3);
  disc(pad.bx + pad.kx * PAD.r, pad.by + pad.ky * PAD.r, 28, PAL.cyan, on ? 0.7 : 0.4);
  disc(PAD.dashX, PAD.dashY, PAD.dashR, PAL.yellow, ready ? 0.22 : 0.05); ring(PAD.dashX, PAD.dashY, PAD.dashR, PAL.yellow, ready ? 0.8 : 0.2, 3);
  if (!ready) ring(PAD.dashX, PAD.dashY, PAD.dashR, PAL.yellow, 0.8, 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, 1 - p.dashCd / CFG.player.dashCd));
  ctx.globalAlpha = ready ? 0.9 : 0.4; txt(ctx, 'DASH', PAD.dashX, PAD.dashY, 22, PAL.white, 'center', 900); ctx.globalAlpha = 1;
}
// Jeu figé en attendant le pouce : on montre où est le vaisseau.
export function drawGrip(ctx, sim, ui) {
  const p = sim.player, r = 34 + Math.sin(ui.now * 6) * 6;
  ctx.strokeStyle = PAL.yellow; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.stroke();
  txt(ctx, ui.pad ? tr('POUSSE LE JOYSTICK POUR REPRENDRE') : tr('POSE TON DOIGT POUR REPRENDRE'), MID, p.y > 200 && p.y < 330 ? 130 : 250, 28, PAL.yellow, 'center', 900, 900);
}

export function drawTuto(ctx, sim, ui) {
  const u = sim.tuto, y = 84;
  if (u.step === 0) {
    ctx.strokeStyle = PAL.yellow; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(TUTO.target.x, TUTO.target.y, TUTO.target.r + Math.sin(sim.t * 5) * 4, 0, Math.PI * 2); ctx.stroke();
    txt(ctx, ui.pad ? tr('Pousse le joystick : va dans le cercle') : ui.touch ? tr('Glisse ton doigt : va dans le cercle') : tr('Bouge la souris : va dans le cercle'), MID, y, 26, PAL.white);
  } else if (u.step === 1) {
    txt(ctx, tr('Laisse passer les balles tout près, sans les toucher'), MID, y, 24, PAL.white, 'center', 800, 900);
    txt(ctx, tr('Frôler fait monter tes points'), MID, y + 30, 18, PAL.cyan);
  } else if (u.step === 2) {
    txt(ctx, ui.pad ? tr('Va vers les ennemis, puis touche DASH') : ui.touch ? tr('Vise les ennemis, puis touche avec l\'autre pouce') : tr('Vise les ennemis, puis clique'), MID, y, 26, PAL.white, 'center', 800, 900);
    txt(ctx, tr('Le dash tue et te protège'), MID, y + 30, 18, PAL.cyan);
  } else txt(ctx, tr('TU ES PRÊT !'), MID, 200, 54, PAL.yellow, 'center', 900);
  for (let i = 0; i < 3; i++) rect(ctx, MID - 66 + i * 46, 36, 40, 8, i < u.step ? PAL.cyan : PAL.ink);
  if (!u.done) button(ctx, 'skip', tr('PASSER'), W - 168, 8, 160, 48, { color: GREY });
}

export function drawPause(ctx, ui) {
  veil(ctx, 0.8);
  if (ui.touch) button(ctx, 'stick', `${tr('MANETTE À L\'ÉCRAN')} : ${ui.opts.stick ? tr('OUI') : tr('NON')}`, MID - 180, 330, 360, 56, { color: PAL.cyan });
  txt(ctx, 'PAUSE', MID, 150, 54, PAL.white, 'center', 900);
  button(ctx, 'resume', tr('REPRENDRE'), MID - 180, 220, 360, 84, { color: PAL.yellow, solid: true, size: 30 });
  button(ctx, 'quit', ui.quitAsk ? tr('SÛR ? TOUCHE ENCORE POUR QUITTER') : tr('MENU (abandonner la partie)'), MID - 180, 330 + (ui.touch ? 72 : 0), 360, 56, { color: ui.quitAsk ? PAL.red : GREY });
}

// Choix de carte pendant la partie. ui.choiceReady : les touches sont ignorées un court instant, pour ne pas choisir en martelant le dash.
export function drawChoice(ctx, sim, ui) {
  veil(ctx, 0.8);
  txt(ctx, tr('CHOISIS UNE CARTE'), MID, 84, 24, PAL.yellow);
  const n = sim.choice.length, cw = 216, gap = 16, x0 = MID - (n * cw + (n - 1) * gap) / 2;
  ctx.globalAlpha = ui.choiceReady ? 1 : 0.5;
  sim.choice.forEach((id, i) => {
    const u = upgrade(id), x = x0 + i * (cw + gap), y = 120, lvl = sim.taken[id] || 0, c = u.risk ? PAL.red : PAL.cyan;
    button(ctx, `card${i}`, '', x, y, cw, 236, { color: c });
    txt(ctx, tr(u.name), x + cw / 2, y + 44, 24, c, 'center', 900, cw - 20);
    u.desc.forEach((l, k) => txt(ctx, tr(l), x + cw / 2, y + 100 + k * 24, 16, PAL.white, 'center', 600, cw - 16));
    txt(ctx, u.risk ? tr('RISQUE') : u.max > 1 ? tr('niveau {a} / {b}', { a: lvl + 1, b: u.max }) : tr('unique'), x + cw / 2, y + 178, 14, u.risk ? PAL.red : GREY, 'center', 700);
    if (!ui.touch) txt(ctx, `[ ${i + 1} ]`, x + cw / 2, y + 208, 14, PAL.yellow);
  });
  if (sim.rerolls > 0) button(ctx, 'reroll', tr('CHANGER LES CARTES ({n})', { n: sim.rerolls }), MID - 170, 376, 340, 50, { color: PAL.yellow });
  ctx.globalAlpha = 1;
  button(ctx, 'quit', ui.quitAsk ? tr('SÛR ? TOUCHE ENCORE POUR QUITTER') : tr('MENU (abandonner la partie)'), MID - 170, 456, 340, 48, { color: ui.quitAsk ? PAL.red : GREY, size: 14 });
}

// ---------- Accueil ----------
function missionPanel(ctx, list, x, y) {
  rect(ctx, x, y, 268, 248, GLASS);
  txt(ctx, tr('MISSIONS DU JOUR'), x + 12, y + 20, 15, PAL.yellow, 'left', 800, 170);
  txt(ctx, '◆40', x + 256, y + 20, 14, GREY, 'right', 700);
  list.forEach((m, i) => {
    const def = MISSIONS.find((d) => d.id === m.id), yy = y + 44 + i * 68;
    txt(ctx, tr(def.label), x + 12, yy + 16, 15, m.done ? PAL.cyan : PAL.white, 'left', 700, 244);
    txt(ctx, m.done ? `✓ ${tr('FAIT')}` : `${m.progress}/${def.target}`, x + 256, yy + 38, 14, m.done ? PAL.cyan : GREY, 'right');
    bar(ctx, x + 12, yy + 35, 160, 7, m.progress / def.target);
  });
}
function levelPanel(ctx, meta, x, y) {
  rect(ctx, x, y, 268, 248, GLASS);
  txt(ctx, tr('NIVEAU'), x + 12, y + 20, 15, PAL.yellow, 'left');
  LEVELS.forEach((l, i) => {
    const yy = y + 38 + i * 52, open = levelUnlocked(meta, l.id), on = meta.level === l.id;
    if (on) frame(ctx, x + 6, yy, 256, 50, PAL.cyan, 3);
    txt(ctx, (on ? '✓ ' : '') + tr(l.name), x + 18, yy + 17, 16, on ? PAL.cyan : open ? PAL.white : GREY, 'left', 800, 230);
    txt(ctx, open ? tr('record {n}', { n: meta.levelBest[recordKey(l.id, meta.diff)] || 0 }) : tr('{n} pts en {l}', { n: l.unlock.score, l: tr(level(l.unlock.level).name) }), x + 18, yy + 36, 14, open ? GREY : PAL.red, 'left', 600, 230);
    if (open) zone(`level:${l.id}`, x + 6, yy, 256, 50);
  });
}

export function drawTitle(ctx, t, save, ui) {
  const meta = save.meta, runs = save.runs;
  if (ui.art) { ctx.drawImage(ui.art, 0, 0, W, H); veil(ctx, 0.66); } else veil(ctx, 0.82);
  button(ctx, 'settings', tr('RÉGLAGES'), W - 168, 8, 152, 48, { color: GREY });
  // Première visite : un seul choix évident, le tutoriel.
  if (ui.first) {
    txt(ctx, 'VIF', MID, 120, 110, PAL.white, 'center', 900);
    txt(ctx, tr('FRÔLE LA MORT. DASHE À TRAVERS.'), MID, 204, 20, PAL.cyan);
    button(ctx, 'play', ui.portrait ? tr('TOURNE TON TÉLÉPHONE') : tr('JOUER'), 270, 250, 420, 120, { color: PAL.yellow, solid: true, size: 44 });
    button(ctx, 'lang', LANG_NAMES[getLang()], 330, 400, 300, 48, { color: GREY });
    return;
  }
  wallet(ctx, meta);
  txt(ctx, 'VIF', MID, 76, 88, PAL.white, 'center', 900);
  rect(ctx, MID - 90, 122, 180, 4, PAL.red);
  if (ui.daily.available) button(ctx, 'daily', tr('BONUS DU JOUR {d}/7  ·  +{r} ◆', { d: ui.daily.day, r: ui.daily.reward }), 300, 146, 360, 50, { color: PAL.yellow });
  else txt(ctx, tr('FRÔLE LA MORT. DASHE À TRAVERS.'), MID, 170, 18, PAL.cyan);
  const d = diff(meta.diff);
  ctx.globalAlpha = 0.92 + 0.08 * Math.sin(t * 4);
  button(ctx, 'play', ui.portrait ? tr('TOURNE TON TÉLÉPHONE') : tr('JOUER'), 300, 208, 360, 92, { color: PAL.yellow, solid: true, size: 36, sub: `${tr(level(meta.level).name)}  ·  ${tr(d.name)}` });
  ctx.globalAlpha = 1;
  DIFFS.forEach((x, i) => {
    const on = x.id === d.id, open = diffUnlocked(meta, x.id);
    button(ctx, `diff:${x.id}`, (on ? '✓ ' : '') + tr(x.name), 300 + i * 123, 312, 114, 48, { color: on ? PAL.cyan : GREY, size: 15, lw: on ? 4 : 2, enabled: open });
    if (!open) zone('diff:locked', 300 + i * 123, 312, 114, 48);
  });
  txt(ctx, ui.lockHint ? tr('Bats le Colosse ou survis 60 s') : tr(d.desc), MID, 378, 15, ui.lockHint ? PAL.red : GREY, 'center', 700, 370);
  missionPanel(ctx, ui.missions, 16, 208);
  const full = runs >= 3, wait = claimable(meta).length;
  if (full) {
    const c = ui.challenge, played = meta.challenge.day === c.day;
    button(ctx, 'defi', `${tr('DÉFI DU JOUR')}  ·  ${tr(level(c.level).name)}`, 300, 398, 360, 60, { color: PAL.cyan, size: 18,
      sub: played ? tr('ton meilleur : {n}', { n: meta.challenge.best }) : tr('la même partie pour tous  ·  +{n} ◆', { n: CHALLENGE.first.shards }) });
    levelPanel(ctx, meta, 676, 208);
  }
  const nav = [['shop', tr('ATELIER'), PAL.cyan]];
  if (full || wait) nav.push(['pass', wait ? tr('PASS  ·  {n} À PRENDRE', { n: wait }) : tr('PASS  ·  {a}/{b}', { a: passInfo(meta).tier, b: PASS.tiers.length }), wait ? PAL.yellow : PAL.cyan]);
  if (full) nav.push(['ach', tr('SUCCÈS  ·  {a}/{b}', { a: ACHIEVEMENTS.filter((a) => achieved(meta, a)).length, b: ACHIEVEMENTS.length }), PAL.cyan]);
  if (full && ui.board) nav.push(['board', tr('CLASSEMENT'), PAL.cyan]);
  const nw = (928 - (nav.length - 1) * 8) / nav.length;
  nav.forEach(([id, label, color], i) => button(ctx, id, label, 16 + i * (nw + 8), 476, nw, 52, { color, size: 17 }));
}

// ---------- Réglages et succès ----------
export function drawSettings(ctx, ui) {
  veil(ctx, 0.94); heading(ctx, tr('RÉGLAGES'));
  const o = ui.opts, yes = (v) => (v ? tr('OUI') : tr('NON'));
  const rows = [['snd', tr('SON'), yes(!ui.muted), ''], ['shake', tr('SECOUSSES'), yes(o.shake), tr('L\'écran bouge lors des chocs')],
    ['lang', tr('LANGUE'), LANG_NAMES[getLang()], ''], ['flash', tr('FLASHS'), yes(o.flash), tr('Coupe-les si la lumière te gêne')],
    ['contrast', tr('CONTRASTE RENFORCÉ'), yes(o.contrast), tr('Ennemis et balles plus visibles')], ['tuto', tr('REFAIRE LE TUTORIEL'), '▶', '']];
  if (ui.touch) rows.unshift(['stick', tr('MANETTE À L\'ÉCRAN'), yes(o.stick), tr('Joystick à gauche, dash à droite')]);
  if (ui.canVibrate) rows.push(['vibrate', tr('VIBRATIONS'), yes(o.vibrate), '']);
  if (ui.install === 'prompt') rows.push(['install', tr('INSTALLER SUR CET APPAREIL'), '▶', '']);
  rows.forEach(([id, name, val, sub], i) => {
    const x = i % 2 ? 488 : 24, y = 74 + Math.floor(i / 2) * 76;
    rect(ctx, x, y, 448, 68, PANEL); frame(ctx, x, y, 448, 68, PAL.ink);
    txt(ctx, name, x + 16, y + (sub ? 24 : 34), 18, PAL.white, 'left', 800, 300);
    if (sub) txt(ctx, sub, x + 16, y + 48, 14, GREY, 'left', 600, 320);
    txt(ctx, val, x + 432, y + 34, 18, val === tr('NON') ? GREY : PAL.cyan, 'right');
    zone(`opt:${id}`, x, y, 448, 68);
  });
  if (ui.install === 'ios') txt(ctx, tr('pour installer : bouton Partager, puis « Sur l\'écran d\'accueil »'), MID, 436, 15, PAL.white, 'center', 600, 900);
  button(ctx, 'back', tr('RETOUR'), 360, 468, 240, 54);
}

export function drawAch(ctx, save) {
  const meta = save.meta, done = ACHIEVEMENTS.filter((a) => achieved(meta, a)).length;
  veil(ctx, 0.94); heading(ctx, tr('SUCCÈS')); wallet(ctx, meta);
  txt(ctx, tr('{a} sur {b} réussis', { a: done, b: ACHIEVEMENTS.length }), W - 20, 32, 16, GREY, 'right');
  ACHIEVEMENTS.forEach((a, i) => {
    const x = 16 + (i % 3) * 312, y = 70 + Math.floor(i / 3) * 66, ok = achieved(meta, a), v = Math.min(a.target, meta.ach[a.id] || 0);
    rect(ctx, x, y, 304, 60, PANEL); frame(ctx, x, y, 304, 60, ok ? PAL.cyan : PAL.ink);
    txt(ctx, (ok ? '✓ ' : '') + tr(a.name), x + 10, y + 16, 15, ok ? PAL.cyan : PAL.white, 'left', 800, 215);
    txt(ctx, `◆${a.shards}`, x + 294, y + 16, 14, ok ? GREY : PAL.yellow, 'right', 700);
    txt(ctx, tr(a.desc), x + 10, y + 36, 14, GREY, 'left', 600, 284);
    if (!ok) bar(ctx, x + 10, y + 49, 284, 5, v / a.target);
  });
  button(ctx, 'back', tr('RETOUR'), 360, 476, 240, 52);
}

// ---------- Atelier ----------
export function drawShop(ctx, save, ui) {
  const meta = save.meta;
  veil(ctx, 0.94); wallet(ctx, meta);
  [['perm', tr('AMÉLIORATIONS')], ['skins', tr('SKINS')], ['trails', tr('TRAÎNÉES')]].forEach(([id, label], i) =>
    button(ctx, `tab:${id}`, label, 210 + i * 184, 12, 176, 50, { color: ui.tab === id ? PAL.yellow : GREY, lw: ui.tab === id ? 4 : 2 }));
  if (ui.tab === 'skins') {
    SHOP_SKINS.forEach((id, i) => {
      const k = SKINS[id], x = 24 + (i % 5) * 184, y = 84 + Math.floor(i / 5) * 118, own = meta.skins.includes(id), on = id === meta.skin, focus = id === ui.skinFocus;
      rect(ctx, x, y, 176, 108, PANEL); frame(ctx, x, y, 176, 108, on ? PAL.white : focus ? PAL.yellow : PAL.ink, on || focus ? 3 : 2);
      skinIcon(ctx, id, x + 84, y + 34, 2.2, own ? 1 : 0.35);
      txt(ctx, (on ? '✓ ' : '') + tr(k.name), x + 88, y + 70, 16, own ? PAL.white : GREY, 'center', 800, 164);
      if (!own) txt(ctx, k.how.cost ? `${k.how.cost} ◆` : k.how.pass ? tr('PASS {n}', { n: k.how.pass }) : tr(k.how.label), x + 88, y + 92, 14, PAL.yellow, 'center', 700, 164);
      zone(`skin:${id}`, x, y, 176, 108);
    });
    // Fiche du skin regardé : son style de jeu, et comment l'obtenir s'il manque.
    const fid = SKINS[ui.skinFocus] ? ui.skinFocus : meta.skin, f = SKINS[fid], owned = meta.skins.includes(fid);
    txt(ctx, `${tr(f.name)} : ${tr(f.perk ? f.perk.text : 'aucun effet spécial')}`, MID, 350, 18, PAL.white, 'center', 700, 900);
    if (!owned && f.how.cost) button(ctx, `buyskin:${fid}`, tr('ACHETER {n} ◆', { n: f.how.cost }), 360, 380, 240, 56, { color: PAL.yellow, enabled: meta.shards >= f.how.cost });
    else if (!owned) txt(ctx, f.how.pass ? tr('à gagner au palier {n} du pass', { n: f.how.pass }) : tr('à gagner : {f}', { f: tr(f.how.feat) }), MID, 384, 16, PAL.yellow, 'center', 700, 900);
  } else if (ui.tab === 'trails') {
    TRAILS.forEach((t, i) => {
      const x = 24 + (i % 3) * 308, y = 90 + Math.floor(i / 3) * 150, own = meta.trails.includes(t.id), on = t.id === meta.trail;
      rect(ctx, x, y, 296, 138, PANEL); frame(ctx, x, y, 296, 138, on ? PAL.white : PAL.ink, on ? 3 : 2);
      trailPreview(ctx, t.id, x, y, ui.now); skinIcon(ctx, meta.skin, x + 226, y + 40, 1.8);
      txt(ctx, (on ? '✓ ' : '') + tr(t.name), x + 14, y + 108, 17, PAL.white, 'left', 800, 150);
      if (!own) button(ctx, `trail:${t.id}`, `${t.cost} ◆`, x + 176, y + 82, 112, 48, { color: PAL.yellow, enabled: meta.shards >= t.cost });
      else zone(`trail:${t.id}`, x, y, 296, 138);
    });
    txt(ctx, tr('décoratif : ne change rien au jeu'), MID, 412, 15, GREY, 'center', 600);
  } else {
    PERMS.forEach((p, i) => {
      const y = 80 + i * 74, lvl = permLevel(meta, p.id), cost = permCost(meta, p.id);
      rect(ctx, 60, y, 840, 66, PANEL);
      txt(ctx, tr(p.name), 80, y + 22, 19, PAL.cyan, 'left', 900);
      txt(ctx, tr(p.desc), 80, y + 46, 16, PAL.white, 'left', 600, 480);
      for (let k = 0; k < p.costs.length; k++) rect(ctx, 590 + k * 26, y + 26, 20, 14, k < lvl ? PAL.cyan : PAL.ink);
      if (cost === null) txt(ctx, tr('MAX'), 805, y + 34, 18, GREY);
      else button(ctx, `buy:${p.id}`, `${cost} ◆`, 720, y + 8, 170, 50, { color: PAL.yellow, enabled: meta.shards >= cost, size: 18 });
    });
  }
  button(ctx, 'back', tr('RETOUR'), 360, 472, 240, 54);
}
function trailPreview(ctx, id, x, y, now) {
  for (let i = 0; i < 9; i++) { const a = 1 - i / 9; trailDot(ctx, id, x + 200 - i * 20, y + 40 + Math.sin(now * 3 - i * 0.6) * 10, a, i * 0.09 + now); }
}
// Un élément de traînée. Partagé avec le rendu en jeu.
export function trailDot(ctx, id, x, y, a, t) {
  if (id === 'aucune') return;
  ctx.globalAlpha = a * 0.8;
  if (id === 'bulles') { ctx.strokeStyle = PAL.cyan; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 3 + (1 - a) * 6, 0, 7); ctx.stroke(); }
  else if (id === 'neige') { rect(ctx, x - 1, y - 5, 2, 10, PAL.white); rect(ctx, x - 5, y - 1, 10, 2, PAL.white); }
  else if (id === 'neon') { ctx.fillStyle = '#a78bfa'; ctx.beginPath(); ctx.arc(x, y, 6 * a + 1, 0, 7); ctx.fill(); }
  else if (id === 'aurore') { ctx.fillStyle = `hsl(${150 + Math.sin(t * 5) * 50},80%,65%)`; ctx.beginPath(); ctx.arc(x, y, 7 * a + 1, 0, 7); ctx.fill(); }
  else { const r = 6 * a + 1; ctx.fillStyle = `hsl(${240 + Math.sin(t * 9) * 45},90%,80%)`; ctx.beginPath(); ctx.moveTo(x + r, y); for (let k = 1; k < 8; k++) { const q = k % 2 ? r * 0.35 : r; ctx.lineTo(x + Math.cos(k * Math.PI / 4) * q, y + Math.sin(k * Math.PI / 4) * q); } ctx.fill(); }
  ctx.globalAlpha = 1;
}

// ---------- Pass ----------
export function drawPass(ctx, save) {
  const meta = save.meta, info = passInfo(meta), n = PASS.tiers.length, open = claimable(meta);
  veil(ctx, 0.94); wallet(ctx, meta); heading(ctx, tr('PASS  ·  SAISON {n}', { n: PASS.season }));
  txt(ctx, info.max ? tr('MAÎTRISE {n}  ·  {a}/{b} XP avant +{s} ◆', { n: masteryLevel(meta), a: meta.mastery % MASTERY.xp, b: MASTERY.xp, s: MASTERY.shards }) : tr('encore {x} XP avant le palier {u}', { x: info.need - info.into, u: info.tier + 1 }), MID, 76, 16, info.max ? PAL.yellow : GREY, 'center', 700);
  const x0 = 20, cw = (W - 40) / n;
  bar(ctx, x0, 98, W - 40, 8, info.max ? (meta.mastery % MASTERY.xp) / MASTERY.xp : (info.tier + info.into / info.need) / n, info.max ? PAL.yellow : PAL.cyan);
  txt(ctx, tr('GRATUIT'), x0 + 4, 124, 14, PAL.cyan, 'left');
  txt(ctx, tr('PREMIUM  ·  pas encore en vente'), x0 + 4, 306, 14, GREY, 'left');
  PASS.tiers.forEach((t, i) => {
    const x = x0 + i * cw, c = x + cw / 2, reached = i < info.tier, take = open.includes(i + 1);
    rect(ctx, x + 3, 138, cw - 6, 150, PANEL); frame(ctx, x + 3, 138, cw - 6, 150, take ? PAL.yellow : reached ? PAL.cyan : PAL.ink, take ? 3 : 2);
    txt(ctx, String(i + 1), c, 156, 14, reached ? PAL.cyan : GREY);
    if (t.free.skin) skinIcon(ctx, t.free.skin, c - 3, 184, 1.5, reached ? 1 : 0.6);
    txt(ctx, rewardLabel(t.free), c, t.free.skin ? 214 : 194, 15, reached ? PAL.white : GREY, 'center', 800, cw - 12);
    if (take) button(ctx, `claim:${i + 1}`, tr('PRENDRE'), x + 6, 232, cw - 12, 50, { color: PAL.yellow, solid: true, size: 14 });
    else txt(ctx, reached ? `✓ ${tr('obtenu')}` : `${PASS.cost[i]} XP`, c, 258, 14, reached ? PAL.cyan : GREY, 'center', 600, cw - 12);
    ctx.globalAlpha = 0.45;
    rect(ctx, x + 3, 320, cw - 6, 90, PANEL); frame(ctx, x + 3, 320, cw - 6, 90, PAL.ink);
    if (t.premium.skin) { ctx.globalAlpha = 1; skinIcon(ctx, t.premium.skin, c - 3, 346, 1.4, 0.45); ctx.globalAlpha = 0.45; }
    txt(ctx, rewardLabel(t.premium), c, t.premium.skin ? 386 : 364, 14, GREY, 'center', 800, cw - 12);
    ctx.globalAlpha = 1;
  });
  if (open.length) txt(ctx, tr('touche PRENDRE pour récupérer tes récompenses'), MID, 438, 16, PAL.yellow);
  button(ctx, 'back', tr('RETOUR'), 360, 468, 240, 54);
}

// ---------- Classement mondial ----------
export function drawBoard(ctx, board, ui) {
  veil(ctx, 0.94); heading(ctx, tr('CLASSEMENT MONDIAL'));
  const tabs = [['defi', tr('DÉFI DU JOUR')], ...LEVELS.map((l) => [recordKey(l.id, ui.boardDiff), tr(l.name)])];
  tabs.forEach(([id, label], i) => button(ctx, `board:${id}`, label, 24 + i * 153, 66, 146, 48, { color: id === board.level ? PAL.yellow : GREY, size: 14 }));
  button(ctx, 'boarddiff', tr(diff(ui.boardDiff).name), 790, 66, 146, 48, { color: PAL.red, size: 14 });
  const d = board.data, me = d && d.me;
  if (!d) txt(ctx, board.status === 'loading' ? tr('chargement…') : board.status === 'update' ? tr('ferme et rouvre le jeu pour le mettre à jour, puis reviens') : tr('classement indisponible pour le moment'), MID, 260, 16, GREY, 'center', 600);
  else [[tr('AUJOURD\'HUI'), d.today, me && me.today], [tr('DEPUIS TOUJOURS'), d.all, me && me.all]].forEach(([title, rows, mine], c) => {
    const x = 70 + c * 430, w = 390;
    txt(ctx, title, x, 136, 15, PAL.yellow, 'left');
    if (!rows.length) txt(ctx, tr('personne encore : sois le premier'), x + w / 2, 210, 15, GREY, 'center', 600);
    rows.slice(0, 10).forEach((r, i) => {
      const y = 162 + i * 26, own = me && r.name === me.name && mine && r.score === mine.score;
      if (own) rect(ctx, x - 8, y - 12, w + 16, 24, PANEL);
      txt(ctx, String(i + 1), x + 18, y, 14, i < 3 ? PAL.yellow : GREY, 'right');
      if (SKINS[r.skin]) skinIcon(ctx, r.skin, x + 40, y, 0.8);
      txt(ctx, r.name, x + 62, y, 15, own ? PAL.cyan : PAL.white, 'left', 700);
      txt(ctx, String(r.score), x + w, y, 15, own ? PAL.cyan : PAL.white, 'right');
    });
    txt(ctx, mine ? tr('toi : {name}  ·  n°{r}  ·  {s}', { name: me.name, r: mine.rank, s: mine.score }) : tr('aucun score de toi ici (NORMAL ou EXTRÊME)'), x, 438, 14, mine ? PAL.cyan : GREY, 'left', 600);
  });
  button(ctx, 'back', tr('RETOUR'), 360, 468, 240, 54);
}

// ---------- Fin de partie ----------
// L'objectif le plus proche d'être atteint : une bonne raison de relancer.
function nearest(meta) {
  let best = null, k = 0.35;
  for (const a of ACHIEVEMENTS) { const v = (meta.ach[a.id] || 0) / a.target; if (v < 1 && v > k) { k = v; best = a; } }
  return best;
}
export function drawOver(ctx, t, sim, result, ready, ui) {
  const r = result.reward, pi = r.pass, name = result.defi ? tr('DÉFI DU JOUR') : tr(sim.lv.name);
  veil(ctx, 0.8); wallet(ctx, ui.meta);
  txt(ctx, `${name}  ·  ${tr(sim.df.name)}`, W - 20, 32, 14, GREY, 'right');
  txt(ctx, String(sim.score), MID, 96, 92, result.record ? PAL.yellow : PAL.white, 'center', 900);
  txt(ctx, result.record ? tr('NOUVEAU RECORD') : sim.score === result.best ? tr('record égalé : {n}', { n: result.best }) : tr('record : {b}  ·  il te manquait {d}', { b: result.best, d: result.best - sim.score }), MID, 160, 20, result.record ? PAL.yellow : GREY);
  const stats = [[tr('MEILLEUR x'), `x${sim.maxMult}`], [tr('TUÉS'), sim.kills], [tr('À LA SUITE'), sim.bestChain], [tr('FRÔLEMENTS'), sim.grazes], [tr('PARFAITS'), sim.clutches], [tr('TEMPS'), `${sim.t.toFixed(1)}s`]];
  stats.forEach(([k, v], i) => { const x = 130 + i * 140; txt(ctx, String(v), x, 206, 26, PAL.cyan); txt(ctx, k, x, 232, 14, GREY, 'center', 600, 134); });
  txt(ctx, tr('partie n°{n}  ·  tué par {k}', { n: result.n, k: KILLER[ui.by] ? tr(KILLER[ui.by]) : '?' }), MID, 264, 16, PAL.red, 'center', 600);
  txt(ctx, `+${r.shards} ◆   ·   +${r.xp} XP`, MID, 292, 18, PAL.yellow);
  bar(ctx, MID - 200, 308, 400, 8, pi.max ? (ui.meta.mastery % MASTERY.xp) / MASTERY.xp : pi.into / pi.need, pi.max ? PAL.yellow : PAL.cyan);
  txt(ctx, pi.max ? tr('MAÎTRISE {n}', { n: masteryLevel(ui.meta) }) : r.tierUp ? tr('PALIER {t} ATTEINT  ·  récompense à prendre dans le pass', { t: pi.tier }) : tr('pass : encore {x} XP avant le palier {u}', { x: pi.need - pi.into, u: pi.tier + 1 }), MID, 332, 14, r.tierUp ? PAL.yellow : GREY, 'center', 600);
  const news = [...(r.newExtreme ? [tr('MODE EXTRÊME DÉBLOQUÉ')] : []), ...(result.newLevels || []).map((n) => tr('NIVEAU DÉBLOQUÉ : {n}', { n: tr(n) })), ...r.newSkins.map((n) => tr('SKIN GAGNÉ : {n}', { n: tr(n) })),
    ...r.newAch.map((n) => tr('SUCCÈS : {n}', { n: tr(n) })), ...r.missionsDone.map((n) => tr('MISSION RÉUSSIE : {n}', { n: tr(n) }))];
  if (ui.rank && ui.rank.today) news.unshift(tr('MONDIAL AUJOURD\'HUI : n°{r}  ·  {name}', { r: ui.rank.today.rank, name: ui.rank.name }));
  const near = nearest(ui.meta);
  if (!news.length && near) txt(ctx, tr('BIENTÔT : {n}  ·  {d}  ({a}/{b})', { n: tr(near.name), d: tr(near.desc), a: ui.meta.ach[near.id], b: near.target }), MID, 362, 15, PAL.white, 'center', 700, 900);
  for (let i = 0; i < Math.min(2, Math.ceil(news.length / 2)); i++) txt(ctx, news.slice(i * 2, i ? news.length : 2).join('   ·   '), MID, 358 + i * 22, 16, PAL.cyan, 'center', 800, 920);
  const sent = { sending: tr('envoi au classement mondial…'), ok: tr('✓ score reçu par le classement mondial'), offline: tr('classement : pas de réseau, ton score partira plus tard'), dec: tr('DÉCOUVERTE ne compte pas au classement mondial : joue en NORMAL'), update: tr('classement : ferme et rouvre le jeu pour le mettre à jour'), refused: tr('classement : cette partie n\'a pas été acceptée') }[ui.sent];
  if (sent) txt(ctx, sent, MID, 403, 15, ui.sent === 'ok' ? PAL.cyan : ui.sent === 'sending' ? GREY : PAL.yellow, 'center', 700, 900);
  if (ready) {
    ctx.globalAlpha = blink(t); txt(ctx, ui.touch ? tr('TOUCHE POUR REJOUER') : tr('R  OU  CLIC  =  REJOUER'), MID, 432, 28, PAL.yellow); ctx.globalAlpha = 1;
    const nav = [['menu', tr('MENU'), PAL.white], ['shop', tr('ATELIER'), PAL.cyan], ['pass', r.toClaim ? `${tr('PASS')} (${r.toClaim})` : tr('PASS'), r.toClaim ? PAL.yellow : PAL.cyan], ['ach', tr('SUCCÈS'), PAL.cyan]];
    if (ui.board) nav.push(['board', tr('CLASSEMENT'), PAL.cyan]);
    const bw = 168, x0 = MID - (nav.length * bw + (nav.length - 1) * 10) / 2;
    nav.forEach(([id, label, color], i) => button(ctx, id, label, x0 + i * (bw + 10), 466, bw, 54, { color }));
  }
}
