// Tout le « juice » : particules, secousses, flash, hitstop, ralenti. Réagit aux événements du moteur,
// ne modifie jamais la simulation.
import { tr } from '../ui/i18n.js';
import { PAL } from './palette.js';

// opts : réglages de confort (secousses, flashs), lus à chaque image.
export function createFx(opts = { shake: true, flash: true }) {
  return { opts, dots: [], dotT: 0, parts: [], texts: [], rings: [], ghosts: [], trauma: 0, flash: 0, flashColor: PAL.white, hitstop: 0, slow: 0, pulse: 0, t: 0 };
}

const rnd = (a, b) => a + Math.random() * (b - a);

function burst(fx, x, y, n, color, speed, life, size = 3) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = rnd(speed * 0.3, speed);
    fx.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life, color, size: rnd(size * 0.5, size) });
  }
}
const text = (fx, x, y, str, color, size) => fx.texts.push({ x, y, str, color, size, life: 0.7, max: 0.7 });
const ring = (fx, x, y, color, to, life = 0.3) => fx.rings.push({ x, y, color, to, life, max: life });

export function fxEvent(fx, ev) {
  switch (ev.type) {
    case 'dash':
      burst(fx, ev.x, ev.y, 6, PAL.cyan, 120, 0.25, 2); fx.trauma = Math.max(fx.trauma, 0.12); break;
    case 'kill': {
      const c = Math.min(ev.chain, 5);
      burst(fx, ev.x, ev.y, 12 + c * 3, PAL.red, 320, 0.45, 4);
      burst(fx, ev.x, ev.y, 5, PAL.white, 200, 0.25, 3);
      ring(fx, ev.x, ev.y, PAL.white, 40 + c * 8);
      text(fx, ev.x, ev.y - 14, (ev.chain > 1 ? `x${ev.chain} ` : '') + `+${ev.pts}`, ev.chain > 1 ? PAL.yellow : PAL.white, 14 + c * 3);
      fx.hitstop = Math.max(fx.hitstop, Math.min(0.1, 0.04 + (ev.chain - 1) * 0.015));
      fx.trauma = Math.min(1, fx.trauma + 0.22 + c * 0.05);
      break;
    }
    case 'graze':
      burst(fx, (ev.x + ev.ex) / 2, (ev.y + ev.ey) / 2, 4, PAL.cyan, 140, 0.25, 2); fx.pulse = 0.15; break;
    case 'clutch':
      burst(fx, (ev.x + ev.ex) / 2, (ev.y + ev.ey) / 2, 14, PAL.cyan, 260, 0.4, 3);
      ring(fx, ev.x, ev.y, PAL.cyan, 70, 0.35);
      text(fx, ev.x, ev.y - 26, `${tr('PARFAIT')} +${ev.pts}`, PAL.cyan, 18);
      fx.slow = 0.25; fx.pulse = 0.3; fx.flash = 0.12; fx.flashColor = PAL.cyan; break;
    case 'multUp': fx.pulse = 0.4; break;
    case 'shieldout': ring(fx, ev.x, ev.y, PAL.white, 60, 0.3); text(fx, ev.x, ev.y - 30, tr('BOUCLIER ÉTEINT'), PAL.white, 14); break;
    case 'shield':
      burst(fx, ev.x, ev.y, 30, PAL.white, 420, 0.6, 4); ring(fx, ev.x, ev.y, PAL.white, 140, 0.45);
      text(fx, ev.x, ev.y - 30, tr('BOUCLIER BRISÉ'), PAL.white, 18);
      fx.hitstop = 0.15; fx.trauma = 0.8; fx.flash = 0.35; fx.flashColor = PAL.white; break;
    case 'shock': ring(fx, ev.x, ev.y, PAL.cyan, ev.r, 0.3); fx.trauma = Math.min(1, fx.trauma + 0.3); break;
    case 'slice': burst(fx, ev.x, ev.y, 5, PAL.yellow, 200, 0.25, 3); break;
    case 'echo': ring(fx, ev.x, ev.y, PAL.cyan, ev.r, 0.35); burst(fx, ev.x, ev.y, 16, PAL.cyan, 300, 0.35, 4); fx.trauma = Math.min(1, fx.trauma + 0.25); break;
    case 'bump': ring(fx, ev.x, ev.y, PAL.red, 60, 0.3); fx.trauma = 0.4; break;
    case 'tutostep': text(fx, ev.x, ev.y - 40, tr('BIEN !'), PAL.yellow, 26); ring(fx, ev.x, ev.y, PAL.yellow, 90, 0.4); break;
    case 'boss': text(fx, 480, 200, tr('LE COLOSSE ARRIVE'), PAL.red, 40); fx.texts[fx.texts.length - 1].life = fx.texts[fx.texts.length - 1].max = 1.6; fx.trauma = 0.7; break;
    case 'bosshit': burst(fx, ev.x, ev.y, 34, PAL.red, 460, 0.6, 6); ring(fx, ev.x, ev.y, PAL.white, 110, 0.4); fx.hitstop = 0.12; fx.trauma = Math.min(1, fx.trauma + 0.6); break;
    case 'bossdown':
      burst(fx, ev.x, ev.y, 110, PAL.red, 640, 1.1, 8); burst(fx, ev.x, ev.y, 40, PAL.yellow, 480, 0.9, 6); ring(fx, ev.x, ev.y, PAL.white, 420, 0.8); ring(fx, ev.x, ev.y, PAL.yellow, 260, 0.6);
      text(fx, ev.x, ev.y - 50, `${tr('COLOSSE VAINCU')} +${ev.pts}`, PAL.yellow, 30); fx.hitstop = 0.35; fx.trauma = 1; fx.flash = 0.4; fx.flashColor = PAL.yellow; break;
    case 'bossflee': text(fx, ev.x, ev.y - 40, tr('LE COLOSSE S\'ENFUIT'), PAL.white, 20); ring(fx, ev.x, ev.y, PAL.red, 120, 0.5); break;
    case 'quake': ring(fx, ev.x, ev.y, PAL.red, ev.r, 0.3); fx.trauma = Math.min(1, fx.trauma + 0.5); break;
    case 'upgrade': fx.flash = 0.15; fx.flashColor = PAL.cyan; fx.pulse = 0.4; break;
    case 'wall': burst(fx, ev.x, ev.y, 8, PAL.red, 180, 0.3, 3); fx.trauma = Math.min(1, fx.trauma + 0.15); break;
    case 'wave': fx.flash = 0.08; fx.flashColor = PAL.red; break;
    case 'death':
      burst(fx, ev.x, ev.y, 60, PAL.white, 520, 0.9, 5); burst(fx, ev.x, ev.y, 30, PAL.cyan, 380, 0.7, 4);
      ring(fx, ev.x, ev.y, PAL.white, 220, 0.5);
      fx.hitstop = 0.25; fx.trauma = 1; fx.flash = 0.6; fx.flashColor = PAL.white; fx.slow = 0; break;
  }
}

