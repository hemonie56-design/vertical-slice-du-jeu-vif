# VIF — Playtest humain, passe 2

Lancer : `npm start`, puis ouvrir http://localhost:5173 (téléphone : même réseau, `http://<ip-du-pc>:5173`, en paysage).
Après une run, la touche **L** copie le journal des 20 dernières runs au format du tableau ci-dessous.

## 0. Conditions
- Testeur : ______  Date : ______  Appareil / navigateur : ______
- Entrée : souris / pavé tactile / tactile   ·   Son : casque / haut-parleur / coupé
- A déjà joué à VIF : oui / non

## 1. Les 5 premières runs (variante A, sans explication préalable)
Ne rien expliquer au testeur. Noter ce qu'il dit à voix haute.

| run | variante | entrée | score | temps (s) | mult max | kills | chaîne | frôlements | clutchs | tué par |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | A | | | | | | | | | |
| 2 | A | | | | | | | | | |
| 3 | A | | | | | | | | | |
| 4 | A | | | | | | | | | |
| 5 | A | | | | | | | | | |

Repère bot (200 runs, variante A) : 52 s de médiane, 80 % des runs entre 28 et 74 s, 5 frôlements par run.
Le bot tue avant de frôler : il ne dit rien sur la chauffe. Un humain qui comprend le jeu doit frôler bien plus.

- À quelle run le testeur a-t-il compris que **frôler** fait monter le multiplicateur ? run n° ____ / jamais
- À quelle run a-t-il compris que **le kill rend le dash** ? run n° ____ / jamais
- A-t-il relancé de lui-même après la run 1 ? oui / non   ·   Délai entre mort et relance : ____ s
- Une mort lui a-t-elle paru injuste ? Laquelle, tuée par quoi : ______

## 2. Son (cocher)
- [ ] Le premier clic ou tap produit du son (iPhone : vérifier que le bouton silencieux est désactivé)
- [ ] Pas de grésillement ni de saturation sur un multi-kill (4 ennemis ou plus dans un dash)
- [ ] Pas de « clic » sec au début ou à la fin des sons courts (frôlement, tir)
- [ ] Le frôlement s'entend par-dessus le reste
- [ ] M (ou le coin haut droit hors run) coupe le son, et le réglage survit au rechargement
- Son le plus agaçant après 5 runs : ______

## 3. Tactile (cocher, téléphone en paysage)
- [ ] Le joueur reste visible au-dessus du doigt (décalage prévu : 48 px)
- [ ] Le bas de l'arène reste atteignable
- [ ] Un 2e doigt déclenche le dash sans faire sauter la visée
- [ ] Taper frénétiquement au moment de la mort ne relance pas la run par accident
- [ ] Aucun zoom, défilement ou menu contextuel pendant le jeu
- Menace cachée par la main au moins une fois ? Laquelle : ______
- Le dash à un seul pouce (lever puis taper) est-il utilisable ? oui / non / pénible

### 3 bis. Si « pénible » : essayer le glissement relatif (`/?touch=rel`, cumulable : `/?v=B1&touch=rel`)
Le doigt pousse la visée comme sur un pavé tactile, depuis n'importe où sur l'écran. Un tap dashe vers la visée sans la déplacer.
- [ ] Rien n'est caché par la main
- [ ] Je peux traverser l'arène sans reposer le doigt plus d'une fois
- [ ] Le tap de dash part dans la direction attendue
- Schéma préféré après 5 runs de chaque : direct / relatif

## 4. Test A/B (une seule valeur change à la fois)
Protocole : 5 runs en A (section 1), puis 5 runs par variante. Ordre des variantes différent pour chaque testeur.
Recharger la page avec l'URL indiquée. Ne pas dire au testeur ce qui change.
Ne garder un changement que si le ressenti ET les chiffres vont dans le même sens chez au moins 3 testeurs.

| variante | URL | valeur changée | question à poser | réponse (pire / pareil / mieux) | temps médian | mult max médian | frôlements médians |
|---|---|---|---|---|---|---|---|
| A | `/` | référence | — | — | | | |
| B1 | `/?v=B1` | `graze.r` 34 → 40 | « Le multiplicateur monte-t-il quand tu le veux ? » | | | | |
| B2 | `/?v=B2` | `dashCd` 0,85 → 0,7 | « Un dash raté te punit-il trop ? » | | | | |
| B3 | `/?v=B3` | `spawn.every` 1,3 → 1,0 | « Les 10 premières secondes sont-elles molles ? » | | | | |

Repère bot : B1 et B2 ne changent pas la survie (52 et 53 s) ; B3 la raccourcit à 40 s.

## 5. Ressenti (1 = non, 5 = oui)
| | note |
|---|---|
| J'ai compris quoi faire en moins de 3 secondes | |
| Je vois toujours ce qui va me tuer avant que ça me tue | |
| Le dash répond au moment où je clique | |
| Le ralenti du clutch m'aide (et ne me gêne pas pour enchaîner) | |
| Le hitstop sur les kills donne de l'impact sans casser le rythme | |
| J'ai envie de relancer | |

## 6. Bugs et moments à clipper
- Bug (quoi, quand, reproductible ?) : ______
- Meilleur moment de la session (ce qui ferait un clip) : ______

## 7. Décision
- [ ] B1 retenu   - [ ] B2 retenu   - [ ] B3 retenu   - [ ] rien ne change
- Prochaine valeur à tester : ______
