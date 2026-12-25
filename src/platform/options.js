// Réglages de confort, propres à l'appareil. Le système d'exploitation peut demander moins de mouvement : on le respecte par défaut.
const KEY = 'vif.opts';
const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const opts = { shake: !calm, flash: !calm, vibrate: true, contrast: false, stick: false, tuto: false };
try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); for (const k in opts) if (typeof o[k] === 'boolean') opts[k] = o[k]; } catch { /* réglages par défaut */ }

export function setOpt(k, v) { if (!(k in opts)) return; opts[k] = v; try { localStorage.setItem(KEY, JSON.stringify(opts)); } catch { /* reste en mémoire */ } }
export const canVibrate = () => typeof navigator.vibrate === 'function' && navigator.maxTouchPoints > 0;
const BUZZ = { kill: 12, clutch: 25, shield: 60, bosshit: 35, bossdown: [40, 40, 80], death: 120 };
export function buzz(type) { if (opts.vibrate && BUZZ[type] && canVibrate()) { try { navigator.vibrate(BUZZ[type]); } catch { /* sans importance */ } } }
