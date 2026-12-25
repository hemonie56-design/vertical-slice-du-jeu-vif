// Serveur du classement mondial (Cloudflare Workers + D1).
// Il ne fait pas confiance au score envoyé : il rejoue la partie avec le même moteur que le jeu et garde le score
// qu'il obtient lui-même. Aucun texte libre n'est accepté : le pseudo est fabriqué ici à partir de l'identifiant.
//   GET  /top?level=arene&p=<identifiant>   → les 20 meilleurs du jour et de toujours, et le rang du joueur
//   level vaut arene, essaim... (NORMAL), arene:ext... (EXTRÊME) ou defi (défi du jour)
//   POST /score  { rules, p, level, diff, defi, seed, perm, skin, run }   → même réponse, après enregistrement
import { replay, RULES } from '../src/engine/replay.js';
import { normalizeMeta, loadoutFrom, SKINS, NEUTRAL, challengeOf } from '../src/engine/meta.js';
import { LEVELS, recordKey } from '../src/engine/levels.js';

const TOP = 20, MAX_BODY = 600000;
const ORIGINS = [/^https:\/\/[a-z0-9-]+\.github\.io$/, /^http:\/\/localhost(:\d+)?$/, /^http:\/\/127\.0\.0\.1(:\d+)?$/];
const WORDS = ['Vif', 'Nova', 'Pixel', 'Flash', 'Orbit', 'Blitz', 'Neon', 'Zen', 'Astro', 'Turbo', 'Echo', 'Volt', 'Luna', 'Rush', 'Dash', 'Comet',
  'Laser', 'Storm', 'Spark', 'Ghost', 'Frost', 'Ember', 'Prism', 'Atlas', 'Bolt', 'Drift', 'Pulse', 'Quark', 'Vortex', 'Zephyr', 'Onyx', 'Halo'];

const BOARDS = ['defi', ...LEVELS.flatMap((l) => [l.id, recordKey(l.id, 'ext')])]; // DÉCOUVERTE n'est pas classée
const hex = (buf, n) => [...new Uint8Array(buf).slice(0, n)].map((b) => b.toString(16).padStart(2, '0')).join('');
const sha = (s) => crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));

const cors = (req) => {
  const o = req.headers.get('Origin') || '';
  return { 'Access-Control-Allow-Origin': ORIGINS.some((r) => r.test(o)) ? o : 'null', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' };
};
const json = (req, body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors(req) } });

// Empreinte de l'identifiant : c'est elle qui est stockée, et c'est d'elle que vient le pseudo.
async function identity(p) {
  if (typeof p !== 'string' || !/^[a-zA-Z0-9-]{16,64}$/.test(p)) return null;
  const h = new Uint8Array(await sha(`vif:${p}`));
  return { key: hex(h.buffer, 16), name: `${WORDS[h[16] % WORDS.length]}-${WORDS[h[19] % WORDS.length]}-${String(((h[17] << 8) | h[18]) % 1000).padStart(3, '0')}` };
}

async function board(env, level, day, me) {
  const all = await env.DB.prepare('SELECT name, skin, MAX(score) AS score FROM scores WHERE level = ?1 GROUP BY player ORDER BY score DESC, MIN(created) LIMIT ?2').bind(level, TOP).all();
  const today = await env.DB.prepare('SELECT name, skin, score FROM scores WHERE level = ?1 AND day = ?2 ORDER BY score DESC, created LIMIT ?3').bind(level, day, TOP).all();
  const out = { level, day, all: all.results, today: today.results, me: null };
  if (me) {
    const a = await env.DB.prepare('SELECT MAX(score) AS s FROM scores WHERE level = ?1 AND player = ?2').bind(level, me.key).first();
    const d = await env.DB.prepare('SELECT score AS s FROM scores WHERE level = ?1 AND player = ?2 AND day = ?3').bind(level, me.key, day).first();
    out.me = { name: me.name, all: null, today: null };
    if (a && a.s !== null) { const r = await env.DB.prepare('SELECT COUNT(*) AS n FROM (SELECT MAX(score) AS s FROM scores WHERE level = ?1 GROUP BY player) WHERE s > ?2').bind(level, a.s).first(); out.me.all = { score: a.s, rank: r.n + 1 }; }
    if (d) { const r = await env.DB.prepare('SELECT COUNT(*) AS n FROM scores WHERE level = ?1 AND day = ?2 AND score > ?3').bind(level, day, d.s).first(); out.me.today = { score: d.s, rank: r.n + 1 }; }
  }
  return out;
}

