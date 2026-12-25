// Dessine l'état du monde. Lecture seule sur la simulation.
import { CFG } from '../engine/config.js';
import { PAL, FONT } from './palette.js';
import { SPRITES } from './sprites.js';
import { fxShake } from './fx.js';
import { trailDot } from '../ui/screens.js';

const { W, H } = CFG;

export function fitView(canvas) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cw = Math.round(canvas.clientWidth * dpr), ch = Math.round(canvas.clientHeight * dpr);
  if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
  const scale = Math.min(cw / W, ch / H);
  return { scale, ox: (cw - W * scale) / 2, oy: (ch - H * scale) / 2, dpr };
}

function at(ctx, x, y, angle, alpha, draw) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.globalAlpha = alpha; draw(); ctx.restore();
}

// Annonces du boss : couloir de la ruée, directions de la couronne (les deux places vides restent sans trait), cercle de la secousse.
function drawBossTell(ctx, e, df) {
  const B = CFG.boss;
  if (e.state === 'aim') {
    const locked = e.stT <= B.lock * df.tele; ctx.strokeStyle = PAL.red;
    for (const [w, a] of locked ? [[e.r * 2, 0.28], [3, 0.9]] : [[3, 0.4]]) { ctx.lineWidth = w; ctx.globalAlpha = a; ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x + e.dx * 1200, e.y + e.dy * 1200); ctx.stroke(); }
  } else if (e.state === 'ring') {
    ctx.strokeStyle = PAL.yellow; ctx.lineWidth = 2; ctx.globalAlpha = 0.55; const len = 60 + (1 - e.stT / (B.ringAim * df.tele)) * 120;
    for (let i = 0; i < B.ringN; i++) { if (i === e.gap || i === (e.gap + 1) % B.ringN) continue; const a = i / B.ringN * Math.PI * 2; ctx.beginPath(); ctx.moveTo(e.x + Math.cos(a) * e.r, e.y + Math.sin(a) * e.r); ctx.lineTo(e.x + Math.cos(a) * (e.r + len), e.y + Math.sin(a) * (e.r + len)); ctx.stroke(); }
  } else if (e.state === 'quakeAim' || e.state === 'quake') {
    const k = e.state === 'quake' ? 1 : 1 - e.stT / (B.quakeAim * df.tele);
    ctx.fillStyle = PAL.red; ctx.globalAlpha = 0.12 + (e.state === 'quake' ? 0.4 : 0); ctx.beginPath(); ctx.arc(e.x, e.y, B.quakeR, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PAL.red; ctx.lineWidth = 3; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(e.x, e.y, B.quakeR * k, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.setLineDash([8, 6]); ctx.arc(e.x, e.y, B.quakeR, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.globalAlpha = 1;
}

export function drawWorld(ctx, view, sim, fx, aim, skinDef = { color: PAL.cyan, shape: 'losange' }, trail = 'aucune') {
  const strong = fx.opts.contrast; // contraste renforcé : fond noir, contours blancs sur tout ce qui tue
  const skin = skinDef.color, shape = skinDef.shape;
  const [sx, sy] = fxShake(fx);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#07080f'; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.ox + sx * view.scale, view.oy + sy * view.scale);

  // Arène
  ctx.fillStyle = strong ? '#000' : sim.lv.bg; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = PAL.ink;
  for (let x = 40; x < W; x += 40) for (let y = 30; y < H; y += 40) ctx.fillRect(x - 1, y - 1, 2, 2);

  // Multiplicateur géant en fond : lisible sur une miniature de clip
  const heatK = sim.heat / CFG.heat.max, pulse = 1 + fx.pulse * 0.5;
  ctx.save();
  ctx.translate(W / 2, H / 2 + 10); ctx.scale(pulse, pulse);
  ctx.font = `900 260px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.globalAlpha = 0.07 + heatK * 0.16 + fx.pulse * 0.25;
  ctx.fillStyle = sim.mult >= 8 ? PAL.yellow : sim.mult > 1 ? PAL.cyan : PAL.ink;
  if (sim.mult === 1) ctx.globalAlpha = 0.9;
  ctx.fillText(`x${sim.mult}`, 0, 0);
  ctx.restore();

  // Jauge de chauffe : 7 segments en bas de l'arène
  const segW = (W - 40) / CFG.heat.max;
  for (let i = 0; i < CFG.heat.max; i++) {
    const f = Math.max(0, Math.min(1, sim.heat - i));
    ctx.fillStyle = PAL.ink; ctx.fillRect(20 + i * segW + 2, H - 12, segW - 4, 5);
    ctx.fillStyle = sim.heatIdle > sim.st.heatDelay / (sim.st.overheat ? 2 : 1) ? PAL.red : PAL.cyan; ctx.fillRect(20 + i * segW + 2, H - 12, (segW - 4) * f, 5);
  }

  // Télégraphies
  for (const e of sim.enemies) {
    if (e.spawnT > 0) {
      ctx.strokeStyle = PAL.red; ctx.lineWidth = 2; ctx.globalAlpha = 0.8; ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 4 + e.spawnT * 40, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]); ctx.globalAlpha = 1;
    } else if (e.kind === 'charger' && e.state === 'aim') {
      const locked = e.stT <= sim.df.lock;
      const lane = (w, a) => { ctx.strokeStyle = PAL.red; ctx.lineWidth = w; ctx.globalAlpha = a; ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x + e.dx * 1200, e.y + e.dy * 1200); ctx.stroke(); };
      if (locked) lane(e.r * 2, 0.28); // couloir verrouillé : largeur réelle de ce qui tue
      lane(2, locked ? 0.9 : 0.35); ctx.globalAlpha = 1;
    } else if (e.kind === 'shooter' && e.fireT < CFG.shooter.warn) {
      ctx.strokeStyle = PAL.yellow; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 4 + (e.fireT / CFG.shooter.warn) * 22, 0, Math.PI * 2); ctx.stroke();
    }
  }

  if (sim.boss && sim.boss.spawnT <= 0) drawBossTell(ctx, sim.boss, sim.df);
  for (const o of sim.echoes) { ctx.strokeStyle = PAL.cyan; ctx.lineWidth = 2; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.arc(o.x, o.y, sim.st.echo * (1 - o.t / CFG.echo.delay * 0.7), 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
  for (const d of fx.dots) trailDot(ctx, trail, d.x, d.y, d.life / d.max, fx.t + d.x * 0.01);

  // Sillage du dash à la largeur réelle de ce qui tue (rayon killR), pour qu'un kill « sans contact » se lise.
  ctx.fillStyle = skin;
  for (const g of fx.ghosts) { ctx.globalAlpha = (g.life / g.max) * 0.16; ctx.beginPath(); ctx.arc(g.x, g.y, sim.st.killR, 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = 1;
  for (const g of fx.ghosts) at(ctx, g.x, g.y, g.a, (g.life / g.max) * 0.5, () => SPRITES.player(ctx, CFG.player.r, true, skin, shape));
  for (const e of sim.enemies) at(ctx, e.x, e.y, Math.atan2(e.dy, e.dx), e.spawnT > 0 ? 0.25 : 1, () => { SPRITES[e.kind](ctx, e.r, e); if (strong) { ctx.strokeStyle = PAL.white; ctx.lineWidth = 2; ctx.stroke(); } });
  for (const b of sim.bullets) at(ctx, b.x, b.y, 0, 1, () => { SPRITES.bullet(ctx, b.r); if (strong) { ctx.strokeStyle = PAL.white; ctx.lineWidth = 2; ctx.stroke(); } });

  // Joueur : anneau de frôlement + arc de recharge du dash
  const p = sim.player, P = CFG.player;
  if (!sim.over) {
    ctx.strokeStyle = PAL.cyan; ctx.lineWidth = 1; ctx.globalAlpha = 0.14 + fx.pulse;
    ctx.beginPath(); ctx.arc(p.x, p.y, P.r + sim.st.grazeR, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
    const ready = p.dashCd <= 0;
    if (!ready && p.dashT <= 0) {
      ctx.strokeStyle = PAL.white; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p.x, p.y, P.r + 7, -Math.PI / 2, -Math.PI / 2 + (1 - p.dashCd / sim.st.dashCd) * Math.PI * 2); ctx.stroke();
    }
    for (let i = 0; i < sim.st.shield; i++) { ctx.strokeStyle = PAL.white; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, P.r + 12 + i * 5, 0, Math.PI * 2); ctx.stroke(); }
    const blinkOut = p.grace > 0.1 && Math.floor(fx.t * 20) % 2 === 0; // invincibilité du bouclier : le joueur clignote
    at(ctx, p.x, p.y, Math.atan2(p.dy, p.dx), blinkOut ? 0.35 : 1, () => SPRITES.player(ctx, P.r, ready || p.dashT > 0, skin, shape));
    ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2); ctx.fill(); // le cœur : seule zone qui peut être touchée
  }

  for (const r of fx.rings) {
    const k = 1 - r.life / r.max;
    ctx.strokeStyle = r.color; ctx.lineWidth = 3 * (1 - k) + 0.5; ctx.globalAlpha = 1 - k;
    ctx.beginPath(); ctx.arc(r.x, r.y, 6 + r.to * k, 0, Math.PI * 2); ctx.stroke();
  }
  for (const q of fx.parts) { ctx.globalAlpha = q.life / q.max; ctx.fillStyle = q.color; ctx.fillRect(q.x - q.size / 2, q.y - q.size / 2, q.size, q.size); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const t of fx.texts) { ctx.globalAlpha = Math.min(1, t.life / t.max * 2); ctx.fillStyle = t.color; ctx.font = `800 ${t.size}px ${FONT}`; ctx.fillText(t.str, t.x, t.y); }
  ctx.globalAlpha = 1;

  // Viseur
  if (aim && !sim.over) {
    ctx.strokeStyle = PAL.white; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.7;
    ctx.beginPath(); ctx.moveTo(aim.x - 7, aim.y); ctx.lineTo(aim.x + 7, aim.y); ctx.moveTo(aim.x, aim.y - 7); ctx.lineTo(aim.x, aim.y + 7); ctx.stroke(); ctx.globalAlpha = 1;
  }

  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2; ctx.strokeRect(1, 1, W - 2, H - 2);
  if (fx.flash > 0) { ctx.globalAlpha = fx.flash; ctx.fillStyle = fx.flashColor; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }

  // Texte d'interface : même repère, sans secousse
  ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
}
