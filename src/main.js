// Assemblage : machine à états (title -> run -> over), boucle à pas fixe, câblage des événements.
import { CFG } from './engine/config.js';
import { createSim, step } from './engine/sim.js';
import { createFx, fxEvent, fxTrail, fxUpdate, fxTimeScale } from './render/fx.js';
import { fitView, drawWorld } from './render/renderer.js';
import { drawHud, drawTitle, drawOver, inSoundZone } from './ui/screens.js';
import { audioUnlock, audioToggle, audioMuted, sfxEvent } from './audio/sfx.js';
import { createInput } from './platform/input.js';
import { loadSave, recordRun, logMarkdown } from './platform/storage.js';
import { setVariant } from './platform/variants.js';

const canvas = document.getElementById('game'), ctx = canvas.getContext('2d');
const RETRY_LOCK = 0.4; // évite de relancer par le clic (ou le tap) de panique donné à la mort
let view = fitView(canvas);
const query = new URLSearchParams(location.search);
const input = createInput(canvas, () => view, query.get('touch') === 'rel');
const variant = setVariant(query.get('v') || 'A');
const app = { state: 'title', variant, sim: createSim(1), fx: createFx(), result: { record: false, best: 0, n: 0 }, by: '', copied: false, overT: 0, acc: 0, best: loadSave().best };

function startRun() {
  app.sim = createSim((Math.random() * 2 ** 32) >>> 0);
  app.fx = createFx(); app.acc = 0; app.by = ''; app.copied = false; app.best = loadSave().best; app.state = 'run';
  input.consumeDash(); // le clic qui lance la run ne doit pas dasher
}
function endRun() { app.result = recordRun(app.sim, { variant, entry: !input.touch ? 'souris' : input.relative ? 'tactile relatif' : 'tactile direct', by: app.by }); app.overT = 0; app.state = 'over'; }

input.onGesture = audioUnlock;
input.onAction = (pos) => {
  if (app.state !== 'run' && inSoundZone(pos)) { audioToggle(); return; }
  if (app.state === 'title' || (app.state === 'over' && app.overT > RETRY_LOCK)) startRun();
};
input.onKey = (code) => {
  if (code === 'KeyM') audioToggle();
  if (code === 'KeyR' && app.state !== 'title') startRun();
  if (code === 'KeyL' && app.state !== 'run') {
    const md = logMarkdown(); console.log(md);
    navigator.clipboard?.writeText(md).then(() => { app.copied = true; }, () => {});
  }
};

let last = performance.now();
function frame(now) {
  const real = Math.min(0.05, (now - last) / 1000); last = now;
  view = fitView(canvas);
  const { sim, fx } = app;
  fxUpdate(fx, real);
  if (app.state === 'run') {
    if (fx.hitstop > 0) fx.hitstop -= real;
    else {
      app.acc += real * fxTimeScale(fx);
      while (app.acc >= CFG.DT && !sim.over && fx.hitstop <= 0) {
        if (input.relative && input.touch && input.buf > 0 && sim.player.dashCd <= 0 && sim.player.dashT <= 0) input.leadDash(sim.player, CFG.player.dashDist);
        step(sim, input.sample(), CFG.DT);
        app.acc -= CFG.DT;
        fxTrail(fx, sim.player);
        for (const ev of sim.events) {
          if (ev.type === 'dash') input.consumeDash();
          if (ev.type === 'death') app.by = ev.by;
          fxEvent(fx, ev); sfxEvent(ev);
        }
        sim.events.length = 0;
      }
      input.tick(real); // le tampon de dash ne s'écoule pas pendant le hitstop
      if (sim.over) endRun();
    }
  } else {
    if (fx.hitstop > 0) fx.hitstop -= real;
    app.overT += real;
  }
  const ui = { touch: input.touch, relative: input.relative, muted: audioMuted(), variant, portrait: canvas.clientHeight > canvas.clientWidth, by: app.by, copied: app.copied };
  drawWorld(ctx, view, sim, fx, app.state === 'run' ? { x: input.ax, y: input.ay } : null);
  if (app.state === 'run') drawHud(ctx, sim, app.best, ui);
  else if (app.state === 'title') drawTitle(ctx, now / 1000, loadSave(), ui);
  else if (app.overT > 0.25) drawOver(ctx, now / 1000, sim, app.result, app.overT > RETRY_LOCK, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__vif = app; // pour les tests de bout en bout
