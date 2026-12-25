-- Classement mondial : le meilleur score de chaque joueur, par niveau et par jour (UTC).
CREATE TABLE IF NOT EXISTS scores (
  player  TEXT    NOT NULL,  -- empreinte de l'identifiant de l'appareil (jamais l'identifiant lui-même)
  level   TEXT    NOT NULL,
  day     TEXT    NOT NULL,  -- AAAA-MM-JJ, UTC
  score   INTEGER NOT NULL,
  name    TEXT    NOT NULL,  -- pseudo généré par le serveur
  skin    TEXT    NOT NULL,
  t       REAL    NOT NULL,  -- durée de la partie en secondes
  created INTEGER NOT NULL,
  PRIMARY KEY (player, level, day)
);
CREATE INDEX IF NOT EXISTS scores_level_score ON scores (level, score DESC);
CREATE INDEX IF NOT EXISTS scores_level_day_score ON scores (level, day, score DESC);
