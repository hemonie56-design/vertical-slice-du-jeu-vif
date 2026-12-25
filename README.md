# VIF

Jeu d'action en arène à un seul point de vie : frôle la mort pour faire monter le multiplicateur, dashe à travers elle pour encaisser.

## Lancer
```
npm start
```
Puis ouvrir http://localhost:5173. Node.js suffit : aucune dépendance, aucune étape de build.

## Commandes
- Souris ou doigt : bouger
- Clic, espace ou tap : dash (tue ce qu'il traverse)
- R ou clic : rejouer · M : son · L : copier le journal des runs

## Développement
- `npm test` : vérification de syntaxe et tests de simulation
- `npm run ab` : comparaison des variantes d'équilibrage par un bot
- Variantes de test : `/?v=B1`, `/?v=B2`, `/?v=B3` ; tactile relatif : `/?touch=rel`

Voir `GDD_SLICE.md` pour le design et `PLAYTEST.md` pour le protocole de playtest.
