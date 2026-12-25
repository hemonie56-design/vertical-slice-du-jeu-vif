# VIF — vers une version commerciale

## Ce qui est en place (jouable, testé)
| Système | Règle | Où |
|---|---|---|
| Scoring | points × multiplicateur de chauffe (x1-x8) × chaîne (x5 max) × cartes | `engine/sim.js` |
| Rogue-lite | à chaque vague (10 s), 1 carte parmi 3 : 10 cartes, effets cumulables, perdues à la mort | `engine/upgrades.js` |
| Monnaie | éclats (◆) gagnés à chaque run : score/100 + 3 × mult max + 2 par vague | `engine/meta.js` |
| Atelier | 5 améliorations permanentes, 9 niveaux, 8 650 ◆ au total | `engine/meta.js` |
| Bonus de connexion | 1 fois par jour, série de 7 jours (30 à 200 ◆), retour au jour 1 si un jour est manqué | `engine/meta.js` |
| Pass de saison | 10 paliers progressifs (80 à 650 XP), récompenses à prendre à la main, voie premium affichée verrouillée | `engine/meta.js` |
| Niveaux | 4 niveaux (mélange d'ennemis et rythme différents), record par niveau, déblocage par le score | `engine/levels.js` |
| Skins | 9 à gagner (pass, achat en éclats, exploits en jeu), chacun avec un avantage léger et sa contrepartie ; 3 réservés à la voie premium, sans aucun avantage | `engine/meta.js` |
| Missions du jour | 3 par jour tirées de la date, 40 ◆ et 60 XP chacune | `engine/meta.js` |

Repères : un débutant (15 s par partie) atteint le premier palier du pass en 2 ou 3 parties ; le bot (61 s) gagne ~100 ◆ par partie, soit ~85 parties pour l'atelier complet.
Ces rythmes sont calculés, pas ressentis : ils sont à régler après playtest humain.

## Ce qui n'existe pas encore : la vente
Rien ne s'achète en argent réel dans cette version, et rien ne le simule. Deux raisons :
1. La sauvegarde est locale, donc modifiable par le joueur. Tout ce qui est payant doit être vérifié par un serveur.
2. L'encaissement dépend de la plateforme choisie (voir ci-dessous).

## Ce qui se vendrait (principes)
- Pass premium : la deuxième voie de récompenses (couleurs exclusives, éclats). Cosmétique et gain de temps.
- Packs d'éclats : raccourci vers l'atelier, que tout joueur peut finir gratuitement.
- Jamais : des points de score, des vies en run, ni rien qui fausse un classement.
- Public jeune probable : pas de fausse urgence, pas de tirage aléatoire payant, prix et contenu affichés avant achat.

## Portage Roblox : ce qui se transpose
| Partie | Aujourd'hui | Sur Roblox |
|---|---|---|
| Règles, cartes, économie, pass | `engine/*.js`, sans DOM ni horloge | réécriture en Luau, quasi ligne à ligne (ModuleScript) |
| Tests | `node --test` | à refaire (TestEZ) ; les cas restent valables |
| Rendu et effets | Canvas 2D | à refaire (ScreenGui 2D, ou arène 3D vue de dessus) |
| Entrées | souris, tactile | UserInputService ; même logique de visée et de tampon |
| Sons | synthèse WebAudio | à remplacer par des fichiers audio déposés sur Roblox |
| Sauvegarde | localStorage | DataStoreService, côté serveur |
| Bonus de connexion | date de l'appareil (trichable) | heure du serveur |
| Pass et packs | non vendus | game pass et produits développeur en Robux, validés par `ProcessReceipt` |

Le point dur : un jeu au pixel près ne peut pas attendre le serveur à chaque image. La run tournerait sur l'appareil du joueur
et le serveur recalculerait ou borne le résultat (graine + durée + score plausible) avant d'accorder éclats et XP.
Sans cela, un tricheur s'attribue ce qu'il veut.
