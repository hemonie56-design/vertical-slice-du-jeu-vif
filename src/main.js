// Assemblage : machine à états (title / menus -> run -> over), boucle à pas fixe, câblage des événements.
import { CFG } from './engine/config.js';
import { createSim, step } from './engine/sim.js';
import { choose, reroll } from './engine/upgrades.js';
import { loadoutFrom, SKINS, NEUTRAL } from './engine/meta.js';
import { recordKey } from './engine/levels.js';
import { opts, setOpt, buzz, canVibrate } from './platform/options.js';
import { createFx, fxEvent, fxTrail, fxUpdate, fxTimeScale } from './render/fx.js';
import { fitView, drawWorld } from './render/renderer.js';
import { setLang, nextLang } from './ui/i18n.js';
import { createRec, recStep, recPick, recData, REROLL } from './engine/replay.js';
import { board, boardEnabled, loadBoard, submitRun } from './platform/leaderboard.js';
import { beginUi, hit, drawHud, drawChoice, drawTitle, drawShop, drawPass, drawBoard, drawOver, drawTuto, drawPad, drawGrip, drawPause, drawSettings, drawAch } from './ui/screens.js';
import { audioUnlock, audioToggle, audioMuted, sfxEvent } from './audio/sfx.js';
import { createInput } from './platform/input.js';
import { loadSave, recordRun, logMarkdown, daily, claimDailyBonus, buy, setSkin, claimPass, missions, purchaseSkin, setLevel, setDiff, pickTrail, challenge, levelBest } from './platform/storage.js';
import { setVariant } from './platform/variants.js';
import { initInstall, installState, promptInstall } from './platform/install.js';

const canvas = document.getElementById('game'), ctx = canvas.getContext('2d');
// Illustration de l'écran titre : facultative, le jeu s'affiche sans elle si elle ne charge pas.
const art = new Image(); art.src = './assets/keyart.jpg';
const RETRY_LOCK = 0.4;   // évite de relancer par le clic (ou le tap) de panique donné à la mort
const RESUME = 0.5;       // pause après un choix de carte, le temps de reprendre la main
const query = new URLSearchParams(location.search);
let view = fitView(canvas);
const input = createInput(canvas, () => view, query.get('touch') === 'rel');
const variant = setVariant(query.get('v') || 'A');
const CHOICE_LOCK = 0.4;  // même raison, quand les cartes apparaissent en pleine action
const app = { state: 'title', from: 'title', mode: '', defi: '', variant, sim: createSim(1), fx: createFx(opts), result: null, by: '', paused: false, quitAsk: false, choiceT: 0, tutoT: 0, lockHint: 0, tab: 'perm', boardDiff: 'nor', skinFocus: '', rec: createRec(), rank: null, sent: '', runInfo: null, overT: 0, resume: 0, grip: false, acc: 0, best: 0 };

const canvasCursor = () => { const c = app.state === 'run' && !app.paused && !app.sim.choice ? 'none' : 'default'; if (canvas.style.cursor !== c) canvas.style.cursor = c; };
const firstTime = () => loadSave().runs === 0 && !opts.tuto;

