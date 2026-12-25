// Niveaux : même arène, mais un mélange d'ennemis et un rythme différents. Chaque niveau a son record,
// et se débloque en atteignant un score dans le niveau précédent.
import { CFG } from './config.js';

export const LEVELS = [
  { id: 'arene', name: 'ARÈNE', desc: 'le mélange d\'origine', bg: '#0b0d1a' },
  { id: 'essaim', name: 'ESSAIM', desc: 'que des chasseurs, en nombre', bg: '#100b1c', unlock: { level: 'arene', score: 500 },
    chargerW: 0, shooterW: 0, spawnMul: 0.6, waveExtra: 2 },
  { id: 'mitraille', name: 'MITRAILLE', desc: 'des tireurs dès le début', bg: '#0a1418', unlock: { level: 'essaim', score: 1000 },
    chargerW: 0.1, shooterW: 0.5, shooterFrom: 0 },
  { id: 'ruee', name: 'RUÉE', desc: 'des chargeurs dès le début', bg: '#150b12', unlock: { level: 'mitraille', score: 1500 },
    chargerW: 0.55, chargerFrom: 0, shooterW: 0.1 },
];
export const level = (id) => LEVELS.find((l) => l.id === id) || LEVELS[0];

// Réglages complets d'un niveau, valeurs par défaut comprises. C'est ce que lit la simulation.
export function levelRules(id) {
  const l = level(id);
  return { id: l.id, bg: l.bg, chargerW: l.chargerW ?? CFG.charger.weight, chargerFrom: l.chargerFrom ?? CFG.charger.from,
    shooterW: l.shooterW ?? CFG.shooter.weight, shooterFrom: l.shooterFrom ?? CFG.shooter.from, spawnMul: l.spawnMul ?? 1, waveExtra: l.waveExtra ?? 0 };
}

export const levelUnlocked = (meta, id) => { const u = level(id).unlock; return !u || (meta.levelBest[u.level] || 0) >= u.score; };
