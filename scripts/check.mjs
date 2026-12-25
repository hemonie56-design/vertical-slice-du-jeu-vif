// Vérifie la syntaxe de tous les modules et interdit le DOM dans le moteur.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : p; });
const files = [...walk('src'), ...walk('test'), ...walk('scripts'), 'server.mjs'].filter((f) => /\.m?js$/.test(f));
let bad = 0;
for (const f of files) {
  try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); }
  catch (e) { bad++; console.error(String(e.stderr)); }
  if (f.startsWith(join('src', 'engine')) && /\b(window|document|localStorage|performance|AudioContext|canvas)\b/.test(readFileSync(f, 'utf8'))) {
    bad++; console.error(`${f}: le moteur ne doit référencer ni DOM ni plateforme`);
  }
  // Déterminisme : dans le moteur, le hasard passe par s.rng et le temps par dt.
  if (f.startsWith(join('src', 'engine')) && /Math\.random|Date\.now|new Date|setTimeout|setInterval/.test(readFileSync(f, 'utf8'))) {
    bad++; console.error(`${f}: hasard ou horloge hors simulation interdits dans le moteur`);
  }
}
console.log(`check: ${files.length} fichiers, ${bad} erreur(s)`);
if (bad) process.exit(1);

// Zéro dépendance : package.json ne doit rien déclarer.
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
if (Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }).length) { console.error('package.json : aucune dépendance autorisée'); process.exit(1); }
