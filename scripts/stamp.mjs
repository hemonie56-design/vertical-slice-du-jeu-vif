// Empreinte du jeu : tout changement d'un fichier servi change le nom du cache, donc déclenche la mise à jour chez les joueurs.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export function stamp() {
  const sw = readFileSync('sw.js', 'utf8'), h = createHash('sha256').update(sw.replace(/vif-[0-9a-f]{8}/, ''));
  for (const m of sw.slice(sw.indexOf('FILES = ['), sw.indexOf('];')).matchAll(/'([^']+)'/g)) if (m[1] !== './') h.update(readFileSync(m[1]));
  return `vif-${h.digest('hex').slice(0, 8)}`;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) { const v = stamp(); writeFileSync('sw.js', readFileSync('sw.js', 'utf8').replace(/vif-[0-9a-f]{8}/, v)); console.log(`version ${v}`); }
