// Vérifie la syntaxe de tous les modules et interdit le DOM dans le moteur.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { stamp } from './stamp.mjs';

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : p; });
const files = [...walk('src'), ...walk('test'), ...walk('scripts'), ...walk('server'), 'server.mjs', 'sw.js'].filter((f) => /\.m?js$/.test(f));
let bad = 0;
for (const f of files) {
  try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); }
  catch (e) { bad++; console.error(String(e.stderr)); }
  if (f.startsWith(join('src', 'engine')) && /\b(window|document|localStorage|performance|AudioContext|canvas)\b/.test(readFileSync(f, 'utf8'))) {
    bad++; console.error(`${f}: le moteur ne doit référencer ni DOM ni plateforme`);
  }
  // Même résultat sur toutes les machines : pas de fonction mathématique dont le dernier chiffre dépend du navigateur.
  if (f.startsWith(join('src', 'engine')) && !f.endsWith('dmath.js') && /Math\.(sin|cos|tan|atan|atan2|asin|acos|exp|pow|log|hypot|cbrt)\b|\*\*/.test(readFileSync(f, 'utf8'))) {
    bad++; console.error(`${f}: utiliser dmath.js (sin, cos, atan2, exp, hypot) pour rester rejouable à l'identique`);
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

// Hors ligne : sw.js doit lister tous les fichiers du jeu, et rien qui n'existe pas.
const sw = readFileSync('sw.js', 'utf8');
const listed = [...sw.slice(sw.indexOf('FILES = ['), sw.indexOf('];')).matchAll(/'([^']+)'/g)].map((m) => m[1]).filter((f) => f !== './');
const needed = [...walk('src'), ...walk('assets'), ...walk('icons').filter((f) => f.endsWith('.png')), 'index.html', 'manifest.webmanifest'].map((f) => f.split('\\').join('/'));
const missing = needed.filter((f) => !listed.includes(f)), ghost = listed.filter((f) => !needed.includes(f));
if (missing.length || ghost.length) { console.error('sw.js : fichiers manquants', missing, 'fichiers inexistants', ghost); process.exit(1); }
JSON.parse(readFileSync('manifest.webmanifest', 'utf8'));
console.log(`check: hors ligne, ${listed.length} fichiers en cache`);

if (!sw.includes(`'${stamp()}'`)) { console.error('sw.js : empreinte périmée, lancer « npm run stamp » avant de publier'); process.exit(1); }
