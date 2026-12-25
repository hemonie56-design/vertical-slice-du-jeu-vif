// Placeholders vectoriels. Chaque fonction dessine une entité centrée en (0,0), orientée vers +x.
// Pour passer à de vrais sprites : remplacer le corps par un ctx.drawImage(...) centré, même signature.
import { PAL } from './palette.js';

function poly(ctx, pts, fill) {
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
}

export const SPRITES = {
  player(ctx, r, ready, color = PAL.cyan) {
    poly(ctx, [r * 1.5, 0, 0, r, -r, 0, 0, -r], ready ? PAL.white : '#8a90b8');
    ctx.lineWidth = 2; ctx.strokeStyle = color; ctx.stroke();
  },
  chaser(ctx, r) { poly(ctx, [r * 1.3, 0, -r, r, -r * 0.4, 0, -r, -r], PAL.red); },
  charger(ctx, r) { poly(ctx, [r * 1.8, 0, 0, r, 0, r * 0.45, -r * 1.4, r * 0.45, -r * 1.4, -r * 0.45, 0, -r * 0.45, 0, -r], PAL.red); },
  shooter(ctx, r) {
    poly(ctx, [r, r, -r, r, -r, -r, r, -r], PAL.red);
    poly(ctx, [r * 1.6, r * 0.3, r, r * 0.3, r, -r * 0.3, r * 1.6, -r * 0.3], PAL.yellow);
  },
  bullet(ctx, r) {
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = PAL.yellow; ctx.fill();
  },
};
