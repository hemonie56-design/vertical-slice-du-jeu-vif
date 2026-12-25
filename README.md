# VIF

![VIF](store/keyart-1920x1080.jpg)

Jeu d'action en arène à un seul point de vie : frôle la mort pour faire monter le multiplicateur, dashe à travers elle pour encaisser.

## Lancer
```
npm start
```
Puis ouvrir http://localhost:5173. Node.js suffit : aucune dépendance, aucune étape de build.

## Installer sur téléphone
Le jeu est une app web installable : une fois ouvert depuis une adresse en https, il s'ajoute à l'écran d'accueil et se joue hors ligne.
- Android (Chrome) : bouton « INSTALLER SUR CET APPAREIL » sur l'écran titre, ou menu ⋮ puis « Installer l'application ».
- iPhone / iPad (Safari) : bouton Partager, puis « Sur l'écran d'accueil ».

`sw.js` gère le hors ligne ; `npm test` vérifie que sa liste couvre tous les fichiers du jeu.
Avant chaque publication : `npm run stamp`, qui change l'empreinte du cache et déclenche la mise à jour chez les joueurs (`npm test` échoue si on l'oublie).

## Commandes
- Souris ou doigt : bouger
- Clic, espace ou tap : dash (tue ce qu'il traverse)
- Sur téléphone, RÉGLAGES (ou PAUSE) puis « MANETTE À L'ÉCRAN » : joystick à gauche, bouton DASH à droite
- R ou clic : rejouer · Échap ou P : pause · M : son · L (hors partie) : copier le journal des parties

## Développement
- `npm test` : vérification de syntaxe, tests de simulation et du serveur de classement
- `npm run ab` : comparaison des variantes d'équilibrage par un bot
- Variantes de test : `/?v=B1`, `/?v=B2`, `/?v=B3` ; tactile relatif : `/?touch=rel`

Voir `GDD_SLICE.md` pour le design et `PLAYTEST.md` pour le protocole de playtest.