// mode : '' partie normale, 'defi' défi du jour, 'tuto' tutoriel.
function startRun(mode = app.mode) {
  const meta = loadSave().meta, defi = mode === 'defi' ? challenge() : null, seed = defi ? defi.seed : (Math.random() * 2 ** 32) >>> 0;
  const lv = defi ? defi.level : meta.level, df = defi ? defi.diff : meta.diff;
  app.mode = mode; app.defi = defi ? defi.day : '';
  app.sim = mode === 'tuto' ? createSim(1, NEUTRAL, 'arene', 'dec', true) : createSim(seed, defi ? NEUTRAL : loadoutFrom(meta), lv, df);
  app.rec = createRec(); app.rank = null; // tout ce qu'il faut pour que le serveur du classement rejoue la partie
  app.runInfo = { level: lv, diff: df, defi: app.defi, seed, perm: defi ? {} : { ...meta.perm }, skin: defi ? 'cyan' : meta.skin };
  app.fx = createFx(opts); app.acc = 0; app.resume = 0; app.by = ''; app.paused = false; app.quitAsk = false; app.choiceT = 0; app.tutoT = 0;
  app.best = defi ? (meta.challenge.day === defi.day ? meta.challenge.best : 0) : levelBest(); app.state = 'run';
  input.pad = opts.stick; input.regrip(app.sim.player); app.grip = false; // le clic qui lance la partie ne doit ni dasher ni déplacer le vaisseau
}
function endTuto() {
  const fresh = loadSave().runs === 0;
  setOpt('tuto', true); app.mode = '';
  if (fresh) { setDiff('dec'); startRun(''); } else app.state = 'title'; // nouveau joueur : on enchaîne sur une vraie partie, en DÉCOUVERTE
}
function endRun() {
  app.result = recordRun(app.sim, { variant, defi: app.defi, entry: !input.touch ? 'souris' : input.relative ? 'tactile relatif' : 'tactile direct', by: app.by });
  app.overT = 0; app.state = 'over';
  app.sent = '';
  if (!boardEnabled() || variant !== 'A') return;
  if (app.sim.df.id === 'dec') { app.sent = 'dec'; return; }
  const sim = app.sim; app.sent = 'sending';
  submitRun({ ...app.runInfo, run: recData(app.rec) }).then(({ state, me }) => { if (app.sim === sim) { app.rank = me; app.sent = state; } }); // le joueur voit toujours ce que devient son score
}
// Reprise après une carte ou une pause : au doigt, le jeu attend que le joueur ait reposé son pouce.
function takeBack() { input.pad = opts.stick; input.regrip(app.sim.player); app.grip = input.touch; app.resume = RESUME; }
function pick(i) {
  if (app.choiceT < CHOICE_LOCK || !choose(app.sim, i)) return;
  recPick(app.rec, i);
  drain(); app.quitAsk = false; input.consumeDash();
  if (!app.sim.choice) takeBack();
}
function pause() { if (app.state === 'run' && !app.sim.choice && !app.sim.tuto) { app.paused = true; app.quitAsk = false; } input.consumeDash(); }
function quit() { if (app.quitAsk) { app.state = 'title'; app.mode = ''; app.paused = false; } else app.quitAsk = true; sfxEvent({ type: 'ui' }); } // l'abandon demande deux touches ; la partie n'est pas comptée
function drain() {
  const { sim, fx } = app;
  for (const ev of sim.events) {
    if (ev.type === 'dash') input.consumeDash();
    if (ev.type === 'death') app.by = ev.by;
    fxEvent(fx, ev); sfxEvent(ev); buzz(ev.type);
  }
  sim.events.length = 0;
}
const open = (screen) => {
  if (screen === 'board') { app.boardDiff = 'nor'; loadBoard(app.state === 'over' && !app.defi && app.sim.df.id !== 'dec' ? recordKey(app.sim.lv.id, app.boardDiff = app.sim.df.id) : 'defi'); } // après une partie : le tableau où elle est classée
  app.skinFocus = loadSave().meta.skin; app.from = app.state === 'over' ? 'over' : 'title'; app.state = screen; sfxEvent({ type: 'ui' });
};
function toggle(id) {
  if (id === 'snd') audioToggle();
  else if (id === 'lang') { try { localStorage.setItem('vif.lang', nextLang()); } catch { /* stockage indisponible */ } }
  else if (id === 'tuto') { startRun('tuto'); return; }
  else if (id === 'install') promptInstall();
  else { setOpt(id, !opts[id]); if (id === 'vibrate') buzz('shield'); }
  sfxEvent({ type: 'ui' });
}
const MENUS = ['shop', 'pass', 'board', 'ach', 'settings'];

