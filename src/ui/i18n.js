// Traductions. La clé est le texte français tel qu'il est écrit dans le code ; {nom} est remplacé par une valeur.
// Ajouter une langue : un code dans LANGS, son nom dans LANG_NAMES, et une colonne de plus dans chaque ligne de T.
// Un test vérifie que chaque texte du jeu a bien une traduction dans chaque langue.
export const LANGS = ['fr', 'en', 'es'];
export const LANG_NAMES = { fr: 'FRANÇAIS', en: 'ENGLISH', es: 'ESPAÑOL' };

//  français : [anglais, espagnol]
export const T = {
  // commun
   'SON : NON': ['SOUND: OFF', 'SONIDO: NO'],
  'RETOUR': ['BACK', 'VOLVER'], 'MENU': ['MENU', 'MENÚ'], 'ATELIER': ['WORKSHOP', 'TALLER'], 'JOUER': ['PLAY', 'JUGAR'],
  // en jeu
  'RECORD {n}': ['BEST {n}', 'RÉCORD {n}'], 'PRÊT': ['READY', 'LISTO'],
  
  
  'BOUCLIER BRISÉ': ['SHIELD BROKEN', 'ESCUDO ROTO'], 'BOUCLIER ÉTEINT': ['SHIELD EXPIRED', 'ESCUDO AGOTADO'],
  // choix de carte
  'CHOISIS UNE CARTE': ['PICK A CARD', 'ELIGE UNA CARTA'],
  'niveau {a} / {b}': ['level {a} / {b}', 'nivel {a} / {b}'], 'unique': ['one only', 'única'],
  'MENU (abandonner la partie)': ['MENU (abandon this run)', 'MENÚ (abandonar la partida)'],
  'CHANGER LES CARTES ({n})': ['SWAP CARDS ({n})', 'CAMBIAR LAS CARTAS ({n})'],
  // accueil
  'FRÔLE LA MORT. DASHE À TRAVERS.': ['GRAZE DEATH. DASH THROUGH IT.', 'ROZA LA MUERTE. ATRAVIÉSALA.'],
  'BONUS DU JOUR {d}/7  ·  +{r} ◆': ['DAILY BONUS {d}/7  ·  +{r} ◆', 'BONO DIARIO {d}/7  ·  +{r} ◆'],
  
  'TOURNE TON TÉLÉPHONE': ['ROTATE YOUR PHONE', 'GIRA TU TELÉFONO'],
  'PASS  ·  {n} À PRENDRE': ['PASS  ·  {n} TO CLAIM', 'PASE  ·  {n} POR RECOGER'], 'PASS  ·  {a}/{b}': ['PASS  ·  {a}/{b}', 'PASE  ·  {a}/{b}'], 'PASS': ['PASS', 'PASE'],
  'INSTALLER SUR CET APPAREIL': ['INSTALL ON THIS DEVICE', 'INSTALAR EN ESTE DISPOSITIVO'],
  'pour installer : bouton Partager, puis « Sur l\'écran d\'accueil »': ['to install: Share button, then "Add to Home Screen"', 'para instalar: botón Compartir y luego «Añadir a pantalla de inicio»'],
  
  
  
  
  'MISSIONS DU JOUR': ['DAILY MISSIONS', 'MISIONES DEL DÍA'], 'FAIT': ['DONE', 'HECHA'],
  'NIVEAU': ['LEVEL', 'NIVEL'], 'record {n}': ['best {n}', 'récord {n}'], '{n} pts en {l}': ['{n} pts in {l}', '{n} pts en {l}'],
  // atelier
  
  'MAX': ['MAX', 'MÁX'], 'SKINS': ['SKINS', 'SKINS'], 'PASS {n}': ['PASS {n}', 'PASE {n}'], 'ACHETER {n} ◆': ['BUY {n} ◆', 'COMPRAR {n} ◆'],
  'à gagner au palier {n} du pass': ['earned at pass tier {n}', 'se gana en el nivel {n} del pase'], 'à gagner : {f}': ['to earn it: {f}', 'para ganarlo: {f}'],
  'aucun effet spécial': ['no special effect', 'sin efecto especial'],
  // pass
  'PASS  ·  SAISON {n}': ['PASS  ·  SEASON {n}', 'PASE  ·  TEMPORADA {n}'], 
  'GRATUIT': ['FREE', 'GRATIS'], 'PREMIUM  ·  pas encore en vente': ['PREMIUM  ·  not on sale yet', 'PREMIUM  ·  aún no está a la venta'],
  'PRENDRE': ['CLAIM', 'RECOGER'], 'obtenu': ['claimed', 'obtenido'],
  'touche PRENDRE pour récupérer tes récompenses': ['tap CLAIM to collect your rewards', 'toca RECOGER para obtener tus recompensas'],
  // fin de partie
  'NOUVEAU RECORD': ['NEW BEST', 'NUEVO RÉCORD'], 'record égalé : {n}': ['best equalled: {n}', 'récord igualado: {n}'],
  'record : {b}  ·  il te manquait {d}': ['best: {b}  ·  you were {d} short', 'récord: {b}  ·  te faltaron {d}'],
  'MEILLEUR x': ['BEST x', 'MEJOR x'], 'TUÉS': ['KILLS', 'BAJAS'], 'À LA SUITE': ['IN A ROW', 'SEGUIDOS'], 'FRÔLEMENTS': ['GRAZES', 'ROCES'], 'PARFAITS': ['PERFECTS', 'PERFECTOS'], 'TEMPS': ['TIME', 'TIEMPO'],
  'partie n°{n}  ·  tué par {k}': ['run #{n}  ·  killed by {k}', 'partida n.º {n}  ·  te mató {k}'],
  'un chasseur': ['a chaser', 'un cazador'], 'un chargeur': ['a charger', 'un embestidor'], 'un tireur': ['a shooter', 'un tirador'], 'une balle': ['a bullet', 'una bala'],
  
  'PALIER {t} ATTEINT  ·  récompense à prendre dans le pass': ['TIER {t} REACHED  ·  reward waiting in the pass', 'NIVEL {t} ALCANZADO  ·  recompensa por recoger en el pase'],
  'pass : encore {x} XP avant le palier {u}': ['pass: {x} XP to tier {u}', 'pase: faltan {x} XP para el nivel {u}'],
  'NIVEAU DÉBLOQUÉ : {n}': ['LEVEL UNLOCKED: {n}', 'NIVEL DESBLOQUEADO: {n}'], 'SKIN GAGNÉ : {n}': ['SKIN EARNED: {n}', 'SKIN GANADO: {n}'], 'MISSION RÉUSSIE : {n}': ['MISSION DONE: {n}', 'MISIÓN CUMPLIDA: {n}'],
  'TOUCHE POUR REJOUER': ['TAP TO PLAY AGAIN', 'TOCA PARA VOLVER A JUGAR'], 'R  OU  CLIC  =  REJOUER': ['R  OR  CLICK  =  PLAY AGAIN', 'R  O  CLIC  =  OTRA VEZ'],
   
  // classement mondial
  'CLASSEMENT': ['RANKING', 'RANKING'], 'CLASSEMENT MONDIAL': ['WORLD RANKING', 'RANKING MUNDIAL'],
  'AUJOURD\'HUI': ['TODAY', 'HOY'], 'DEPUIS TOUJOURS': ['ALL TIME', 'DE SIEMPRE'],
  'chargement…': ['loading…', 'cargando…'], 'classement indisponible pour le moment': ['ranking unavailable right now', 'ranking no disponible por ahora'],
  'ferme et rouvre le jeu pour le mettre à jour, puis reviens': ['close and reopen the game to update it, then come back', 'cierra y vuelve a abrir el juego para actualizarlo, y regresa'],
  'personne encore : sois le premier': ['nobody yet: be the first', 'nadie todavía: sé el primero'],
  'toi : {name}  ·  n°{r}  ·  {s}': ['you: {name}  ·  #{r}  ·  {s}', 'tú: {name}  ·  n.º {r}  ·  {s}'], 'aucun score de toi ici (NORMAL ou EXTRÊME)': ['no score of yours here (NORMAL or EXTREME)', 'aún sin puntuación tuya (NORMAL o EXTREMO)'],
  'envoi au classement mondial…': ['sending to the world leaderboard…', 'enviando a la clasificación mundial…'], '✓ score reçu par le classement mondial': ['✓ score received by the world leaderboard', '✓ puntuación recibida por la clasificación mundial'],
  'classement : pas de réseau, ton score partira plus tard': ['leaderboard: no network, your score will be sent later', 'clasificación: sin red, tu puntuación se enviará más tarde'],
  'DÉCOUVERTE ne compte pas au classement mondial : joue en NORMAL': ['EASY does not count for the world leaderboard: play NORMAL', 'FÁCIL no cuenta para la clasificación mundial: juega en NORMAL'],
  'classement : ferme et rouvre le jeu pour le mettre à jour': ['leaderboard: close and reopen the game to update it', 'clasificación: cierra y abre el juego para actualizarlo'],
  'classement : cette partie n\'a pas été acceptée': ['leaderboard: this run was not accepted', 'clasificación: esta partida no fue aceptada'],
  'MONDIAL AUJOURD\'HUI : n°{r}  ·  {name}': ['WORLD TODAY: #{r}  ·  {name}', 'MUNDIAL HOY: n.º {r}  ·  {name}'],
  // cartes
  'AURA': ['AURA', 'AURA'], 'Zone de frôlement': ['Graze zone', 'Zona de roce'], 'plus large (+6)': ['wider (+6)', 'más ancha (+6)'],
  'RÉFLEXE': ['REFLEX', 'REFLEJO'], 'Dash rechargé': ['Dash recharges', 'El dash se recarga'], '12 % plus vite': ['12% faster', 'un 12 % más rápido'],
  'LAME': ['BLADE', 'FILO'], 'Le dash tue': ['Dash kills', 'El dash mata'],
  'ÉLAN': ['MOMENTUM', 'IMPULSO'], 'Dash plus long': ['Longer dash', 'Dash más largo'], '(+30)': ['(+30)', '(+30)'],
  'BRAISE': ['EMBER', 'BRASA'], 'Le multiplicateur': ['The multiplier', 'El multiplicador'], 'tient 0,8 s de plus': ['holds 0.8 s longer', 'aguanta 0,8 s más'],
  'FIÈVRE': ['FEVER', 'FIEBRE'],  'monte 50 % plus vite': ['rises 50% faster', 'sube un 50 % más rápido'],
  'AVIDE': ['GREED', 'AVARO'], 'Score +25 %': ['Score +25%', 'Puntos +25 %'],
  'BOUCLIER': ['SHIELD', 'ESCUDO'], 'Encaisse un coup': ['Takes one hit', 'Aguanta un golpe'], 'à ta place': ['for you', 'por ti'],
  'ONDE': ['SHOCKWAVE', 'ONDA'], 'Un PARFAIT tue': ['A PERFECT kills', 'Un PERFECTO mata'], 'autour de toi': ['all around you', 'a tu alrededor'],
  'PACTE': ['PACT', 'PACTO'], 'Score x2, mais': ['Score x2, but', 'Puntos x2, pero'], 'tout va 15 % plus vite': ['all is 15% faster', 'todo va un 15 % más rápido'],
  // atelier : améliorations
  'PRIME': ['BOUNTY', 'PRIMA'], '+10 % d\'éclats ◆ par partie': ['+10% shards ◆ per run', '+10 % de fragmentos ◆ por partida'],
  'RELANCE': ['REROLL', 'CAMBIO'], 'Change tes cartes 1 fois de plus par partie': ['Swap your cards 1 more time per run', 'Cambia tus cartas 1 vez más por partida'],
  'DÉPART CHAUD': ['HOT START', 'SALIDA CALIENTE'], 'Commence avec +1 au multiplicateur': ['Start with +1 multiplier', 'Empieza con +1 al multiplicador'],
  'GARDE': ['GUARD', 'GUARDIA'], 'Commence la partie avec un bouclier': ['Start the run with a shield', 'Empieza la partida con un escudo'],
  '4e CARTE': ['4th CARD', '4.ª CARTA'], '4 cartes au choix au lieu de 3': ['4 cards to pick from instead of 3', '4 cartas para elegir en lugar de 3'],
  // skins
  'VIF': ['VIF', 'VIF'], 'AMBRE': ['AMBER', 'ÁMBAR'], 'ROSE': ['PINK', 'ROSA'], 'GIVRE': ['FROST', 'ESCARCHA'], 'FLÈCHE': ['ARROW', 'FLECHA'], 'ÉTOILE': ['STAR', 'ESTRELLA'],
  'COMÈTE': ['COMET', 'COMETA'], 'ÉCLAIR': ['BOLT', 'RAYO'], 'SPECTRE': ['GHOST', 'ESPECTRO'], 'VIOLET': ['VIOLET', 'VIOLETA'], 'OR': ['GOLD', 'ORO'], 'PRISME': ['PRISM', 'PRISMA'],
  'le multiplicateur tient 0,5 s de plus': ['the multiplier holds 0.5 s longer', 'el multiplicador aguanta 0,5 s más'],
  '+10 % d\'éclats gagnés': ['+10% shards earned', '+10 % de fragmentos'],
  'chasseurs 8 % plus lents, mais score −5 %': ['chasers 8% slower, but score −5%', 'cazadores un 8 % más lentos, pero puntos −5 %'],
  'dash plus long, mais recharge un peu plus lente': ['longer dash, but slightly slower recharge', 'dash más largo, pero recarga algo más lenta'],
  'frôlement plus large, mais dash qui tue moins large': ['wider graze, but narrower killing dash', 'roce más ancho, pero el dash mata más estrecho'],
  'commence à x2, mais le multiplicateur redescend plus vite': ['starts at x2, but the multiplier drops faster', 'empieza en x2, pero el multiplicador baja más rápido'],
  'dash rechargé plus vite, mais plus court': ['faster dash recharge, but shorter dash', 'el dash se recarga antes, pero es más corto'],
  'un bouclier pendant les 20 premières secondes': ['a shield for the first 20 seconds', 'un escudo durante los primeros 20 segundos'],
  'atteins le x8 en NORMAL ou plus': ['reach x8 on NORMAL or higher', 'alcanza el x8 en NORMAL o más'], 'survis 60 s en NORMAL ou plus': ['survive 60 s on NORMAL or higher', 'sobrevive 60 s en NORMAL o más'], 'récupère 7 bonus du jour': ['claim 7 daily bonuses', 'recoge 7 bonos diarios'],
  'x8': ['x8', 'x8'], '60 s': ['60 s', '60 s'], '7 BONUS': ['7 BONUSES', '7 BONOS'],
  // missions
  'Frôle 25 fois': ['Graze 25 times', 'Roza 25 veces'], 'Tue 20 ennemis': ['Kill 20 enemies', 'Mata a 20 enemigos'], 'Réussis 3 PARFAITS': ['Land 3 PERFECTS', 'Logra 3 PERFECTOS'],
  'Atteins le x4': ['Reach x4', 'Alcanza el x4'], 'Survis 40 s': ['Survive 40 s', 'Sobrevive 40 s'], 'Tue 3 ennemis à la suite': ['Kill 3 enemies in a row', 'Mata a 3 enemigos seguidos'],
  'Joue 5 parties': ['Play 5 runs', 'Juega 5 partidas'], 'Marque 1500 points': ['Score 1500 points', 'Consigue 1500 puntos'],
  // niveaux
  'ARÈNE': ['ARENA', 'ARENA'], 'ESSAIM': ['SWARM', 'ENJAMBRE'], 'MITRAILLE': ['BARRAGE', 'METRALLA'], 'RUÉE': ['STAMPEDE', 'ESTAMPIDA'],
   
   
  // manette à l'écran et reprise
  'MANETTE À L\'ÉCRAN': ['ON-SCREEN CONTROLS', 'MANDO EN PANTALLA'], 'Joystick à gauche, dash à droite': ['Stick on the left, dash on the right', 'Joystick a la izquierda, dash a la derecha'],
  'POSE TON DOIGT POUR REPRENDRE': ['TOUCH THE SCREEN TO CONTINUE', 'PON EL DEDO PARA CONTINUAR'], 'POUSSE LE JOYSTICK POUR REPRENDRE': ['PUSH THE STICK TO CONTINUE', 'MUEVE EL JOYSTICK PARA CONTINUAR'],
  'Pousse le joystick : va dans le cercle': ['Push the stick: go to the circle', 'Mueve el joystick: ve al círculo'], 'Va vers les ennemis, puis touche DASH': ['Move toward the enemies, then tap DASH', 'Ve hacia los enemigos y toca DASH'],
  // difficultés, défi, tutoriel, boss, réglages, succès, traînées
  'DÉCOUVERTE': ['EASY', 'FÁCIL'],
  'NORMAL': ['NORMAL', 'NORMAL'],
  'EXTRÊME': ['EXTREME', 'EXTREMO'],
  'Plus lent, 2 boucliers. Pour apprendre.': ['Slower, 2 shields. Learn the ropes.', 'Más lento, 2 escudos. Para aprender.'],
  'Le vrai VIF.': ['The real VIF.', 'El auténtico VIF.'],
  'Plus rapide. Points x1,5.': ['Faster. Points x1.5.', 'Más rápido. Puntos x1,5.'],
  'Bats le Colosse ou survis 60 s': ['Beat the Colossus or survive 60 s', 'Vence al Coloso o sobrevive 60 s'],
  'DÉFI DU JOUR': ['DAILY CHALLENGE', 'DESAFÍO DEL DÍA'],
  'la même partie pour tous  ·  +{n} ◆': ['same run for everyone  ·  +{n} ◆', 'la misma partida para todos  ·  +{n} ◆'],
  'ton meilleur : {n}': ['your best: {n}', 'tu mejor: {n}'],
  'Glisse ton doigt : va dans le cercle': ['Drag your finger: go to the circle', 'Desliza el dedo: ve al círculo'],
  'Bouge la souris : va dans le cercle': ['Move the mouse: go to the circle', 'Mueve el ratón: ve al círculo'],
  'Laisse passer les balles tout près, sans les toucher': ['Let the bullets pass close, without touching them', 'Deja pasar las balas muy cerca, sin tocarlas'],
  'Frôler fait monter tes points': ['Grazing boosts your points', 'Rozar aumenta tus puntos'],
  'Vise les ennemis, puis touche avec l\'autre pouce': ['Aim at the enemies, then tap with your other thumb', 'Apunta a los enemigos y toca con el otro pulgar'],
  'Vise les ennemis, puis clique': ['Aim at the enemies, then click', 'Apunta a los enemigos y haz clic'],
  'Le dash tue et te protège': ['The dash kills and protects you', 'El dash mata y te protege'],
  'TU ES PRÊT !': ['YOU\'RE READY!', '¡YA ESTÁS LISTO!'],
  'PASSER': ['SKIP', 'SALTAR'],
  'BIEN !': ['NICE!', '¡BIEN!'],
  'LE COLOSSE': ['THE COLOSSUS', 'EL COLOSO'],
  'LE COLOSSE ARRIVE': ['THE COLOSSUS IS COMING', 'LLEGA EL COLOSO'],
  'Dashe à travers pour le blesser': ['Dash through it to hurt it', 'Atraviésalo con el dash para herirlo'],
  'COLOSSE VAINCU': ['COLOSSUS DEFEATED', 'COLOSO DERROTADO'],
  'LE COLOSSE S\'ENFUIT': ['THE COLOSSUS FLEES', 'EL COLOSO HUYE'],
  'le Colosse': ['the Colossus', 'el Coloso'],
  'PARFAIT': ['PERFECT', 'PERFECTO'],
  'RISQUE': ['RISK', 'RIESGO'],
  'REPRENDRE': ['RESUME', 'CONTINUAR'],
  'SÛR ? TOUCHE ENCORE POUR QUITTER': ['SURE? TAP AGAIN TO QUIT', '¿SEGURO? TOCA OTRA VEZ PARA SALIR'],
  'RÉGLAGES': ['SETTINGS', 'AJUSTES'],
  'OUI': ['ON', 'SÍ'],
  'NON': ['OFF', 'NO'],
  'SON': ['SOUND', 'SONIDO'],
  'LANGUE': ['LANGUAGE', 'IDIOMA'],
  'VIBRATIONS': ['VIBRATION', 'VIBRACIÓN'],
  'SECOUSSES': ['SCREEN SHAKE', 'TEMBLOR'],
  'L\'écran bouge lors des chocs': ['The screen moves on impacts', 'La pantalla se mueve con los golpes'],
  'FLASHS': ['FLASHES', 'DESTELLOS'],
  'Coupe-les si la lumière te gêne': ['Turn off if bright light bothers you', 'Quítalos si te molesta la luz'],
  'CONTRASTE RENFORCÉ': ['HIGH CONTRAST', 'ALTO CONTRASTE'],
  'Ennemis et balles plus visibles': ['Enemies and bullets stand out more', 'Enemigos y balas más visibles'],
  'REFAIRE LE TUTORIEL': ['REPLAY TUTORIAL', 'REPETIR EL TUTORIAL'],
  'SUCCÈS': ['ACHIEVEMENTS', 'LOGROS'],
  'SUCCÈS  ·  {a}/{b}': ['ACHIEVEMENTS  ·  {a}/{b}', 'LOGROS  ·  {a}/{b}'],
  '{a} sur {b} réussis': ['{a} of {b} done', '{a} de {b} logrados'],
  'SUCCÈS : {n}': ['ACHIEVEMENT: {n}', 'LOGRO: {n}'],
  'BIENTÔT : {n}  ·  {d}  ({a}/{b})': ['ALMOST: {n}  ·  {d}  ({a}/{b})', 'CASI: {n}  ·  {d}  ({a}/{b})'],
  'MODE EXTRÊME DÉBLOQUÉ': ['EXTREME MODE UNLOCKED', 'MODO EXTREMO DESBLOQUEADO'],
  'PREMIER PAS': ['FIRST STEPS', 'PRIMEROS PASOS'],
  'Finis une partie': ['Finish a run', 'Termina una partida'],
  'TÊTE BRÛLÉE': ['DAREDEVIL', 'TEMERARIO'],
  'Frôle 10 fois en une partie': ['Graze 10 times in one run', 'Roza 10 veces en una partida'],
  'HABITUÉ': ['REGULAR', 'HABITUAL'],
  'Joue 10 parties': ['Play 10 runs', 'Juega 10 partidas'],
  'SURVIVANT': ['SURVIVOR', 'SUPERVIVIENTE'],
  'Survis 30 s': ['Survive 30 s', 'Sobrevive 30 s'],
  'ÇA CHAUFFE': ['HEATING UP', 'ESTO ARDE'],
  'BEAU SCORE': ['NICE SCORE', 'BUENA PUNTUACIÓN'],
  'Marque 2000 points': ['Score 2000 points', 'Consigue 2000 puntos'],
  'D\'UN SEUL TRAIT': ['IN ONE GO', 'DE UN TIRÓN'],
  'Tue 5 ennemis à la suite': ['Kill 5 enemies in a row', 'Mata a 5 enemigos seguidos'],
  'AU MILLIMÈTRE': ['HAIR\'S BREADTH', 'POR UN PELO'],
  '5 PARFAITS en une partie': ['5 PERFECTS in one run', '5 PERFECTOS en una partida'],
  'TOMBEUR DE COLOSSE': ['COLOSSUS SLAYER', 'MATACOLOSOS'],
  'Bats le Colosse': ['Beat the Colossus', 'Vence al Coloso'],
  'FIDÈLE': ['LOYAL', 'FIEL'],
  'Joue 7 défis du jour': ['Play 7 daily challenges', 'Juega 7 desafíos del día'],
  'PILIER': ['PILLAR', 'PILAR'],
  'Joue 100 parties': ['Play 100 runs', 'Juega 100 partidas'],
  'VIRTUOSE': ['VIRTUOSO', 'VIRTUOSO'],
  '10000 points, NORMAL ou plus': ['10000 points, NORMAL or higher', '10000 puntos, NORMAL o más'],
  'À FOND': ['FULL POWER', 'A TOPE'],
  'x8 et 90 s en une partie': ['x8 and 90 s in one run', 'x8 y 90 s en una partida'],
  'TORNADE': ['TORNADO', 'TORNADO'],
  'Tue 10 ennemis à la suite': ['Kill 10 enemies in a row', 'Mata a 10 enemigos seguidos'],
  'INCREVABLE': ['UNSTOPPABLE', 'INCANSABLE'],
  'Survis 120 s, NORMAL ou plus': ['Survive 120 s, NORMAL or higher', 'Sobrevive 120 s, NORMAL o más'],
  'TOUT TERRAIN': ['ALL-TERRAIN', 'TODOTERRENO'],
  '3000 points dans les 4 niveaux': ['3000 points on all 4 levels', '3000 puntos en los 4 niveles'],
  'SANS PEUR': ['FEARLESS', 'SIN MIEDO'],
  'Bats le Colosse en EXTRÊME': ['Beat the Colossus on EXTREME', 'Vence al Coloso en EXTREMO'],
  'AMÉLIORATIONS': ['UPGRADES', 'MEJORAS'],
  'TRAÎNÉES': ['TRAILS', 'ESTELAS'],
  'décoratif : ne change rien au jeu': ['cosmetic: does not change the game', 'decorativo: no cambia el juego'],
  'AUCUNE': ['NONE', 'NINGUNA'],
  'BULLES': ['BUBBLES', 'BURBUJAS'],
  'NEIGE': ['SNOW', 'NIEVE'],
  'NÉON': ['NEON', 'NEÓN'],
  'AURORE': ['AURORA', 'AURORA'],
  'GALAXIE': ['GALAXY', 'GALAXIA'],
  'encore {x} XP avant le palier {u}': ['{x} XP to tier {u}', 'faltan {x} XP para el nivel {u}'],
  'MAÎTRISE {n}': ['MASTERY {n}', 'MAESTRÍA {n}'],
  'MAÎTRISE {n}  ·  {a}/{b} XP avant +{s} ◆': ['MASTERY {n}  ·  {a}/{b} XP to +{s} ◆', 'MAESTRÍA {n}  ·  {a}/{b} XP para +{s} ◆'],
  'CONTRE': ['COUNTER', 'CONTRA'],
  'Un PARFAIT': ['A PERFECT', 'Un PERFECTO'],
  'recharge le dash': ['recharges the dash', 'recarga el dash'],
  'ÉCHO': ['ECHO', 'ECO'],
  'Un dash tueur explose': ['A killing dash explodes', 'Un dash que mata explota'],
  'là où il a commencé': ['where it started', 'donde empezó'],
  'TRANCHE': ['SLICE', 'TAJO'],
  'Le dash détruit les': ['Dash destroys bullets', 'El dash destruye balas'],
  'balles et fait chauffer': ['and raises the multiplier', 'y sube el multiplicador'],
  'SURCHAUFFE': ['OVERHEAT', 'SOBRECARGA'],
  'À x8, score x1,5.': ['At x8, score x1.5.', 'En x8, puntos x1,5.'],
  'Le x retombe très vite': ['Multiplier drops fast', 'Baja muy rápido'],
  'VERRE': ['GLASS', 'CRISTAL'],
  'PARFAITS faciles et x2,': ['Easy PERFECTS and x2,', 'PERFECTOS fáciles y x2,'],
  'mais tu es plus fragile': ['but you are fragile', 'pero eres más frágil'],
};

let lang = 'fr';
export const getLang = () => lang;
export function setLang(code) { lang = LANGS.includes(code) ? code : 'en'; return lang; } // langue inconnue : anglais
export const nextLang = () => setLang(LANGS[(LANGS.indexOf(lang) + 1) % LANGS.length]);
export function tr(s, vars) {
  const row = T[s], i = LANGS.indexOf(lang) - 1;
  let out = i >= 0 && row && row[i] ? row[i] : s;
  if (vars) for (const k in vars) out = out.split(`{${k}}`).join(vars[k]);
  return out;
}
