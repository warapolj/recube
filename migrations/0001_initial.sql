-- recube initial Cloudflare D1 schema
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS wca_competitions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  country_iso2 TEXT,
  city TEXT,
  start_date TEXT,
  end_date TEXT,
  is_wca INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS wca_persons (
  id TEXT PRIMARY KEY,
  wca_id TEXT UNIQUE,
  name TEXT NOT NULL,
  country_iso2 TEXT,
  avatar_url TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS scrambles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event TEXT NOT NULL,
  scramble_text TEXT NOT NULL,
  canonical_hash TEXT NOT NULL,
  competition_id TEXT,
  competition_name TEXT,
  round_name TEXT,
  group_id TEXT,
  is_extra INTEGER NOT NULL DEFAULT 0,
  scramble_num INTEGER,
  source TEXT NOT NULL DEFAULT 'user',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(event, canonical_hash)
);

CREATE TABLE IF NOT EXISTS solves (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source TEXT NOT NULL DEFAULT 'user',
  source_id TEXT,
  source_url TEXT,
  scramble_id INTEGER NOT NULL REFERENCES scrambles(id),
  event TEXT NOT NULL,
  solver_name TEXT NOT NULL,
  solver_wca_id TEXT,
  time_centis INTEGER,
  time_display TEXT NOT NULL,
  is_dnf INTEGER NOT NULL DEFAULT 0,
  is_plus2 INTEGER NOT NULL DEFAULT 0,
  method TEXT,
  solve_date TEXT,
  competition_id TEXT,
  competition_name TEXT,
  reconstructor TEXT,
  video_url TEXT,
  tags TEXT NOT NULL DEFAULT '[]',
  reconstruction_raw TEXT NOT NULL,
  stm INTEGER,
  etm INTEGER,
  tps REAL,
  stats_json TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(source, source_id)
);

CREATE TABLE IF NOT EXISTS alg_occurrences (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  solve_id INTEGER NOT NULL REFERENCES solves(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  case_name TEXT NOT NULL,
  raw_alg TEXT NOT NULL,
  normalized_alg TEXT NOT NULL,
  pre_auf TEXT,
  post_auf TEXT,
  move_count INTEGER,
  solver_name TEXT NOT NULL,
  solver_wca_id TEXT,
  event TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_scrambles_event ON scrambles(event);
CREATE INDEX IF NOT EXISTS idx_scrambles_comp ON scrambles(competition_id, competition_name);
CREATE INDEX IF NOT EXISTS idx_solves_scramble ON solves(scramble_id);
CREATE INDEX IF NOT EXISTS idx_solves_event ON solves(event);
CREATE INDEX IF NOT EXISTS idx_solves_solver ON solves(solver_name);
CREATE INDEX IF NOT EXISTS idx_solves_solver_wca ON solves(solver_wca_id);
CREATE INDEX IF NOT EXISTS idx_solves_date ON solves(solve_date DESC);
CREATE INDEX IF NOT EXISTS idx_solves_time ON solves(time_centis ASC);
CREATE INDEX IF NOT EXISTS idx_solves_method ON solves(method);
CREATE INDEX IF NOT EXISTS idx_algs_category_case ON alg_occurrences(category, case_name);
CREATE INDEX IF NOT EXISTS idx_algs_normalized ON alg_occurrences(category, normalized_alg);
CREATE INDEX IF NOT EXISTS idx_algs_solver ON alg_occurrences(solver_name);
CREATE INDEX IF NOT EXISTS idx_algs_solve ON alg_occurrences(solve_id);
