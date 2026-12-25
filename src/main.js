// Assemblage : machine à états (title / shop / pass -> run -> over), boucle à pas fixe, câblage des événements.
import { CFG } from './engine/config.js';
import { createSim, step } from './engine/sim.js';
import { choose, reroll } from './engine/upgrades.js';
import { loadoutFrom, SKINS } from './engine/meta.js';
import { createFx, fxEvent, fxTrail, fxUpdate, fxTimeScale } from './render/fx.js';
import { fitView, drawWorld } from './render/renderer.js';
import { setLang, nextLang } from './ui/i18n.js';
import { createRec, recStep, recPick, recData, REROLL } from './engine/replay.js';
import { board, boardEnabled, loadBoard, submitRun } from './platform/leaderboard.js';
import { beginUi, hit, drawHud, drawChoice, drawTitle, drawShop, drawPass, drawBoard, drawOver, inSoundZone } from './ui/screens.js';
import { audioUnlock, audioToggle, audioMuted, sfxEvent } from './audio/sfx.js';
import { createInput } from './platform/input.js';
import { loadSave, recordRun, logMarkdown, daily, claimDailyBonus, buy, setSkin, claimPass, missions, purchaseSkin, setLevel, levelBest } from './platform/storage.js';
import { setVariant } from './platform/variants.js';
import { initInstall, installState, promptInstall } from './platform/install.js';

const canvas = document.getElementById('game'), ctx = canvas.getContext('2d');
initInstall();
// Illustration de l'écran titre : facultative, le jeu s'affiche sans elle si elle ne charge pas.
const art = new Image(); art.src = './assets/keyart.jpg';
const RETRY_LOCK = 0.4;   // évite de relancer par le clic (ou le tap) de panique donné à la mort
const RESUME = 0.5;       // pause après un choix de carte, le temps de reprendre la main
const query = new URLSearchParams(location.search);
let view = fitView(canvas);
const input = createInput(canvas, () => view, query.get('touch') === 'rel');
const variant = setVariant(query.get('v') || 'A');
const app = { state: 'title', from: 'title', variant, sim: createSim(1), fx: createFx(), result: null, by: '', copied: false, skinFocus: '', rec: createRec(), rank: null, runInfo: null, overT: 0, resume: 0, acc: 0, best: 0 };

function startRun() {
  const meta = loadSave().meta, seed = (Math.random() * 2 ** 32) >>> 0;
  app.sim = createSim(seed, loadoutFrom(meta), meta.level);
  app.rec = createRec(); app.rank = null; // tout ce qu'il faut pour que le serveur du classement rejoue la partie
  app.runInfo = { level: meta.level, seed, perm: { ...meta.perm }, skin: meta.skin };
  app.fx = createFx(); app.acc = 0; app.resume = 0; app.by = ''; app.copied = false; app.best = levelBest(); app.state = 'run';
  input.consumeDash(); // le clic qui lance la run ne doit pas dasher
}
function endRun() {
  app.result = recordRun(app.sim, { variant, entry: !input.touch ? 'souris' : input.relative ? 'tactile relatif' : 'tactile direct', by: app.by });
  app.overT = 0; app.state = 'over';
  if (boardEnabled() && variant === 'A') { const sim = app.sim; submitRun({ ...app.runInfo, run: recData(app.rec) }).then((me) => { if (app.sim === sim) app.rank = me; }); }
}
function pick(i) {
  if (!choose(app.sim, i)) return;
  recPick(app.rec, i);
  drain(); app.resume = RESUME; input.consumeDash();
}
function drain() {
  const { sim, fx } = app;
  for (const ev of sim.events) {
    if (ev.type === 'dash') input.consumeDash();
    if (ev.type === 'death') app.by = ev.by;
    fxEvent(fx, ev); sfxEvent(ev);
  }
  sim.events.length = 0;
}
const open = (screen) => { if (screen === 'board') loadBoard(loadSave().meta.level); app.skinFocus = loadSave().meta.skin; app.from = app.state === 'over' ? 'over' : 'title'; app.state = screen; sfxEvent({ type: 'ui' }); };

