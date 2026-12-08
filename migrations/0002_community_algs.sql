CREATE TABLE IF NOT EXISTS community_algs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  set_id TEXT NOT NULL,
  group_name TEXT NOT NULL DEFAULT 'Community',
  case_name TEXT NOT NULL,
  alg TEXT NOT NULL,
  diagram_mode TEXT NOT NULL DEFAULT 'PLL',
  notes TEXT,
  author TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_community_algs_set ON community_algs(set_id, created_at DESC);
