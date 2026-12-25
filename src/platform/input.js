// Souris, tactile, clavier -> une cible de visée en pixels logiques et des demandes d'action.
import { CFG } from '../engine/config.js';

export const DASH_BUFFER = 0.1; // s : un dash demandé trop tôt reste valable 100 ms de temps de jeu
const TOUCH_LIFT = 48;          // px CSS : la visée se place au-dessus du doigt pour ne pas cacher le joueur
const REL_GAIN = 1.5;           // glissement relatif : 1 px logique de doigt = 1,5 px de visée

// relative = true : sur tactile, le doigt pousse la visée comme un pavé tactile (il peut être n'importe où,
// rien n'est caché) et un tap dashe vers la visée sans la déplacer. La souris n'est pas concernée.
// Manette à l'écran (option) : joystick à gauche, bouton DASH à droite. Mesures en pixels logiques.
export const PAD = { x: 120, y: 420, r: 60, dead: 0.12, dashX: 840, dashY: 420, dashR: 58 };
const LEAD = CFG.player.speed / CFG.player.arrive; // px : visée à cette distance = pleine vitesse
export function createInput(canvas, getView, relative = false) {
  let lastRaw = null, off = null, start = null, tickN = 0;
  const fingers = new Map(); // doigts posés et leur dernière position
  // gripped : le joueur a repris la main depuis le dernier regrip(). pad : joystick à l'écran activé.
  const st = { ax: CFG.W / 2, ay: CFG.H / 2, dx: 1, dy: 0, buf: 0, touch: false, relative, pad: false, stickId: null, bx: PAD.x, by: PAD.y, kx: 0, ky: 0, aimId: null, gripped: true, fresh: false, onAction: () => {}, onKey: () => {}, onGesture: () => {} };
  const clampX = (v) => Math.max(0, Math.min(CFG.W, v)), clampY = (v) => Math.max(0, Math.min(CFG.H, v));
  const toRaw = (e) => { const v = getView(), r = canvas.getBoundingClientRect(); return { x: ((e.clientX - r.left) * v.dpr - v.ox) / v.scale, y: ((e.clientY - r.top) * v.dpr - v.oy) / v.scale }; };
  const toLogical = (e, lift = true) => {
    const v = getView(), p = toRaw(e);
    if (lift && e.pointerType === 'touch' && !relative) {
      // Décalage complet partout, réduit progressivement dans la bande basse pour que le bord reste atteignable.
      const l = TOUCH_LIFT * v.dpr / v.scale;
      p.y -= l * Math.max(0, Math.min(1, (CFG.H - p.y) / (l * 2)));
    }
    return { x: clampX(p.x), y: clampY(p.y) };
  };
  const aim = (p) => { st.ax = p.x; st.ay = p.y; };
  const press = (pos, dash = true) => { if (dash) st.buf = DASH_BUFFER; st.onGesture(); st.onAction(pos); };
  // Le doigt prend la visée sans la faire sauter : l'écart entre les deux s'efface à mesure que le doigt glisse.
  const grab = (p) => { off = { x: st.ax - p.x, y: st.ay - p.y }; };
  const setStick = (p) => {
    let dx = p.x - st.bx, dy = p.y - st.by; const d = Math.hypot(dx, dy);
    if (d > PAD.r) { const k = 1 - PAD.r / d; st.bx += dx * k; st.by += dy * k; dx = p.x - st.bx; dy = p.y - st.by; } // le socle suit le pouce : on ne sort jamais du joystick
    st.kx = dx / PAD.r; st.ky = dy / PAD.r;
    const m = Math.hypot(st.kx, st.ky); if (m > PAD.dead) { st.dx = st.kx / m; st.dy = st.ky / m; }
  };
  const freeStick = () => { st.stickId = null; st.kx = st.ky = 0; st.bx = PAD.x; st.by = PAD.y; };

  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'touch') { aim(toLogical(e)); return; }
    if (st.pad) { if (e.pointerId === st.stickId) setStick(toRaw(e)); return; }
    const p = toLogical(e);
    if (fingers.has(e.pointerId)) fingers.set(e.pointerId, p);
    if (e.pointerId !== st.aimId) return;
    if (!st.gripped && start && Math.hypot(p.x - start.x, p.y - start.y) > 14) { st.gripped = true; st.fresh = false; } // le doigt resté posé glisse : le joueur est prêt
    const mx = lastRaw ? p.x - lastRaw.x : 0, my = lastRaw ? p.y - lastRaw.y : 0, m = Math.hypot(mx, my);
    lastRaw = p;
    if (relative) {
      if (m > 2) { st.dx = mx / m; st.dy = my / m; }
      aim({ x: clampX(st.ax + mx * REL_GAIN), y: clampY(st.ay + my * REL_GAIN) });
      return;
    }
    if (off) { const d = Math.hypot(off.x, off.y), k = d > 1 ? Math.max(0, 1 - m * 0.6 / d) : 0; off.x *= k; off.y *= k; if (!k) off = null; }
    aim(off ? { x: clampX(p.x + off.x), y: clampY(p.y + off.y) } : p);
  });
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    st.touch = e.pointerType === 'touch'; st.gripped = true;
    const pos = toLogical(e), raw = toRaw(e);
    if (st.pad && st.touch) {
      const left = raw.x < CFG.W / 2;
      if (left && st.stickId === null) { st.stickId = e.pointerId; st.bx = raw.x; st.by = raw.y; st.kx = st.ky = 0; } // le joystick vient sous le pouce
      press(toLogical(e, false), !left); return;
    }
    if (st.touch) fingers.set(e.pointerId, pos);
    // Tactile : le premier doigt vise, les suivants ne font que dasher (ils ne déplacent pas la visée).
    // Juste après une carte ou une pause (fresh), ce premier doigt ne fait que reprendre la main : ni dash, ni saut.
    const first = !st.touch || st.aimId === null, quiet = st.touch && first && st.fresh;
    if (first) { st.aimId = e.pointerId; lastRaw = pos; off = null; if (quiet) grab(pos); else if (!st.touch || !relative) aim(pos); }
    st.fresh = false;
    press(toLogical(e, false), !quiet);
  });
  const release = (e) => {
    fingers.delete(e.pointerId);
    if (e.pointerId === st.stickId) freeStick();
    // Un autre doigt encore posé reprend la visée, sans la faire sauter.
    if (e.pointerId === st.aimId) { const next = fingers.entries().next().value; st.aimId = next ? next[0] : null; lastRaw = next ? next[1] : null; off = null; if (next) grab(next[1]); }
    st.onGesture();
  };
  canvas.addEventListener('pointerup', release);       // sur tactile, c'est le relâchement qui autorise l'audio
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    st.onGesture();
    if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); press(null); }
    else st.onKey(e.code);
  });
  st.sample = (p) => {
    if (st.pad && st.touch) { // visée placée devant le vaisseau ; recalculée un pas sur quatre pour garder un enregistrement léger
      const m = Math.hypot(st.kx, st.ky), go = m > PAD.dead, dash = st.buf > 0;
      if (dash || tickN++ % 4 === 0) { const d = go ? (m > 0.9 ? LEAD * 3 : m * LEAD) : dash ? LEAD : 0; aim({ x: p.x + st.dx * d, y: p.y + st.dy * d }); }
    }
    return { ax: st.ax, ay: st.ay, dash: st.buf > 0 };
  };
  // Après un menu : la visée revient sur le vaisseau, qui ne bouge plus tant que le joueur n'a pas repris la main.
  st.regrip = (p) => {
    aim(p); st.buf = 0; off = null; freeStick(); st.fresh = true; st.gripped = !st.touch; start = null;
    if (st.touch && !st.pad && st.aimId !== null && lastRaw) { start = lastRaw; if (!relative) grab(lastRaw); }
  };
  st.tick = (dt) => { st.buf = Math.max(0, st.buf - dt); }; // appelé seulement quand le jeu avance (pas pendant le hitstop)
  st.consumeDash = () => { st.buf = 0; };
  // Glissement relatif : si la visée est sur le joueur, le dash part dans le dernier sens du doigt et emmène la visée.
  st.leadDash = (p, dist) => {
    if (Math.hypot(st.ax - p.x, st.ay - p.y) > dist * 0.5) return;
    st.ax = Math.max(0, Math.min(CFG.W, p.x + st.dx * dist)); st.ay = Math.max(0, Math.min(CFG.H, p.y + st.dy * dist));
  };
  return st;
}
