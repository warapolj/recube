-- Speed up /api/competitions/:key lookups by indexing solves.competition_id and solves.competition_name
CREATE INDEX IF NOT EXISTS idx_solves_comp_id ON solves(competition_id);
CREATE INDEX IF NOT EXISTS idx_solves_comp_name ON solves(competition_name);