// Langue : celle choisie par le joueur, sinon celle du téléphone, sinon l'anglais.
{ let saved = null; try { saved = localStorage.getItem('vif.lang'); } catch { /* stockage indisponible */ } setLang(saved || (navigator.language || 'en').slice(0, 2).toLowerCase()); }
input.onGesture = audioUnlock;
input.onAction = (pos) => {
  const id = hit(pos), [kind, arg] = id ? [id.split(':')[0], id.slice(id.indexOf(':') + 1)] : ['', ''];
  if (app.state === 'run') {
    if (app.sim.tuto) { if (id === 'skip') { input.consumeDash(); endTuto(); } return; }
    if (app.paused) { input.consumeDash(); if (id === 'quit') quit(); else if (id === 'stick') { setOpt('stick', !opts.stick); sfxEvent({ type: 'ui' }); } else if (id === 'resume' || pos === null) { app.paused = false; takeBack(); } return; }
    if (!app.sim.choice) { if (id === 'pause') pause(); return; }
    input.consumeDash();
    if (app.choiceT < CHOICE_LOCK) return; // on martelait le dash quand les cartes sont apparues
    if (id && id.startsWith('card')) pick(Number(id.slice(4)));
    else if (id === 'reroll' && reroll(app.sim)) { recPick(app.rec, REROLL); app.quitAsk = false; drain(); }
    else if (id === 'quit') quit();
  } else if (app.state === 'title') {
    if (id !== 'diff:locked') app.lockHint = 0;
    if (id === 'daily') { if (claimDailyBonus()) sfxEvent({ type: 'reward' }); }
    else if (MENUS.includes(id)) open(id);
    else if (id === 'lang') toggle('lang');
    else if (id === 'defi') startRun('defi');
    else if (id === 'diff:locked') app.lockHint = 4;
    else if (kind === 'diff') { if (setDiff(arg)) sfxEvent({ type: 'ui' }); }
    else if (kind === 'level') { if (setLevel(arg)) sfxEvent({ type: 'ui' }); }
    else if (id === 'play' || pos === null) startRun(firstTime() ? 'tuto' : '');
  } else if (MENUS.includes(app.state)) {
    if (id === 'back') app.state = app.from;
    else if (kind === 'opt') toggle(arg);
    else if (kind === 'tab') { app.tab = arg; sfxEvent({ type: 'ui' }); }
    else if (id === 'boarddiff') { const to = app.boardDiff === 'ext' ? 'nor' : 'ext', lv = board.level.split(':')[0]; app.boardDiff = to; if (lv !== 'defi') loadBoard(recordKey(lv, to)); sfxEvent({ type: 'ui' }); }
    else if (kind === 'board') { loadBoard(arg); sfxEvent({ type: 'ui' }); }
    else if (kind === 'buy') { if (buy(arg)) sfxEvent({ type: 'reward' }); }
    else if (kind === 'skin') { app.skinFocus = arg; setSkin(arg); sfxEvent({ type: 'ui' }); } // posséder = choisir ; sinon on regarde sa fiche
    else if (kind === 'buyskin') { if (purchaseSkin(arg)) sfxEvent({ type: 'reward' }); }
    else if (kind === 'trail') { if (pickTrail(arg)) sfxEvent({ type: 'reward' }); }
    else if (kind === 'claim') { if (claimPass(Number(arg))) sfxEvent({ type: 'reward' }); }
  } else if (app.state === 'over' && app.overT > RETRY_LOCK) {
    if (MENUS.includes(id)) open(id); else if (id === 'menu') { app.state = 'title'; app.mode = ''; sfxEvent({ type: 'ui' }); } else startRun();
  }
};
input.onKey = (code) => {
  if (code === 'KeyM') audioToggle();
  if (code === 'Escape' || code === 'KeyP') {
    if (MENUS.includes(app.state)) app.state = app.from;
    else if (app.state === 'over') { app.state = 'title'; app.mode = ''; }
    else if (app.state === 'run' && app.paused) { app.paused = false; takeBack(); }
    else pause();
  }
  if (app.state === 'run' && app.sim.choice && /^(Digit|Numpad)[1-4]$/.test(code)) { pick(Number(code.slice(-1)) - 1); return; }
  if (code === 'KeyR' && ((app.state === 'run' && !app.sim.tuto) || app.state === 'over')) startRun();
  if (code === 'KeyL' && app.state !== 'run') { const md = logMarkdown(); console.log(md); navigator.clipboard?.writeText(md).catch(() => {}); } // journal de test
};
// Appel, notification, changement d'application : la partie attend le joueur.
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

