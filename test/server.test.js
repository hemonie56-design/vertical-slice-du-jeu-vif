// Serveur du classement, testé sans Cloudflare : une petite base SQLite en mémoire imite D1.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createSim, step } from '../src/engine/sim.js';
import { choose } from '../src/engine/upgrades.js';
import { createRec, recStep, recPick, recData, RULES } from '../src/engine/replay.js';
import { challengeOf, NEUTRAL } from '../src/engine/meta.js';
import { CFG } from '../src/engine/config.js';
import worker from '../server/worker.js';

const sqlite = await import('node:sqlite').catch(() => null);
const skip = sqlite ? false : 'node:sqlite absent de cette version de Node';

function fakeEnv() {
  const db = new sqlite.DatabaseSync(':memory:'); db.exec(readFileSync('server/schema.sql', 'utf8'));
  // D1 numérote ses paramètres (?1, ?2) ; ici on les remet dans l'ordre d'apparition.
  const prepare = (sql) => { const order = []; const st = db.prepare(sql.replace(/\?(\d+)/g, (_, n) => { order.push(n - 1); return '?'; })); let a = [];
    const o = { bind: (...v) => { a = order.map((i) => v[i]); return o; }, all: async () => ({ results: st.all(...a) }), first: async () => st.get(...a) ?? null, run: async () => ({ meta: { changes: Number(st.run(...a).changes) } }) }; return o; };
  return { DB: { prepare }, db };
}
function record(seed, level, diff) {
  const s = createSim(seed, NEUTRAL, level, diff), rec = createRec();
  for (let i = 0; i < 40000 && !s.over; i++) { if (s.choice) { choose(s, 0); recPick(rec, 0); } step(s, recStep(rec, { ax: 480 + Math.round(200 * Math.sin(i / 90)), ay: 270 + Math.round(120 * Math.cos(i / 70)), dash: i % 90 === 0 }), CFG.DT); s.events.length = 0; }
  assert.ok(s.over); return { run: JSON.parse(JSON.stringify(recData(rec))), score: s.score };
}
const P = (n) => `joueur-de-test-000${n}`;
const post = async (env, b) => { const r = await worker.fetch(new Request('http://x/score', { method: 'POST', body: JSON.stringify({ rules: RULES, perm: {}, skin: 'cyan', ...b }) }), env); return [r.status, await r.json()]; };

test('classement : NORMAL, EXTRÊME et défi sont rejoués et rangés dans leur propre tableau', { skip }, async () => {
  const env = fakeEnv(), day = new Date().toISOString().slice(0, 10), c = challengeOf(day);
  for (const [n, body, board] of [[1, { seed: 7, level: 'arene', diff: 'nor' }, 'arene'], [2, { seed: 7, level: 'arene', diff: 'ext' }, 'arene:ext'], [3, { seed: c.seed, level: c.level, diff: c.diff, defi: day }, 'defi']]) {
    const g = record(body.seed, body.level, body.diff), [st, out] = await post(env, { p: P(n), ...body, run: g.run });
    assert.equal(st, 200, JSON.stringify(out)); assert.equal(out.level, board); assert.equal(out.score, g.score); assert.equal(out.me.today.rank, 1);
  }
});

test('classement : copie, envoi trop rapide, défi truqué, DÉCOUVERTE et vieille version sont refusés', { skip }, async () => {
  const env = fakeEnv(), day = new Date().toISOString().slice(0, 10), base = { seed: 7, level: 'arene', diff: 'nor' }, g = record(7, 'arene', 'nor'), h = record(8, 'arene', 'nor');
  assert.equal((await post(env, { p: P(1), ...base, run: g.run }))[0], 200);
  assert.equal((await post(env, { p: P(2), ...base, run: g.run }))[1].error, 'duplicate');
  assert.equal((await post(env, { p: P(1), ...base, seed: 8, run: h.run }))[1].error, 'too fast');
  env.db.exec('UPDATE runs SET created = created - 3600000');
  assert.equal((await post(env, { p: P(1), ...base, seed: 8, run: h.run }))[0], 200);
  assert.equal((await post(env, { p: P(3), ...base, defi: day, seed: 1, run: g.run }))[1].error, 'defi');
  assert.equal((await post(env, { p: P(3), ...base, diff: 'dec', run: g.run }))[1].error, 'diff');
  assert.equal((await post(env, { p: P(3), ...base, rules: RULES - 1, run: g.run }))[0], 409);
  assert.equal(env.db.prepare('SELECT COUNT(*) AS n FROM scores').get().n, 1);
});