// Images rémanentes du dash, échantillonnées à chaque pas de simulation.
export function fxTrail(fx, p) {
  if (p.dashT > 0) fx.ghosts.push({ x: p.x, y: p.y, a: Math.atan2(p.dy, p.dx), life: 0.18, max: 0.18 });
  if (++fx.dotT % 6 === 0 && Math.abs(p.vx) + Math.abs(p.vy) > 40) fx.dots.push({ x: p.x, y: p.y, life: 0.6, max: 0.6 }); // traînée décorative
}

export function fxUpdate(fx, dt) {
  fx.t += dt;
  fx.trauma = Math.max(0, fx.trauma - dt * 2.6);
  fx.flash = fx.opts.flash ? Math.max(0, fx.flash - dt * 2.2) : 0;
  fx.pulse = Math.max(0, fx.pulse - dt);
  if (fx.hitstop > 0) return; // tout se fige pendant le hitstop, particules et ralenti compris
  fx.slow = Math.max(0, fx.slow - dt);
  for (const p of fx.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 3.5 * dt; p.vy *= 1 - 3.5 * dt; p.life -= dt; }
  for (const t of fx.texts) { t.y -= 34 * dt; t.life -= dt; }
  for (const r of fx.rings) r.life -= dt;
  for (const g of fx.ghosts) g.life -= dt;
  for (const d of fx.dots) d.life -= dt;
  const alive = (o) => o.life > 0;
  fx.parts = fx.parts.filter(alive); fx.texts = fx.texts.filter(alive); fx.rings = fx.rings.filter(alive); fx.ghosts = fx.ghosts.filter(alive); fx.dots = fx.dots.filter(alive);
  if (fx.parts.length > 600) fx.parts.splice(0, fx.parts.length - 600);
}

export const fxTimeScale = (fx) => (fx.slow > 0 ? 0.3 : 1);
export const fxShake = (fx) => { if (!fx.opts.shake) return [0, 0]; const m = fx.trauma * fx.trauma * 14; return [rnd(-m, m), rnd(-m, m)]; };
