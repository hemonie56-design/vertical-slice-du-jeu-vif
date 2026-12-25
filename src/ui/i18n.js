// Traductions. La clé est le texte français tel qu'il est écrit dans le code ; {nom} est remplacé par une valeur.
// Ajouter une langue : un code dans LANGS, son nom dans LANG_NAMES, et une colonne de plus dans chaque ligne de T.
// Un test vérifie que chaque texte du jeu a bien une traduction dans chaque langue.
export const LANGS = ['fr', 'en', 'es'];
export const LANG_NAMES = { fr: 'FRANÇAIS', en: 'ENGLISH', es: 'ESPAÑOL' };

//  français : [anglais, espagnol]
export const T = {
  // commun
  'SON : OUI': ['SOUND: ON', 'SONIDO: SÍ'], 'SON : NON': ['SOUND: OFF', 'SONIDO: NO'],
  'RETOUR': ['BACK', 'VOLVER'], 'MENU': ['MENU', 'MENÚ'], 'ATELIER': ['WORKSHOP', 'TALLER'], 'JOUER': ['PLAY', 'JUGAR'],
  // en jeu
  'RECORD {n}': ['BEST {n}', 'RÉCORD {n}'], 'PRÊT': ['READY', 'LISTO'],
  'FRÔLE LE ROUGE  ·  TOUCHE = DASH QUI TUE': ['GRAZE THE RED  ·  TAP = KILLING DASH', 'ROZA EL ROJO  ·  TOCA = DASH QUE MATA'],
  'FRÔLE LE ROUGE  ·  CLIC = DASH QUI TUE': ['GRAZE THE RED  ·  CLICK = KILLING DASH', 'ROZA EL ROJO  ·  CLIC = DASH QUE MATA'],
  'BOUCLIER BRISÉ': ['SHIELD BROKEN', 'ESCUDO ROTO'], 'BOUCLIER ÉTEINT': ['SHIELD EXPIRED', 'ESCUDO AGOTADO'],
  // choix de carte
  'VAGUE EN APPROCHE  ·  CHOISIS UNE CARTE': ['WAVE INCOMING  ·  PICK A CARD', 'SE ACERCA UNA OLEADA  ·  ELIGE UNA CARTA'],
  'niveau {a} / {b}': ['level {a} / {b}', 'nivel {a} / {b}'], 'unique': ['one only', 'única'],
  'MENU (abandonner la partie)': ['MENU (abandon this run)', 'MENÚ (abandonar la partida)'],
  'RELANCER LES CARTES ({n})': ['REROLL CARDS ({n})', 'CAMBIAR LAS CARTAS ({n})'],
  // accueil
  'FRÔLE LA MORT. DASHE À TRAVERS.': ['GRAZE DEATH. DASH THROUGH IT.', 'ROZA LA MUERTE. ATRAVIÉSALA.'],
  'BONUS DU JOUR {d}/7  ·  +{r} ◆  ·  RÉCUPÉRER': ['DAILY BONUS {d}/7  ·  +{r} ◆  ·  CLAIM', 'BONO DIARIO {d}/7  ·  +{r} ◆  ·  RECOGER'],
  'bonus du jour récupéré  ·  série : jour {d}/7  ·  reviens demain': ['daily bonus claimed  ·  streak: day {d}/7  ·  come back tomorrow', 'bono diario recogido  ·  racha: día {d}/7  ·  vuelve mañana'],
  'TOURNE TON TÉLÉPHONE': ['ROTATE YOUR PHONE', 'GIRA TU TELÉFONO'],
  'PASS  ·  {n} À PRENDRE': ['PASS  ·  {n} TO CLAIM', 'PASE  ·  {n} POR RECOGER'], 'PASS  ·  {a}/{b}': ['PASS  ·  {a}/{b}', 'PASE  ·  {a}/{b}'], 'PASS': ['PASS', 'PASE'],
  'INSTALLER SUR CET APPAREIL': ['INSTALL ON THIS DEVICE', 'INSTALAR EN ESTE DISPOSITIVO'],
  'pour installer : bouton Partager, puis « Sur l\'écran d\'accueil »': ['to install: Share button, then "Add to Home Screen"', 'para instalar: botón Compartir y luego «Añadir a pantalla de inicio»'],
  'glisse n\'importe où = pousser la visée   ·   tap = dash': ['drag anywhere = push the aim   ·   tap = dash', 'desliza donde quieras = mover la mira   ·   toca = dash'],
  'glisse = bouger   ·   touche = dash': ['drag = move   ·   tap = dash', 'desliza = mover   ·   toca = dash'],
  'souris = bouger   ·   clic / espace = dash   ·   M = son': ['mouse = move   ·   click / space = dash   ·   M = sound', 'ratón = mover   ·   clic / espacio = dash   ·   M = sonido'],
  'record {b}   ·   {n} runs': ['best {b}   ·   {n} runs', 'récord {b}   ·   {n} partidas'],
  'MISSIONS DU JOUR': ['DAILY MISSIONS', 'MISIONES DEL DÍA'], 'FAIT': ['DONE', 'HECHA'],
  'NIVEAU': ['LEVEL', 'NIVEL'], 'record {n}': ['best {n}', 'récord {n}'], '{n} pts en {l}': ['{n} pts in {l}', '{n} pts en {l}'],
  // atelier
  'améliorations permanentes, payées en éclats gagnés en jouant': ['permanent upgrades, paid with shards earned by playing', 'mejoras permanentes, pagadas con fragmentos ganados jugando'],
  'MAX': ['MAX', 'MÁX'], 'SKINS': ['SKINS', 'SKINS'], 'PASS {n}': ['PASS {n}', 'PASE {n}'], 'ACHETER {n} ◆': ['BUY {n} ◆', 'COMPRAR {n} ◆'],
  '  ·  à gagner au palier {n} du pass': ['  ·  earned at pass tier {n}', '  ·  se gana en el nivel {n} del pase'], '  ·  à gagner : {f}': ['  ·  to earn it: {f}', '  ·  para ganarlo: {f}'],
  'aucun effet, le style de référence': ['no effect, the reference style', 'sin efecto, el estilo de referencia'],
  // pass
  'PASS  ·  SAISON {n}': ['PASS  ·  SEASON {n}', 'PASE  ·  TEMPORADA {n}'], 'pass terminé, bravo': ['pass complete, well done', 'pase completado, ¡bravo!'],
  'palier {t}/{n}  ·  encore {x} XP avant le palier {u}  ·  jouer et finir des missions rapporte de l\'XP': ['tier {t}/{n}  ·  {x} XP to tier {u}  ·  playing and finishing missions earns XP', 'nivel {t}/{n}  ·  faltan {x} XP para el nivel {u}  ·  jugar y completar misiones da XP'],
  'GRATUIT': ['FREE', 'GRATIS'], 'PREMIUM  ·  pas encore en vente': ['PREMIUM  ·  not on sale yet', 'PREMIUM  ·  aún no está a la venta'],
  'PRENDRE': ['CLAIM', 'RECOGER'], 'obtenu': ['claimed', 'obtenido'],
  'touche PRENDRE pour récupérer tes récompenses': ['tap CLAIM to collect your rewards', 'toca RECOGER para obtener tus recompensas'],
  // fin de partie
  'NOUVEAU RECORD': ['NEW BEST', 'NUEVO RÉCORD'], 'record égalé : {n}': ['best equalled: {n}', 'récord igualado: {n}'],
  'record {l} : {b}  ·  il te manquait {d}': ['{l} best: {b}  ·  you were {d} short', 'récord {l}: {b}  ·  te faltaron {d}'],
  'MULT MAX': ['MAX MULT', 'MULT MÁX'], 'KILLS': ['KILLS', 'BAJAS'], 'CHAÎNE': ['CHAIN', 'CADENA'], 'FRÔLEMENTS': ['GRAZES', 'ROCES'], 'CLUTCHS': ['CLUTCHES', 'CLUTCHES'], 'TEMPS': ['TIME', 'TIEMPO'],
  'run n°{n}  ·  skin {s}  ·  tué par {k}': ['run #{n}  ·  skin {s}  ·  killed by {k}', 'partida n.º {n}  ·  skin {s}  ·  te mató {k}'],
  'un chasseur': ['a chaser', 'un cazador'], 'un chargeur': ['a charger', 'un embestidor'], 'un tireur': ['a shooter', 'un tirador'], 'une balle': ['a bullet', 'una bala'],
  'pass terminé': ['pass complete', 'pase completado'],
  'PALIER {t} ATTEINT  ·  récompense à prendre dans le pass': ['TIER {t} REACHED  ·  reward waiting in the pass', 'NIVEL {t} ALCANZADO  ·  recompensa por recoger en el pase'],
  'pass : encore {x} XP avant le palier {u}': ['pass: {x} XP to tier {u}', 'pase: faltan {x} XP para el nivel {u}'],
  'NIVEAU DÉBLOQUÉ : {n}': ['LEVEL UNLOCKED: {n}', 'NIVEL DESBLOQUEADO: {n}'], 'SKIN GAGNÉ : {n}': ['SKIN EARNED: {n}', 'SKIN GANADO: {n}'], 'MISSION RÉUSSIE : {n}': ['MISSION DONE: {n}', 'MISIÓN CUMPLIDA: {n}'],
  'TOUCHE POUR REJOUER': ['TAP TO PLAY AGAIN', 'TOCA PARA VOLVER A JUGAR'], 'R  OU  CLIC  =  REJOUER': ['R  OR  CLICK  =  PLAY AGAIN', 'R  O  CLIC  =  OTRA VEZ'],
  'journal copié': ['log copied', 'registro copiado'], 'L = copier le journal': ['L = copy the log', 'L = copiar el registro'],
  // classement mondial
  'CLASSEMENT': ['RANKING', 'RANKING'], 'CLASSEMENT MONDIAL': ['WORLD RANKING', 'RANKING MUNDIAL'],
  'AUJOURD\'HUI': ['TODAY', 'HOY'], 'DEPUIS TOUJOURS': ['ALL TIME', 'DE SIEMPRE'],
  'chargement…': ['loading…', 'cargando…'], 'classement indisponible pour le moment': ['ranking unavailable right now', 'ranking no disponible por ahora'],
  'ferme et rouvre le jeu pour le mettre à jour, puis reviens': ['close and reopen the game to update it, then come back', 'cierra y vuelve a abrir el juego para actualizarlo, y regresa'],
  'personne encore : sois le premier': ['nobody yet: be the first', 'nadie todavía: sé el primero'],
  'toi : {name}  ·  n°{r}  ·  {s}': ['you: {name}  ·  #{r}  ·  {s}', 'tú: {name}  ·  n.º {r}  ·  {s}'], 'pas encore de score ici': ['no score here yet', 'aún sin puntuación aquí'],
  'MONDIAL AUJOURD\'HUI : n°{r}  ·  {name}': ['WORLD TODAY: #{r}  ·  {name}', 'MUNDIAL HOY: n.º {r}  ·  {name}'],
  // cartes
  'AURA': ['AURA', 'AURA'], 'Zone de frôlement': ['Graze zone', 'Zona de roce'], 'plus large (+6)': ['wider (+6)', 'más ancha (+6)'],
  'RÉFLEXE': ['REFLEX', 'REFLEJO'], 'Dash rechargé': ['Dash recharges', 'El dash se recarga'], '12 % plus vite': ['12% faster', 'un 12 % más rápido'],
  'LAME': ['BLADE', 'FILO'], 'Le dash tue': ['Dash kills', 'El dash mata'],
  'ÉLAN': ['MOMENTUM', 'IMPULSO'], 'Dash plus long': ['Longer dash', 'Dash más largo'], '(+30)': ['(+30)', '(+30)'],
  'BRAISE': ['EMBER', 'BRASA'], 'Le multiplicateur': ['The multiplier', 'El multiplicador'], 'tient 0,8 s de plus': ['holds 0.8 s longer', 'aguanta 0,8 s más'],
  'FIÈVRE': ['FEVER', 'FIEBRE'], 'Chaque frôlement': ['Each graze', 'Cada roce'], 'chauffe 50 % de plus': ['heats 50% more', 'calienta un 50 % más'],
  'AVIDE': ['GREED', 'AVARO'], 'Score +25 %': ['Score +25%', 'Puntos +25 %'],
  'BOUCLIER': ['SHIELD', 'ESCUDO'], 'Encaisse un coup': ['Takes one hit', 'Aguanta un golpe'], 'à ta place': ['for you', 'por ti'],
  'ONDE': ['SHOCKWAVE', 'ONDA'], 'Un clutch tue': ['A clutch kills', 'Un clutch mata'], 'tout ce qui est proche': ['everything nearby', 'todo lo cercano'],
  'PACTE': ['PACT', 'PACTO'], 'Score x2, mais': ['Score x2, but', 'Puntos x2, pero'], 'tout va 15 % plus vite': ['all is 15% faster', 'todo va un 15 % más rápido'],
  // atelier : améliorations
  'PRIME': ['BOUNTY', 'PRIMA'], '+10 % d\'éclats gagnés par run': ['+10% shards earned per run', '+10 % de fragmentos por partida'],
  'RELANCE': ['REROLL', 'CAMBIO'], '+1 relance des cartes par run': ['+1 card reroll per run', '+1 cambio de cartas por partida'],
  'DÉPART CHAUD': ['HOT START', 'SALIDA CALIENTE'], 'Commence un cran de multiplicateur plus haut': ['Start one multiplier step higher', 'Empieza con un multiplicador más alto'],
  'GARDE': ['GUARD', 'GUARDIA'], 'Commence la run avec un bouclier': ['Start the run with a shield', 'Empieza la partida con un escudo'],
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
  'atteins le x8': ['reach x8', 'alcanza el x8'], 'survis 60 s': ['survive 60 s', 'sobrevive 60 s'], '7 jours de bonus d\'affilée': ['7 daily bonuses in a row', '7 bonos diarios seguidos'],
  'x8': ['x8', 'x8'], '60 s': ['60 s', '60 s'], '7 JOURS': ['7 DAYS', '7 DÍAS'],
  // missions
  'Frôle 25 fois': ['Graze 25 times', 'Roza 25 veces'], 'Tue 20 ennemis': ['Kill 20 enemies', 'Mata a 20 enemigos'], 'Réussis 3 clutchs': ['Land 3 clutches', 'Logra 3 clutches'],
  'Atteins le x4': ['Reach x4', 'Alcanza el x4'], 'Survis 40 s': ['Survive 40 s', 'Sobrevive 40 s'], 'Enchaîne 3 kills': ['Chain 3 kills', 'Encadena 3 bajas'],
  'Joue 5 parties': ['Play 5 runs', 'Juega 5 partidas'], 'Marque 1500 points': ['Score 1500 points', 'Consigue 1500 puntos'],
  // niveaux
  'ARÈNE': ['ARENA', 'ARENA'], 'ESSAIM': ['SWARM', 'ENJAMBRE'], 'MITRAILLE': ['BARRAGE', 'METRALLA'], 'RUÉE': ['STAMPEDE', 'ESTAMPIDA'],
  'le mélange d\'origine': ['the original mix', 'la mezcla original'], 'que des chasseurs, en nombre': ['chasers only, lots of them', 'solo cazadores, muchos'],
  'des tireurs dès le début': ['shooters from the start', 'tiradores desde el inicio'], 'des chargeurs dès le début': ['chargers from the start', 'embestidores desde el inicio'],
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
