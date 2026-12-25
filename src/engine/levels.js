// Niveaux : même arène, mais un mélange d'ennemis et un rythme différents. Chaque niveau a son record,
// et se débloque en atteignant un score dans le niveau précédent.
import { CFG } from './config.js';

export const LEVELS = [
  { id: 'arene', name: 'ARÈNE', bg: '#0b0d1a' },
  { id: 'essaim', name: 'ESSAIM', bg: '#100b1c', unlock: { level: 'arene', score: 500 },
    chargerW: 0, shooterW: 0, spawnMul: 0.6, waveExtra: 2 },
  { id: 'mitraille', name: 'MITRAILLE', bg: '#0a1418', unlock: { level: 'essaim', score: 1000 },
    chargerW: 0.1, shooterW: 0.5, shooterFrom: 0 },
  { id: 'ruee', name: 'RUÉE', bg: '#150b12', unlock: { level: 'mitraille', score: 1500 },
    chargerW: 0.55, chargerFrom: 0, shooterW: 0.1 },
];

// Difficultés : mêmes règles, autre pression. Les records sont séparés (voir recordKey).
// ban : cartes jamais proposées ; tele : durée des annonces d'attaque du boss ; score et shards : ce que rapporte la partie.
export const DIFFS = [
  { id: 'dec', name: 'DÉCOUVERTE', desc: 'Plus lent, 2 boucliers. Pour apprendre.', enemySpeed: 0.8, spawnMul: 1.4, minEvery: 0.6, waveAdd: -1, waveMax: 5, waveTele: 1.2, aim: 1.1, lock: 0.4,
    shield: 2, ban: ['pacte', 'verre', 'surchauffe'], score: 0.7, shards: 0.85, bossAt: 30, bossHp: 3, tele: 1.2 },
  { id: 'nor', name: 'NORMAL', desc: 'Le vrai VIF.', enemySpeed: 1, spawnMul: 1, minEvery: CFG.spawn.minEvery, waveAdd: 0, waveMax: CFG.spawn.waveMax, waveTele: CFG.spawn.waveTelegraph, aim: CFG.charger.aim, lock: CFG.charger.lock,
    shield: 0, ban: [], score: 1, shards: 1, bossAt: 40, bossHp: 3, tele: 1 },
  { id: 'ext', name: 'EXTRÊME', desc: 'Plus rapide. Points x1,5.', enemySpeed: 1.15, spawnMul: 0.85, minEvery: 0.3, waveAdd: 1, waveMax: 10, waveTele: 0.75, aim: 0.65, lock: 0.25,
    shield: 0, ban: ['bouclier'], score: 1.5, shards: 1.2, bossAt: 40, bossHp: 5, tele: 0.8 },
];
export const diff = (id) => DIFFS.find((d) => d.id === id) || DIFFS[1];
export const recordKey = (levelId, diffId) => (diffId === 'nor' ? levelId : `${levelId}:${diffId}`); // NORMAL garde la clé d'origine
// EXTRÊME s'ouvre après un boss vaincu ou 60 s de survie, hors DÉCOUVERTE.
export const diffUnlocked = (meta, id) => id !== 'ext' || !!meta.extreme;

export const level = (id) => LEVELS.find((l) => l.id === id) || LEVELS[0];

// Réglages complets d'un niveau, valeurs par défaut comprises. C'est ce que lit la simulation.
export function levelRules(id) {
  const l = level(id);
  return { id: l.id, name: l.name, bg: l.bg, chargerW: l.chargerW ?? CFG.charger.weight, chargerFrom: l.chargerFrom ?? CFG.charger.from,
    shooterW: l.shooterW ?? CFG.shooter.weight, shooterFrom: l.shooterFrom ?? CFG.shooter.from, spawnMul: l.spawnMul ?? 1, waveExtra: l.waveExtra ?? 0 };
}

export const levelUnlocked = (meta, id) => { const u = level(id).unlock; return !u || Math.max(meta.levelBest[u.level] || 0, meta.levelBest[`${u.level}:dec`] || 0) >= u.score; }; // EXTRÊME ne compte pas : son score est majoré
