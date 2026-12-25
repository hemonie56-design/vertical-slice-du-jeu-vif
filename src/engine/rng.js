// mulberry32 : générateur déterministe, pour des runs rejouables et testables.
export function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Générateur dérivé : un tirage indépendant par événement (n° d'apparition, de vague, de carte...). Deux joueurs
// sur la même graine voient donc les mêmes ennemis et les mêmes cartes, quoi que chacun fasse entre-temps.
export const SALT = { spawn: 1, wave: 2, card: 3, boss: 4 };
export const rngAt = (seed, salt, n) => makeRng((Math.imul(seed ^ Math.imul(salt, 0x85ebca6b), 0x9e3779b1) + Math.imul(n + 1, 0xc2b2ae35)) >>> 0);
