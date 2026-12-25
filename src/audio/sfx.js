// Sons 100 % synthétiques (WebAudio). Aucun fichier.
// Chaîne : voix -> master (volume / mute) -> limiteur -> sortie.
const VOL = 0.5, MUTE_KEY = 'vif.muted', MAX_VOICES = 24;
const GAP = { graze: 0.05, shoot: 0.04, wall: 0.04, multUp: 0.06, multDown: 0.1, dash: 0.03 }; // intervalle mini par type
let ac = null, master = null, voices = 0, killAt = 0;
let muted = false;
const last = {}, noiseCache = {};
try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch { /* stockage indisponible */ }

// Branche le moteur audio sur un contexte (le vrai, ou un OfflineAudioContext pour mesurer).
export function audioAttach(context) {
  ac = context; voices = 0; killAt = 0;
  for (const k in last) delete last[k];
  for (const k in noiseCache) delete noiseCache[k];
  master = ac.createGain(); master.gain.value = muted ? 0 : VOL;
  const lim = ac.createDynamicsCompressor();
  lim.threshold.value = -16; lim.knee.value = 6; lim.ratio.value = 16; lim.attack.value = 0.002; lim.release.value = 0.12;
  master.connect(lim).connect(ac.destination);
}

// À appeler dans un geste utilisateur (pointerdown souris, pointerup/touchend tactile, keydown).
export function audioUnlock() {
  try {
    if (!ac) audioAttach(new (window.AudioContext || window.webkitAudioContext)());
    if (ac.state !== 'running') ac.resume();
  } catch { ac = null; }
}

export const audioMuted = () => muted;
export function audioToggle() {
  muted = !muted;
  try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch { /* reste en mémoire */ }
  if (master) master.gain.setTargetAtTime(muted ? 0 : VOL, ac.currentTime, 0.01); // rampe : pas de clic au mute
  return muted;
}

// Enveloppe commune : attaque de 3 ms (pas de clic d'entrée), chute exponentielle jusqu'au silence.
function env(g, t, dur, vol) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.003);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
}
function track(node) { voices++; node.onended = () => { voices--; }; }

function tone(type, f0, f1, dur, vol, delay = 0) {
  if (!ac || voices >= MAX_VOICES) return;
  const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  env(g, t, dur, vol);
  o.connect(g).connect(master); track(o); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol, freq, delay = 0) {
  if (!ac || voices >= MAX_VOICES) return;
  let buf = noiseCache[dur];
  if (!buf) {
    const n = Math.floor(ac.sampleRate * (dur + 0.02));
    buf = noiseCache[dur] = ac.createBuffer(1, n, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = ac.currentTime + delay, src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq;
  env(g, t, dur, vol);
  src.connect(f).connect(g).connect(master); track(src); src.start(t); src.stop(t + dur + 0.02);
}
const semi = (n) => 2 ** (n / 12);
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

export function sfxEvent(ev) {
  if (!ac) return;
  const now = ac.currentTime, gap = GAP[ev.type];
  if (gap) { if (now - (last[ev.type] ?? -1) < gap) return; last[ev.type] = now; }
  switch (ev.type) {
    case 'dash': noise(0.12, 0.3, 2200); tone('sawtooth', 420, 140, 0.1, 0.1); break;
    case 'kill': {
      // Les kills du même instant s'égrènent en arpège (35 ms d'écart) au lieu de s'empiler.
      const d = Math.min(0.14, Math.max(0, killAt - now)); killAt = now + d + 0.035;
      const f = 330 * semi(SCALE[Math.min(SCALE.length - 1, ev.mult - 1 + Math.min(ev.chain, 5) - 1)]);
      tone('square', f, f * 1.5, 0.09, 0.16, d); if (d === 0) noise(0.08, 0.25, 900);
      break;
    }
    case 'graze': tone('sine', 1400, 1900, 0.06, 0.22); break;
    case 'clutch': tone('triangle', 880, 880, 0.08, 0.2); tone('triangle', 1320, 1320, 0.14, 0.2, 0.07); break;
    case 'multUp': tone('sine', 520 * semi(ev.mult), 780 * semi(ev.mult), 0.12, 0.12); break;
    case 'multDown': tone('sine', 300, 200, 0.1, 0.06); break;
    case 'rush': tone('sawtooth', 160, 520, 0.18, 0.1); break;
    case 'shoot': tone('square', 700, 300, 0.07, 0.08); break;
    case 'wave': tone('sawtooth', 110, 110, 0.25, 0.14); tone('sawtooth', 165, 165, 0.25, 0.1, 0.12); break;
    case 'shield': tone('triangle', 660, 220, 0.3, 0.25); noise(0.25, 0.4, 3000); break;
    case 'shock': tone('sine', 180, 60, 0.25, 0.25); break;
    case 'choice': tone('triangle', 440, 440, 0.1, 0.15); tone('triangle', 660, 660, 0.14, 0.15, 0.09); break;
    case 'upgrade': tone('square', 523, 523, 0.07, 0.12); tone('square', 784, 784, 0.07, 0.12, 0.06); tone('square', 1047, 1047, 0.12, 0.12, 0.12); break;
    case 'reward': tone('triangle', 784, 784, 0.08, 0.18); tone('triangle', 1175, 1175, 0.16, 0.18, 0.07); break;
    case 'slice': tone('square', 1200, 500, 0.05, 0.1); break;
    case 'echo': tone('sine', 220, 70, 0.22, 0.25); noise(0.12, 0.3, 700); break;
    case 'bump': tone('triangle', 200, 120, 0.12, 0.2); break;
    case 'tutostep': tone('triangle', 660, 660, 0.08, 0.18); tone('triangle', 990, 990, 0.14, 0.18, 0.08); break;
    case 'boss': tone('sawtooth', 70, 55, 0.7, 0.3); tone('sawtooth', 105, 82, 0.7, 0.2, 0.1); break;
    case 'bosshit': tone('sawtooth', 200, 60, 0.25, 0.3); noise(0.2, 0.5, 500); break;
    case 'bossdown': [0, 4, 7, 12, 16].forEach((n, i) => tone('square', 262 * semi(n), 262 * semi(n), 0.16, 0.14, i * 0.08)); noise(0.5, 0.5, 300); break;
    case 'bossflee': tone('sine', 300, 90, 0.4, 0.15); break;
    case 'quake': tone('sine', 90, 35, 0.35, 0.4); noise(0.3, 0.45, 200); break;
    case 'ui': tone('sine', 600, 600, 0.04, 0.1); break;
    case 'death': tone('sawtooth', 440, 40, 0.7, 0.3); noise(0.5, 0.5, 400); break;
  }
}
