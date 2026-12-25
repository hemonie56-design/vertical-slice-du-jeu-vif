// Installation sur l'écran d'accueil (app web installable) et jeu hors ligne.
// Android / Chrome : le navigateur fournit une invite qu'on déclenche depuis un bouton.
// iPhone / iPad : pas d'invite possible, on affiche la marche à suivre.
let deferred = null, installed = false;

// canReload : dit si l'on peut recharger sans gêner (jamais pendant une partie).
export function initInstall(canReload = () => false) {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; });
  window.addEventListener('appinstalled', () => { deferred = null; installed = true; });
  if ('serviceWorker' in navigator) {
    const had = !!navigator.serviceWorker.controller; // première installation : rien à recharger
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had) return; const go = () => (canReload() ? location.reload() : setTimeout(go, 1000)); go(); });
    try { navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
      // Sur téléphone, l'app reste souvent ouverte des jours : on cherche une mise à jour à chaque retour dedans.
      document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
    }, () => {}); } catch { /* page intégrée ou navigateur qui refuse : le jeu marche sans */ }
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
