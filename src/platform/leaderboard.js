// Classement mondial : envoie les parties au serveur (qui les rejoue pour vérifier le score) et lit le tableau.
// Tout est facultatif : sans réseau ou sans serveur, le jeu continue normalement.
import { RULES } from '../engine/replay.js';

// Adresse du serveur. Vide = classement désactivé (les boutons n'apparaissent pas).
const SERVER = 'https://vertical-slice-du-jeu-vif.hemonie56.workers.dev';
const local = ['localhost', '127.0.0.1'].includes(location.hostname) ? new URLSearchParams(location.search).get('api') : null; // essais en local
const API = (local || SERVER).replace(/\/$/, '');
export const boardEnabled = () => !!API;

// Identifiant anonyme de l'appareil, tiré au hasard une fois. Le serveur n'en garde qu'une empreinte.
function playerId() {
  try {
    let id = localStorage.getItem('vif.player');
    if (!id) {
      id = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join(''); // marche aussi sur les vieux iPhone
      localStorage.setItem('vif.player', id);
    }
    return id;
  } catch { return null; }
}

// status : '' | 'loading' | 'ok' | 'error' | 'update' (jeu trop ancien pour le serveur)
export const board = { level: '', status: '', data: null };

let stale = false; // le serveur a refusé une partie parce que ce jeu n'est plus à jour
// Renvoie { code, data } ; code 0 = pas de réponse (réseau absent, délai dépassé).
async function call(path, body) {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 12000);
  try {
    const res = await fetch(API + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctl.signal } : { signal: ctl.signal });
    return { code: res.status, data: await res.json().catch(() => null) };
  } catch { return { code: 0, data: null }; } finally { clearTimeout(timer); }
}

export async function loadBoard(level) {
  if (!API) return;
  board.level = level; board.status = 'loading'; board.data = null;
  await flush(); // d'abord les parties en attente, pour qu'elles soient dans le tableau
  if (board.level !== level) return; // l'utilisateur a changé d'onglet entre-temps
  const p = playerId(), { code, data } = await call(`/top?level=${encodeURIComponent(level)}${p ? `&p=${p}` : ''}`);
  if (board.level !== level) return;
  const ok = code === 200 && data;
  board.status = ok ? 'ok' : stale ? 'update' : 'error'; board.data = ok ? data : null;
}

// Parties pas encore reçues par le serveur. Elles sont écrites avant l'envoi : sans réseau, ou si l'app est fermée, rien n'est perdu.
const BOX = 'vif.outbox', KEEP = 5;
let memory = [];
const readBox = () => { try { const a = JSON.parse(localStorage.getItem(BOX) || '[]'); return Array.isArray(a) ? a : []; } catch { return memory; } };
const writeBox = (a) => { memory = a; try { localStorage.setItem(BOX, JSON.stringify(a)); } catch { /* reste en mémoire */ } };

// Envoie ce qui attend, une partie à la fois. Renvoie, par numéro de partie, { state, me }.
// state : 'ok' | 'offline' (sera renvoyée) | 'update' | 'refused'
let chain = Promise.resolve({});
export function flush() { chain = chain.then(send, send); return chain; }
async function send() {
  const out = {}, p = playerId();
  if (!API || !p) return out;
  for (const item of readBox()) {
    const { code, data } = await call('/score', { ...item.run, rules: item.rules, p });
    const later = code === 0 || code === 429 || code >= 500, twice = data && data.error === 'duplicate'; // déjà reçue : la réponse s'était perdue
    if (code === 409 && item.rules === RULES) stale = true;
    out[item.id] = { state: later ? 'offline' : code === 200 || twice ? 'ok' : code === 409 ? 'update' : 'refused', me: code === 200 ? data.me : null };
    if (!later) writeBox(readBox().filter((x) => x.id !== item.id));
    if (code === 0) break; // pas de réseau : inutile d'essayer les suivantes
  }
  return out;
}

// Partie terminée : mise en attente, puis envoyée. Renvoie { state, me } ; me = { name, all, today }.
export async function submitRun(run) {
  if (!API) return { state: '', me: null };
  const id = `${Date.now()}-${run.seed}`;
  writeBox([...readBox(), { id, rules: RULES, run }].slice(-KEEP));
  return (await flush())[id] || { state: 'offline', me: null };
}
if (API) { window.addEventListener('online', flush); setTimeout(flush, 2000); }
