# VIF — GDD du Vertical Slice

**Pitch** : un seul point de vie, un seul bouton — frôle la mort pour faire monter le multiplicateur, dashe à travers elle pour encaisser.

## Boucle 30 s
1. (0-3 s) Tu suis le curseur. Des ennemis rouges arrivent. Clic = dash qui tue ce qu'il traverse.
2. (3-15 s) Tu frôles ennemis et balles : chaque frôlement fait monter la CHAUFFE (x1 → x8).
3. (15-30 s) Une vague t'encercle. Tu dashes dedans : chaque kill recharge le dash → chaîne.
4. Tu meurs au premier contact. R ou clic : nouvelle run en moins d'une seconde.

## Mécanique signature : la CHAUFFE
- Passer à moins de 34 px d'un danger sans le toucher = frôlement (+0,5 niveau, +5 pts × mult).
- À moins de 7 px = PARFAIT (+1 niveau, +25 pts × mult, ralenti de 0,25 s).
- Pendant le dash tu es invincible mais tu ne frôles pas : la sécurité ne rapporte rien.
- Sans frôlement ni kill pendant 1,6 s, la chauffe redescend (0,7 niveau/s).

## Risque / récompense
- Kill = points × mult × chaîne (kills à moins de 0,7 s, plafond x5). Un kill maintient la chauffe, ne la monte pas.
- Un kill rend le dash tout de suite ; un dash dans le vide coûte 0,7 s de vulnérabilité.
- Jouer loin = survivre à x1 (score ridicule). Jouer collé = score ×8, mort à 1 px près.
- Pression : spawn de 1,8 s → 0,35 s ; vague en anneau toutes les 10 s (3 → 8 ennemis).

## Ennemis (silhouette = comportement)
- Triangle (chasseur, 10 pts) : te suit. Chair à chaîne.
- Flèche (chargeur, 30 pts) : ligne de visée 0,8 s, verrouillée les 0,3 dernières, puis ruée.
- Carré (tireur, 20 pts) : garde ses distances, anneau jaune 0,5 s puis 3 balles. Balles intuables.

## Le Colosse (boss)
- Arrive à 40 s (30 s en DÉCOUVERTE), revient toutes les 60 s ; les vagues s'arrêtent pendant le combat, il s'enfuit au bout de 25 s.
- Seul un dash à travers lui le blesse : 3 coups (5 en EXTRÊME). Il est ensuite intouchable 2 s (gris).
- Ruée (couloir rouge), couronne de balles (l'espace vide est la sortie), secousse (cercle ; dès le 2e boss, ou en EXTRÊME). Le battre donne une carte.

## Difficultés
- DÉCOUVERTE : ennemis × 0,8, deux boucliers. NORMAL : la référence. EXTRÊME : ennemis × 1,15, score × 1,5, se débloque en battant le Colosse ou en tenant 60 s en NORMAL.
- Premier lancement : tutoriel de trois gestes, sans mort possible, puis une vraie partie en DÉCOUVERTE.

## Game feel (critères vérifiables)
- Télégraphie : rien ne peut tuer sans 0,5 s d'annonce visible (spawn, ruée, tir).
- Hitstop : 40 ms par kill (+15 ms par maillon, max 100 ms) ; 250 ms à la mort.
- Screenshake : proportionnel à l'événement, toujours < 14 px, amorti en < 0,4 s.
- Tampon d'entrée : un clic donné jusqu'à 100 ms trop tôt part dès que le dash est prêt (le hitstop ne compte pas).
- Grâce : 150 ms d'invincibilité en sortie de dash. Cœur du joueur (5 px) plus petit que son dessin (9 px).
- Son : 100 % synthèse WebAudio ; la hauteur du « kill » monte avec le multiplicateur.

## Hors périmètre (Phase 1)
Comptes, achats réels. (Méta-progression, réglages, niveaux et classement ont été ajoutés depuis : voir `COMMERCIAL.md`.)
