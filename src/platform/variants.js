// Variantes de test A/B : une seule valeur change par variante. Choix par l'URL : ?v=B1
// Sert aussi à scripts/ab.mjs (aucun DOM ici).
import { CFG } from '../engine/config.js';

export const VARIANTS = {
  A: [],                              // référence
  B1: [['graze', 'r', 40]],           // frôlement plus large (34 -> 40)
  B2: [['player', 'dashCd', 0.7]],    // dash plus fréquent (0,85 -> 0,7)
  B3: [['spawn', 'every', 1.0]],      // début plus dense (1,3 -> 1,0)
};
const BASE = VARIANTS.B1.concat(VARIANTS.B2, VARIANTS.B3).map(([a, b]) => [a, b, CFG[a][b]]);

export function setVariant(id) {
  const key = VARIANTS[String(id).toUpperCase()] ? String(id).toUpperCase() : 'A';
  for (const [a, b, v] of BASE) CFG[a][b] = v;
  for (const [a, b, v] of VARIANTS[key]) CFG[a][b] = v;
  return key;
}