export default {
  async fetch(req, env) {
    try {
      const url = new URL(req.url), day = new Date().toISOString().slice(0, 10);
      if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
      if (req.method === 'GET' && url.pathname === '/top') {
        const level = url.searchParams.get('level');
        if (!BOARDS.includes(level)) return json(req, { error: 'level' }, 400);
        return json(req, await board(env, level, day, await identity(url.searchParams.get('p'))));
      }
      if (req.method === 'POST' && url.pathname === '/score') {
        if (Number(req.headers.get('Content-Length')) > MAX_BODY) return json(req, { error: 'size' }, 413);
        const text = await req.text();
        if (text.length > MAX_BODY) return json(req, { error: 'size' }, 413);
        let b; try { b = JSON.parse(text); } catch { return json(req, { error: 'json' }, 400); }
        if (!b || b.rules !== RULES) return json(req, { error: 'version' }, 409); // jeu pas à jour : le joueur doit recharger
        const me = await identity(b.p);
        if (!me || !LEVELS.some((l) => l.id === b.level) || !Number.isInteger(b.seed)) return json(req, { error: 'fields' }, 400);
        const df = b.diff === 'ext' ? 'ext' : b.diff === 'nor' ? 'nor' : null;
        if (!df) return json(req, { error: 'diff' }, 400);
        // Défi du jour : graine, niveau et équipement sont imposés. La veille est acceptée une heure, le temps de finir sa partie.
        const late = new Date(Date.now() - 3600000).toISOString().slice(0, 10), defiDay = b.defi ? [day, late].find((d) => d === b.defi) : '';
        if (b.defi) { const c = defiDay && challengeOf(defiDay); if (!c || c.seed !== b.seed || c.level !== b.level || c.diff !== df) return json(req, { error: 'defi' }, 400); }
        // Une partie ne compte qu'une fois, et on ne peut pas en envoyer plus vite qu'on ne joue.
        const now = Date.now(), hash = hex(await sha(JSON.stringify([b.seed, b.level, df, b.run])), 16);
        const prev = await env.DB.prepare('SELECT created FROM runs WHERE player = ?1 ORDER BY created DESC LIMIT 1').bind(me.key).first();
        if (prev && b.run && now - prev.created < Math.min(3600, (Number(b.run.n) || 0) / 120) * 800) return json(req, { error: 'too fast' }, 429);
        const seen = await env.DB.prepare('INSERT INTO runs (hash, player, created) VALUES (?1, ?2, ?3) ON CONFLICT (hash) DO NOTHING').bind(hash, me.key, now).run();
        if (!seen.meta.changes) return json(req, { error: 'duplicate' }, 422);
        // L'équipement annoncé est ramené à ce que le jeu permet ; le serveur ne peut pas vérifier qu'il a été gagné.
        const skin = typeof b.skin === 'string' && SKINS[b.skin] ? b.skin : 'cyan';
        const meta = normalizeMeta({ perm: b.perm, skins: ['cyan', skin], skin });
        const sim = replay(b.seed, defiDay ? NEUTRAL : loadoutFrom(meta), b.level, b.run, df);
        const key = defiDay ? 'defi' : recordKey(b.level, df), on = defiDay || day;
        if (!sim) return json(req, { error: 'replay' }, 422);
        await env.DB.prepare('INSERT INTO scores (player, level, day, score, name, skin, t, created) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8) ' +
          'ON CONFLICT (player, level, day) DO UPDATE SET score = excluded.score, skin = excluded.skin, t = excluded.t, created = excluded.created WHERE excluded.score > scores.score')
          .bind(me.key, key, on, sim.score, me.name, defiDay ? 'cyan' : skin, Math.round(sim.t * 10) / 10, Date.now()).run();
        return json(req, { ...(await board(env, key, on, me)), score: sim.score });
      }
      return json(req, { error: 'not found' }, 404);
    } catch (e) {
      return json(req, { error: 'server' }, 500);
    }
  },
};
