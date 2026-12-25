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
    if (!id) { id = crypto.randomUUID(); localStorage.setItem('vif.player', id); }
    return id;
  } catch { return null; }
}

// status : '' | 'loading' | 'ok' | 'error' | 'update' (jeu trop ancien pour le serveur)
export const board = { level: '', status: '', data: null };

let stale = false; // le serveur a refusé une partie parce que ce jeu n'est plus à jour
async function call(path, body) {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 12000);
  try {
    const res = await fetch(API + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctl.signal } : { signal: ctl.signal });
    if (res.status === 409) return { update: true };
    return res.ok ? await res.json() : null;
  } catch { return null; } finally { clearTimeout(timer); }
}

export async function loadBoard(level) {
  if (!API) return;
  board.level = level; board.status = 'loading'; board.data = null;
  const p = playerId(), data = await call(`/top?level=${encodeURIComponent(level)}${p ? `&p=${p}` : ''}`);
  if (board.level !== level) return; // l'utilisateur a changé d'onglet entre-temps
  board.status = data && !data.update ? 'ok' : data || stale ? 'update' : 'error'; board.data = data && !data.update ? data : null;
}

// Envoie une partie terminée. Renvoie la place du joueur { name, all, today } ou null.
export async function submitRun(run) {
  const p = playerId();
  if (!API || !p) return null;
  const data = await call('/score', { rules: RULES, p, ...run });
  if (!data) return null;
  if (data.update) { stale = true; board.status = 'update'; return null; }
  board.level = data.level; board.status = 'ok'; board.data = data;
  return data.me;
}
