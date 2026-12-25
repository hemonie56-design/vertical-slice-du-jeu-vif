// Variantes de test A/B : une seule valeur change par variante. Choix par l'URL : ?v=B1
// Sert aussi à scripts/ab.mjs (aucun DOM ici).
import { CFG } from '../engine/config.js';

export const VARIANTS = {
  A: [],                              // référence
  B1: [['graze', 'r', 40]],           // frôlement plus large (34 -> 40)
};
// Historique : B2 (dash rechargé en 0,7 s) est devenue la référence ; B3 (début plus dense) a été écartée au playtest.
const BASE = Object.values(VARIANTS).flat().map(([a, b]) => [a, b, CFG[a][b]]);

export function setVariant(id) {
  const key = VARIANTS[String(id).toUpperCase()] ? String(id).toUpperCase() : 'A';
  for (const [a, b, v] of BASE) CFG[a][b] = v;
  for (const [a, b, v] of VARIANTS[key]) CFG[a][b] = v;
  return key;
}
