-- D1 schema for the live activity counter
CREATE TABLE IF NOT EXISTS views (
  env     TEXT    NOT NULL,
  product TEXT    NOT NULL,
  sid     TEXT    NOT NULL,
  ts      INTEGER NOT NULL,
  PRIMARY KEY (env, product, sid)
);
CREATE INDEX IF NOT EXISTS views_ts ON views (ts);