let last = performance.now();
function frame(now) {
  const real = Math.min(0.05, (now - last) / 1000); last = now;
  view = fitView(canvas);
  const { sim, fx } = app;
  fxUpdate(fx, real);
  app.lockHint = Math.max(0, app.lockHint - real); app.choiceT = sim.choice ? app.choiceT + real : 0;
  if (app.state === 'run' && !app.paused) {
    if (fx.hitstop > 0) fx.hitstop -= real;
    else if (app.grip) { input.consumeDash(); if (input.gripped) app.grip = false; }
    else if (app.resume > 0) { app.resume -= real; input.consumeDash(); } // un doigt reposé pendant « PRÊT » ne doit pas dasher
    else if (!sim.choice) {
      app.acc += real * fxTimeScale(fx);
      while (app.acc >= CFG.DT && !sim.over && !sim.choice && fx.hitstop <= 0) {
        if (input.relative && input.touch && input.buf > 0 && sim.player.dashCd <= 0 && sim.player.dashT <= 0) input.leadDash(sim.player, sim.st.dashDist);
        step(sim, recStep(app.rec, input.sample(sim.player)), CFG.DT);
        app.acc -= CFG.DT;
        fxTrail(fx, sim.player);
        drain();
      }
      input.tick(real); // le tampon de dash ne s'écoule pas pendant le hitstop
      if (sim.choice) { app.acc = 0; input.consumeDash(); }
      if (sim.over) endRun();
      if (sim.tuto && sim.tuto.done && (app.tutoT += real) > 1.4) endTuto();
    }
  } else if (app.state !== 'run') {
    if (fx.hitstop > 0) fx.hitstop -= real;
    app.overT += real;
  }
  const save = loadSave();
  const ui = { touch: input.touch || (navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches), muted: audioMuted(), portrait: canvas.clientHeight > canvas.clientWidth, now: now / 1000,
    by: app.by, resume: app.resume, grip: app.grip, pad: opts.stick && (input.touch || (navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches)) ? input : null, meta: save.meta, daily: daily(), missions: missions(), challenge: challenge(), defi: app.defi, first: firstTime(), lockHint: app.lockHint > 0, opts, canVibrate: canVibrate(),
    choiceReady: app.choiceT >= CHOICE_LOCK, quitAsk: app.quitAsk, tab: app.tab, skinFocus: app.skinFocus, board: boardEnabled(), boardDiff: app.boardDiff, rank: app.rank, sent: app.sent, install: installState(), art: art.complete && art.naturalWidth ? art : null };
  drawWorld(ctx, view, sim, fx, app.state === 'run' && !sim.choice && !app.paused && !ui.pad ? { x: input.ax, y: input.ay } : null, SKINS[app.runInfo ? app.runInfo.skin : save.meta.skin], save.meta.trail);
  canvasCursor(); beginUi();
  if (app.state === 'run') {
    if (!sim.choice && !app.paused) { if (ui.pad) drawPad(ctx, sim, input); if (app.grip) drawGrip(ctx, sim, ui); }
    if (sim.tuto) drawTuto(ctx, sim, ui); else drawHud(ctx, sim, app.best, ui);
    if (sim.choice) drawChoice(ctx, sim, ui); else if (app.paused) { beginUi(); drawPause(ctx, ui); }
  }
  else if (app.state === 'title') drawTitle(ctx, now / 1000, save, ui);
  else if (app.state === 'settings') drawSettings(ctx, ui);
  else if (app.state === 'ach') drawAch(ctx, save);
  else if (app.state === 'shop') drawShop(ctx, save, ui);
  else if (app.state === 'pass') drawPass(ctx, save);
  else if (app.state === 'board') drawBoard(ctx, board, ui);
  else if (app.overT > 0.25) drawOver(ctx, now / 1000, sim, app.result, app.overT > RETRY_LOCK, ui);
  requestAnimationFrame(frame);
}
initInstall(() => app.state === 'title');
requestAnimationFrame(frame);

app.input = input; window.__vif = app; // pour les tests de bout en bout