// Langue : celle choisie par le joueur, sinon celle du téléphone, sinon l'anglais.
{ let saved = null; try { saved = localStorage.getItem('vif.lang'); } catch { /* stockage indisponible */ } setLang(saved || (navigator.language || 'en').slice(0, 2).toLowerCase()); }
input.onGesture = audioUnlock;
input.onAction = (pos) => {
  const id = hit(pos);
  if (app.state === 'run') {
    if (!app.sim.choice) return;
    input.consumeDash();
    if (id && id.startsWith('card')) pick(Number(id.slice(4)));
    else if (id === 'reroll' && reroll(app.sim)) { recPick(app.rec, REROLL); drain(); }
    else if (id === 'quit') { app.state = 'title'; sfxEvent({ type: 'ui' }); } // abandon : la partie n'est pas comptée
    return;
  }
  if (inSoundZone(pos)) { audioToggle(); return; }
  if (app.state === 'title') {
    if (id === 'daily') { if (claimDailyBonus()) sfxEvent({ type: 'reward' }); }
    else if (id === 'shop' || id === 'pass' || id === 'board') open(id);
    else if (id === 'install') promptInstall();
    else if (id === 'lang') { try { localStorage.setItem('vif.lang', nextLang()); } catch { /* stockage indisponible */ } sfxEvent({ type: 'ui' }); }
    else if (id && id.startsWith('level:')) { if (setLevel(id.slice(6))) sfxEvent({ type: 'ui' }); }
    else if (id === 'play' || pos === null) startRun();
  } else if (app.state === 'shop' || app.state === 'pass' || app.state === 'board') {
    if (id === 'back') app.state = app.from;
    else if (id && id.startsWith('board:')) { loadBoard(id.slice(6)); sfxEvent({ type: 'ui' }); }
    else if (id && id.startsWith('buy:')) { if (buy(id.slice(4))) sfxEvent({ type: 'reward' }); }
    else if (id && id.startsWith('skin:')) { app.skinFocus = id.slice(5); setSkin(app.skinFocus); sfxEvent({ type: 'ui' }); } // posséder = choisir ; sinon on regarde sa fiche
    else if (id && id.startsWith('buyskin:')) { if (purchaseSkin(id.slice(8))) sfxEvent({ type: 'reward' }); }
    else if (id && id.startsWith('claim:')) { if (claimPass(Number(id.slice(6)))) sfxEvent({ type: 'reward' }); }
  } else if (app.state === 'over' && app.overT > RETRY_LOCK) {
    if (id === 'shop' || id === 'pass' || id === 'board') open(id); else if (id === 'menu') { app.state = 'title'; sfxEvent({ type: 'ui' }); } else startRun();
  }
};
input.onKey = (code) => {
  if (code === 'KeyM') audioToggle();
  if (code === 'Escape' && (app.state === 'shop' || app.state === 'pass' || app.state === 'board')) app.state = app.from;
  else if (code === 'Escape' && app.state === 'over') app.state = 'title';
  if (app.state === 'run' && app.sim.choice && /^(Digit|Numpad)[1-4]$/.test(code)) { pick(Number(code.slice(-1)) - 1); return; }
  if (code === 'KeyR' && (app.state === 'run' || app.state === 'over')) startRun();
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
    else if (app.resume > 0) app.resume -= real;
    else if (!sim.choice) {
      app.acc += real * fxTimeScale(fx);
      while (app.acc >= CFG.DT && !sim.over && !sim.choice && fx.hitstop <= 0) {
        if (input.relative && input.touch && input.buf > 0 && sim.player.dashCd <= 0 && sim.player.dashT <= 0) input.leadDash(sim.player, sim.st.dashDist);
        step(sim, recStep(app.rec, input.sample()), CFG.DT);
        app.acc -= CFG.DT;
        fxTrail(fx, sim.player);
        drain();
      }
      input.tick(real); // le tampon de dash ne s'écoule pas pendant le hitstop
      if (sim.choice) { app.acc = 0; input.consumeDash(); }
      if (sim.over) endRun();
    }
  } else {
    if (fx.hitstop > 0) fx.hitstop -= real;
    app.overT += real;
  }
  const save = loadSave();
  const ui = { touch: input.touch, relative: input.relative, muted: audioMuted(), variant, portrait: canvas.clientHeight > canvas.clientWidth,
    by: app.by, copied: app.copied, resume: app.resume, meta: save.meta, daily: daily(), missions: missions(), skinFocus: app.skinFocus, board: boardEnabled(), rank: app.rank, install: installState(), art: art.complete && art.naturalWidth ? art : null };
  drawWorld(ctx, view, sim, fx, app.state === 'run' && !sim.choice ? { x: input.ax, y: input.ay } : null, SKINS[save.meta.skin]);
  beginUi();
  if (app.state === 'run') { drawHud(ctx, sim, app.best, ui); if (sim.choice) drawChoice(ctx, sim, ui); }
  else if (app.state === 'title') drawTitle(ctx, now / 1000, save, ui);
  else if (app.state === 'shop') drawShop(ctx, save, ui);
  else if (app.state === 'pass') drawPass(ctx, save, ui);
  else if (app.state === 'board') drawBoard(ctx, board, ui);
  else if (app.overT > 0.25) drawOver(ctx, now / 1000, sim, app.result, app.overT > RETRY_LOCK, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__vif = app; // pour les tests de bout en bout
