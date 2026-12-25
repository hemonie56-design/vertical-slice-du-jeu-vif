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
  // shape : losange (défaut), fleche, etoile, orbe, eclair, anneau. La zone touchable reste le cœur, quelle que soit la forme.
  player(ctx, r, ready, color = PAL.cyan, shape = 'losange') {
    const fill = ready ? PAL.white : '#8a90b8';
    if (shape === 'orbe' || shape === 'anneau') {
      ctx.beginPath(); ctx.arc(0, 0, r * 1.05, 0, Math.PI * 2);
      ctx.fillStyle = shape === 'anneau' ? 'rgba(11,13,26,0.6)' : fill; ctx.fill();
      ctx.lineWidth = shape === 'anneau' ? 3.5 : 2; ctx.strokeStyle = shape === 'anneau' && !ready ? '#8a90b8' : color; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(r * 1.05, 0); ctx.lineTo(r * 1.7, 0); ctx.stroke(); // indique la direction
      return;
    }
    const pts = shape === 'fleche' ? [r * 1.6, 0, -r, r, -r * 0.35, 0, -r, -r]
      : shape === 'etoile' ? [r * 1.6, 0, r * 0.4, r * 0.4, 0, r * 1.2, -r * 0.4, r * 0.4, -r * 1.2, 0, -r * 0.4, -r * 0.4, 0, -r * 1.2, r * 0.4, -r * 0.4]
      : shape === 'eclair' ? [r * 1.6, -r * 0.2, r * 0.1, -r * 0.1, r * 0.5, -r, -r * 1.4, r * 0.2, -r * 0.1, r * 0.1, -r * 0.5, r]
      : [r * 1.5, 0, 0, r, -r, 0, 0, -r];
    poly(ctx, pts, fill);
    ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.strokeStyle = color; ctx.stroke();
  },
  chaser(ctx, r) { poly(ctx, [r * 1.3, 0, -r, r, -r * 0.4, 0, -r, -r], PAL.red); },
  charger(ctx, r) { poly(ctx, [r * 1.8, 0, 0, r, 0, r * 0.45, -r * 1.4, r * 0.45, -r * 1.4, -r * 0.45, 0, -r * 0.45, 0, -r], PAL.red); },
  shooter(ctx, r) {
    poly(ctx, [r, r, -r, r, -r, -r, r, -r], PAL.red);
    poly(ctx, [r * 1.6, r * 0.3, r, r * 0.3, r, -r * 0.3, r * 1.6, -r * 0.3], PAL.yellow);
  },
  // Colosse : hexagone massif orienté vers le joueur. Gris = intouchable (il vient d'être blessé).
  boss(ctx, r, e) {
    const hurt = e && e.inv > 0, pts = []; for (let i = 0; i < 6; i++) pts.push(Math.cos(i * Math.PI / 3) * r * 1.08, Math.sin(i * Math.PI / 3) * r * 1.08);
    poly(ctx, pts, hurt ? '#5a6088' : PAL.red);
    poly(ctx, [r * 0.75, 0, 0, r * 0.45, -r * 0.35, 0, 0, -r * 0.45], hurt ? '#8a90b8' : PAL.bg);
    ctx.fillStyle = e && e.state === 'stun' ? PAL.white : PAL.yellow; ctx.beginPath(); ctx.arc(r * 0.2, 0, r * 0.16, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); for (let i = 0; i < 12; i += 2) ctx[i ? 'lineTo' : 'moveTo'](pts[i], pts[i + 1]); ctx.closePath();
  },
  bullet(ctx, r) {
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = PAL.yellow; ctx.fill();
  },
};
