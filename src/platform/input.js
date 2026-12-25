// Souris, tactile, clavier -> une cible de visée en pixels logiques et des demandes d'action.
import { CFG } from '../engine/config.js';

export const DASH_BUFFER = 0.1; // s : un dash demandé trop tôt reste valable 100 ms de temps de jeu
const TOUCH_LIFT = 48;          // px CSS : la visée se place au-dessus du doigt pour ne pas cacher le joueur
const REL_GAIN = 1.5;           // glissement relatif : 1 px logique de doigt = 1,5 px de visée

// relative = true : sur tactile, le doigt pousse la visée comme un pavé tactile (il peut être n'importe où,
// rien n'est caché) et un tap dashe vers la visée sans la déplacer. La souris n'est pas concernée.
export function createInput(canvas, getView, relative = false) {
  let lastRaw = null;
  let held = null;
  const fingers = new Map(); // doigts posés et leur dernière position
  const st = { ax: CFG.W / 2, ay: CFG.H / 2, dx: 1, dy: 0, buf: 0, touch: false, relative, aimId: null, onAction: () => {}, onKey: () => {}, onGesture: () => {} };
  const toLogical = (e, lift = true) => {
    const v = getView(), r = canvas.getBoundingClientRect();
    let y = e.clientY - r.top;
    if (lift && e.pointerType === 'touch' && !relative) {
      // Décalage complet partout, réduit progressivement dans la bande basse pour que le bord reste atteignable.
      const room = (v.oy + CFG.H * v.scale) / v.dpr - y;
      y -= TOUCH_LIFT * Math.max(0, Math.min(1, room / (TOUCH_LIFT * 2)));
    }
    return { x: Math.max(0, Math.min(CFG.W, ((e.clientX - r.left) * v.dpr - v.ox) / v.scale)), y: Math.max(0, Math.min(CFG.H, (y * v.dpr - v.oy) / v.scale)) };
  };
  const aim = (p) => { st.ax = p.x; st.ay = p.y; };
  const press = (pos) => { st.buf = DASH_BUFFER; st.onGesture(); st.onAction(pos); };

  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'touch') { aim(toLogical(e)); return; }
    const p = toLogical(e);
    if (fingers.has(e.pointerId)) fingers.set(e.pointerId, p);
    if (e.pointerId !== st.aimId) return;
    if (held && Math.hypot(p.x - held.x, p.y - held.y) < 14) return; // le doigt qui reprend la visée doit vraiment glisser : un tap qui tremble ne déplace pas le joueur
    held = null;
    if (!relative) aim(p);
    else if (lastRaw) { const mx = p.x - lastRaw.x, my = p.y - lastRaw.y, m = Math.hypot(mx, my); if (m > 2) { st.dx = mx / m; st.dy = my / m; } }
    if (relative && lastRaw) aim({ x: Math.max(0, Math.min(CFG.W, st.ax + (p.x - lastRaw.x) * REL_GAIN)), y: Math.max(0, Math.min(CFG.H, st.ay + (p.y - lastRaw.y) * REL_GAIN)) });
    lastRaw = p;
  });
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    st.touch = e.pointerType === 'touch';
    const pos = toLogical(e);
    if (st.touch) fingers.set(e.pointerId, pos);
    // Tactile : le premier doigt vise, les suivants ne font que dasher (ils ne déplacent pas la visée).
    if (!st.touch || st.aimId === null) { st.aimId = e.pointerId; lastRaw = pos; held = null; if (!st.touch || !relative) aim(pos); }
    press(toLogical(e, false));
  });
  const release = (e) => { fingers.delete(e.pointerId); if (e.pointerId === st.aimId) { const next = fingers.entries().next().value; st.aimId = next ? next[0] : null; lastRaw = held = next ? next[1] : null; } // un autre doigt encore posé reprend la visée
    st.onGesture(); };
  canvas.addEventListener('pointerup', release);       // sur tactile, c'est le relâchement qui autorise l'audio
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    st.onGesture();
    if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); press(null); }
    else st.onKey(e.code);
  });
  st.sample = () => ({ ax: st.ax, ay: st.ay, dash: st.buf > 0 });
  st.tick = (dt) => { st.buf = Math.max(0, st.buf - dt); }; // appelé seulement quand le jeu avance (pas pendant le hitstop)
  st.consumeDash = () => { st.buf = 0; };
  // Glissement relatif : si la visée est sur le joueur, le dash part dans le dernier sens du doigt et emmène la visée.
  st.leadDash = (p, dist) => {
    if (Math.hypot(st.ax - p.x, st.ay - p.y) > dist * 0.5) return;
    st.ax = Math.max(0, Math.min(CFG.W, p.x + st.dx * dist)); st.ay = Math.max(0, Math.min(CFG.H, p.y + st.dy * dist));
  };
  return st;
}
