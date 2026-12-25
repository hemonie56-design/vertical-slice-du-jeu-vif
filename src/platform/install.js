// Installation sur l'écran d'accueil (app web installable) et jeu hors ligne.
// Android / Chrome : le navigateur fournit une invite qu'on déclenche depuis un bouton.
// iPhone / iPad : pas d'invite possible, on affiche la marche à suivre.
let deferred = null, installed = false;

export function initInstall() {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; });
  window.addEventListener('appinstalled', () => { deferred = null; installed = true; });
  if ('serviceWorker' in navigator) {
    try { navigator.serviceWorker.register('./sw.js').catch(() => {}); } catch { /* page intégrée ou navigateur qui refuse : le jeu marche sans */ }
  }
}

const standalone = () => window.matchMedia?.('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone === true;
const ios = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

// 'prompt' : bouton d'installation disponible ; 'ios' : afficher la marche à suivre ; '' : rien à proposer.
export function installState() {
  if (installed || standalone()) return '';
  if (deferred) return 'prompt';
  return ios() ? 'ios' : '';
}

export function promptInstall() {
  if (!deferred) return;
  const p = deferred; deferred = null;
  p.prompt();
  p.userChoice?.then((c) => { if (c.outcome === 'accepted') installed = true; }, () => {});
}
