-- Auto-generated from reco.nz by scripts/import-reconz.ts
-- Credit: reco.nz and individual community reconstructors

INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'U'' L2 U L2 B2 D'' U'' B2 L2 U'' F'' L2 D R2 U L B'' D2 F2 D2 R''', 'fe49f8d3aaa96b0f', 'Guangzhou Grand Open 2026', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14241', 'https://reco.nz/solve/14241', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = 'fe49f8d3aaa96b0f'), '3x3', 'Yang Pin Xiu', 274, '2.74', 0, 0, 'CFOP', '2026-10-06', 'Guangzhou Grand Open 2026', 'Stewy', '["NR"]', 'x'' z'' // inspection
r'' F R2 r'' U r D F2 // xxcross
U'' U'' U'' R'' U R // 3rd pair
U'' R U R'' // 4th pair
R U R'' U R U2'' R'' // OLL(CP)
U // AUF', 26, 26, 9.49);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 27 (Sune)', 'R U R'' U R U2'' R''', 'R U R'' U R U2'' R''', NULL, NULL, 7, 'Yang Pin Xiu', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14241' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'R U R'' U R U2'' R''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'B2 D2 B2 D R2 U'' F2 D'' U'' B'' D2 B2 U2 R2 D F D'' F2 R', '8918b5cbfdc098bf', 'Guangzhou Grand Open 2026', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14240', 'https://reco.nz/solve/14240', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '8918b5cbfdc098bf'), '3x3', 'Xuanyi Geng', 251, '2.51', 0, 0, 'ZB', '2026-10-06', 'Guangzhou Grand Open 2026', 'Stewy', '["WR"]', 'x'' z'' // inspection
U'' r'' R2 U'' R2'' D'' R2 U R'' U'' D'' // xxcross
R'' U'' R // 3rd pair
L'' U'' L // 4th pair/ZBLS
R'' U R U R'' U2'' R U R D R'' U2 R D'' R'' // ZBLL', 32, 32, 12.75);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'R'' U R U R'' U2'' R U R D R'' U2 R D'' R''', 'R'' U R U R'' U2'' R U R D R'' U2 R D'' R''', NULL, NULL, 15, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14240' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'R'' U R U R'' U2'' R U R D R'' U2 R D'' R''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('oh', 'L2 F2 L D2 B2 D2 B2 R2 D2 L'' F2 L D B L'' F D2 R'' U'' R2 B2 U2', '1ac5c8d46d5f5f48', 'Makati Heroes Speedcubing 2026', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14147', 'https://reco.nz/solve/14147', (SELECT id FROM scrambles WHERE event = 'oh' AND canonical_hash = '1ac5c8d46d5f5f48'), 'oh', 'Crimson Arradaza', 798, '7.98', 0, 0, 'Roux', '2026-08-24', 'Makati Heroes Speedcubing 2026', 'kyh', '["NR"]', 'x'' y2 // inspection
D R U'' f'' z U'' r'' F'' // FB
U R'' U'' R U'' R'' U'' R // SS
U M'' U R U2'' R'' U R U'' r'' // SP
U'' U R'' U'' R U'' R'' U2'' F R F'' r U r'' // CMLL
M U'' M'' U'' U'' M U M // EOLRb
U'' M'' U2'' M'' U2 M'' M'' U2'' // EP', 55, 56, 6.89);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'CMLL', 'CMLL', 'U'' U R'' U'' R U'' R'' U2'' F R F'' r U r''', 'R'' U'' R U'' R'' U2'' F R F'' r U r''', 'U'' U', NULL, 12, 'Crimson Arradaza', 'oh' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14147' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'CMLL' AND a.raw_alg = 'U'' U R'' U'' R U'' R'' U2'' F R F'' r U r''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('oh', 'R2 B2 F2 U'' R2 D'' L2 D'' L2 U B2 D2 F R2 D L F L'' F'' U'' R'' U', '118cc7511fec47c5', 'Makati Heroes Speedcubing 2026', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14146', 'https://reco.nz/solve/14146', (SELECT id FROM scrambles WHERE event = 'oh' AND canonical_hash = '118cc7511fec47c5'), 'oh', 'Crimson Arradaza', 815, '8.15', 0, 0, 'Roux', '2026-08-24', 'Makati Heroes Speedcubing 2026', 'kyh', '["NR"]', 'z'' // inspection
r'' B D'' R U'' R // FB
y'' r'' U r2 M'' U'' R U2'' R'' U R U'' r'' // SS
U'' R'' U'' U'' R U'' R'' U R // SP
F R'' F'' R U R U'' R'' // CMLL
U'' R U R'' U'' M'' U R U'' U'' U r'' U'' M'' M'' // EOLR
U'' M'' M'' U2'' // EP', 54, 55, 6.63);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'CMLL', 'CMLL', 'F R'' F'' R U R U'' R''', 'F R'' F'' R U R U'' R''', NULL, NULL, 8, 'Crimson Arradaza', 'oh' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14146' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'CMLL' AND a.raw_alg = 'F R'' F'' R U R U'' R''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('oh', 'F'' L2 D2 L2 D2 B2 L2 B L2 F'' D2 F L'' D'' B L D'' F2 U2 F R', 'e98c66622115773e', 'Makati Heroes Speedcubing 2026', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14145', 'https://reco.nz/solve/14145', (SELECT id FROM scrambles WHERE event = 'oh' AND canonical_hash = 'e98c66622115773e'), 'oh', 'Crimson Arradaza', 714, '7.14', 0, 0, 'Roux', '2026-08-24', 'Makati Heroes Speedcubing 2026', 'kyh', '["NR"]', 'x2 // inspection
F D U'' R u'' // FB
R'' U'' U U r U'' M U R'' // SS
U'' U'' R'' U R U'' R'' U'' R // SP
U'' U'' U'' R'' U'' R U'' R'' U F'' U F R // CMLL
U M U'' U'' M'' U'' U'' M'' // EOLRb
U M M U2'' M'' U2'' M'' M'' // EP', 52, 52, 7.28);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'CMLL', 'CMLL', 'U'' U'' U'' R'' U'' R U'' R'' U F'' U F R', 'R'' U'' R U'' R'' U F'' U F R', 'U'' U'' U''', NULL, 10, 'Crimson Arradaza', 'oh' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14145' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'CMLL' AND a.raw_alg = 'U'' U'' U'' R'' U'' R U'' R'' U F'' U F R');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('oh', 'D'' R2 D L2 D'' B2 R2 U'' L2 U R2 B2 F'' U B2 L'' U'' B L2 B L'' U''', 'e8db188d480e8da1', 'Makati Heroes Speedcubing 2026', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14144', 'https://reco.nz/solve/14144', (SELECT id FROM scrambles WHERE event = 'oh' AND canonical_hash = 'e8db188d480e8da1'), 'oh', 'Crimson Arradaza', 781, '7.81', 0, 0, 'Roux', '2026-08-24', 'Makati Heroes Speedcubing 2026', 'kyh', '["NR"]', 'x'' y // inspection
U r u'' U'' R'' U'' U'' F'' R F'' // FB
U'' r2 M U2'' r U r'' // SS
U R'' U M U'' r // SP
r'' F R F'' r U'' R'' U'' R U'' r'' // CMLL
U U'' M'' M U M'' U M U M U M'' M'' // EOLR
U M U2'' M'' U2'' M'' M'' // EP', 54, 54, 6.91);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'CMLL', 'CMLL', 'r'' F R F'' r U'' R'' U'' R U'' r''', 'r'' F R F'' r U'' R'' U'' R U'' r''', NULL, NULL, 11, 'Crimson Arradaza', 'oh' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14144' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'CMLL' AND a.raw_alg = 'r'' F R F'' r U'' R'' U'' R U'' r''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('oh', 'D F2 R2 U R2 F2 L2 D'' B2 D2 U'' R2 U'' F'' D L'' D R'' D'' B'' R'' U', '4f65ef59dfce3a95', 'Makati Heroes Speedcubing 2026', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14143', 'https://reco.nz/solve/14143', (SELECT id FROM scrambles WHERE event = 'oh' AND canonical_hash = '4f65ef59dfce3a95'), 'oh', 'Crimson Arradaza', 596, '5.96', 0, 0, 'Roux', '2026-08-24', 'Makati Heroes Speedcubing 2026', 'kyh', '["NR"]', 'x2 y'' // inspection
U'' M'' R'' D F'' D // FB
U'' R'' U'' U'' R U'' R'' U R // SS
U'' M R U'' R'' // SP
U U'' R U'' U'' R'' U'' R U R'' U'' R U'' R'' // CMLL
U M'' U'' M'' U'' M U M'' U'' M'' M'' // EOLR
U'' M U2'' M'' U2'' // EP', 50, 50, 8.39);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'CMLL', 'CMLL', 'U U'' R U'' U'' R'' U'' R U R'' U'' R U'' R''', 'R U'' U'' R'' U'' R U R'' U'' R U'' R''', 'U U''', NULL, 12, 'Crimson Arradaza', 'oh' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14143' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'CMLL' AND a.raw_alg = 'U U'' R U'' U'' R'' U'' R U R'' U'' R U'' R''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'U R L'' F'' R2 B U2 R F L2 D'' B2 R2 F2 R2 U F2 R2 L2 F2 U', '1a1e5b609ac4078c', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14134', 'https://reco.nz/solve/14134', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '1a1e5b609ac4078c'), '3x3', 'Yiheng Wang', 384, '3.84', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x2 y // inspection
R U'' F D U D R D'' // xcross
y'' U L'' U'' L U R U'' R'' // 2nd pair
U R'' U'' R U L'' U L // 3rd pair
R'' U'' R // 4th pair
U'' R U R'' U R U2'' R'' F R U R'' U'' F'' // OLL
L'' U'' L F L'' U'' L U L F'' L2'' U L U2'' // PLL', 55, 56, 14.32);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 41', 'U'' R U R'' U R U2'' R'' F R U R'' U'' F''', 'R U R'' U R U2'' R'' F R U R'' U'' F''', 'U''', NULL, 13, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14134' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U'' R U R'' U R U2'' R'' F R U R'' U'' F''');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'Ja Perm', 'L'' U'' L F L'' U'' L U L F'' L2'' U L U2''', 'L'' U'' L F L'' U'' L U L F'' L2'' U L', NULL, 'U2''', 13, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14134' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'L'' U'' L F L'' U'' L U L F'' L2'' U L U2''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'B'' D F2 R2 U L D'' B'' U'' F2 B2 U2 L D2 R F2 L F2 R'' B2', '3164df1914e83b05', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14133', 'https://reco.nz/solve/14133', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '3164df1914e83b05'), '3x3', 'Yiheng Wang', 469, '4.69', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x2 // inspection
R'' U'' F U'' R'' U D'' R'' U'' R'' // xcross
y'' U'' R U R'' // 2nd pair
U'' D L'' U L D'' U L'' U'' U L D L'' U'' L D'' // 3rd pair
U2'' L'' U L U2'' L'' U L // 4th pair
U R U R'' U R U2'' R'' F R U R'' U'' F'' // OLL(CP)
U'' R2'' U R U R'' U'' R3 U'' R'' U R'' U // EPLL', 65, 65, 13.86);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 41', 'U R U R'' U R U2'' R'' F R U R'' U'' F''', 'R U R'' U R U2'' R'' F R U R'' U'' F''', 'U', NULL, 13, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14133' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U R U R'' U R U2'' R'' F R U R'' U'' F''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'R2 D B2 D2 R2 F2 D F2 L2 U'' R2 U L B'' R'' F2 U'' R'' D2 B2 R', 'a76905cd91f83749', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14132', 'https://reco.nz/solve/14132', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = 'a76905cd91f83749'), '3x3', 'Yiheng Wang', 543, '5.43', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'y2 // inspection
L'' F'' L2 R D'' R'' // cross
F'' L F L'' // 1st pair
R'' F R F'' U'' L U'' L'' // 2nd pair
U2 R'' U2'' R U R'' U'' R // 3rd pair
U R U2'' R'' y'' U R'' U'' R // 4th pair
U'' r U R'' U R U2'' r'' // OLL
U U2 L'' U'' L F L'' U'' L U L F'' L2'' U L // PLL', 57, 58, 10.5);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 7', 'U'' r U R'' U R U2'' r''', 'r U R'' U R U2'' r''', 'U''', NULL, 7, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14132' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U'' r U R'' U R U2'' r''');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'Ja Perm', 'U U2 L'' U'' L F L'' U'' L U L F'' L2'' U L', 'L'' U'' L F L'' U'' L U L F'' L2'' U L', 'U U2', NULL, 13, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14132' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'U U2 L'' U'' L F L'' U'' L U L F'' L2'' U L');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'L2 D'' R F R B2 D L R2 F L2 F R2 L2 B L2 U2 R2 B L2 R', '27bea8dd5aac7f69', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14131', 'https://reco.nz/solve/14131', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '27bea8dd5aac7f69'), '3x3', 'Yiheng Wang', 433, '4.33', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'z2 y // inspection
F'' R2'' B R U D L R'' F'' R2 // xcross
U R'' // 2nd pair
U'' L'' U2 L U2'' U U'' L'' U2 L2 // 3rd pair
U'' L'' // 4th pair
L'' L L'' U'' L U'' L'' U L U L F'' L'' F // OLL
D'' U'' R U R'' U'' D R2 U'' R U'' R'' U R'' U R2 U // PLL', 55, 55, 12.7);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 36', 'L'' L L'' U'' L U'' L'' U L U L F'' L'' F', 'L'' L L'' U'' L U'' L'' U L U L F'' L'' F', NULL, NULL, 14, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14131' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'L'' L L'' U'' L U'' L'' U L U L F'' L'' F');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'Gd Perm', 'D'' U'' R U R'' U'' D R2 U'' R U'' R'' U R'' U R2 U', 'D'' U'' R U R'' U'' D R2 U'' R U'' R'' U R'' U R2', NULL, 'U', 16, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14131' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'D'' U'' R U R'' U'' D R2 U'' R U'' R'' U R'' U R2 U');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'B'' D B'' R U L D2 B2 U'' B U R2 U'' F2 R2 F2 R2 U F2 L2 D', '744892886537274c', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14130', 'https://reco.nz/solve/14130', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '744892886537274c'), '3x3', 'Yiheng Wang', 448, '4.48', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x // inspection
r'' U'' F r2 F U'' R'' U R U'' D'' // xcross
R'' F R F'' R U'' R'' // 2nd pair
U2'' L'' U L x'' U L'' U'' r // 3rd pair
U L'' U'' L // 4th pair
U r U r'' U R U'' R'' U R U'' R'' r U'' r'' // OLL(CP)
U'' M2'' U2 M2'' U M2'' U2 M2'' U // EPLL', 54, 55, 12.05);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 56', 'U r U r'' U R U'' R'' U R U'' R'' r U'' r''', 'r U r'' U R U'' R'' U R U'' R'' r U'' r''', 'U', NULL, 14, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14130' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U r U r'' U R U'' R'' U R U'' R'' r U'' r''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'F2 D'' R'' D2 R2 L2 D R U L2 F U2 B L2 B2 L2 D2 F'' B2 U2 R2', 'd8b8e86f83d2e893', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14129', 'https://reco.nz/solve/14129', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = 'd8b8e86f83d2e893'), '3x3', 'Yiheng Wang', 391, '3.91', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x'' z2 // inspection
D'' r'' U'' L'' D'' U'' L2 F'' // xcross
U L'' U L2 U L'' // 2nd pair
U'' R U'' R'' // 3rd pair
y'' R U'' R'' U R'' F R F'' // 4th pair
U2'' F R'' F'' R U R U'' R'' // OLL
U x'' R U'' R'' D R U R'' D'' R U R'' D R U'' R'' D'' F'' // PLL', 53, 55, 13.55);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 37', 'U2'' F R'' F'' R U R U'' R''', 'F R'' F'' R U R U'' R''', 'U2''', NULL, 8, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14129' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U2'' F R'' F'' R U R U'' R''');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'E Perm', 'U x'' R U'' R'' D R U R'' D'' R U R'' D R U'' R'' D'' F''', 'x'' R U'' R'' D R U R'' D'' R U R'' D R U'' R'' D'' F''', 'U', NULL, 17, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14129' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'U x'' R U'' R'' D R U R'' D'' R U R'' D R U'' R'' D'' F''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'D L'' U'' F2 L'' B'' R'' U'' L'' R2 U2 F2 B R2 F'' R2 U2 B R2 D2', '502e0a7f5c953e03', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14128', 'https://reco.nz/solve/14128', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '502e0a7f5c953e03'), '3x3', 'Yiheng Wang', 634, '6.34', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x2 y // inspection
D R r'' D'' r'' D'' R U'' F R'' // xcross
U R U R'' y R U'' R'' // 2nd pair
y'' U2'' R U R'' L'' U L // 3rd pair
U R'' F F'' F R F'' U'' R'' F R F'' // 4th pair
U'' U'' R2 D r'' U2 r D'' R2'' R U'' E'' u'' R2'' // COLL
U R'' U'' R3 U'' R'' U R U R2'' // EPLL', 60, 61, 9.46);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'COLL', 'COLL', 'U'' U'' R2 D r'' U2 r D'' R2'' R U'' E'' u'' R2''', 'R2 D r'' U2 r D'' R2'' R U'' E'' u'' R2''', 'U'' U''', NULL, 12, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14128' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'COLL' AND a.raw_alg = 'U'' U'' R2 D r'' U2 r D'' R2'' R U'' E'' u'' R2''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'B U2 F'' U'' L U'' D B R'' F2 R U2 R2 D2 B2 D2 R2 D2 L'' B2 F', '25211810f9b06bec', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14127', 'https://reco.nz/solve/14127', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '25211810f9b06bec'), '3x3', 'Yiheng Wang', 396, '3.96', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'z2 y // inspection
U'' D B'' L U L'' U'' D R // xcross
U2'' R U R'' // 2nd pair
L'' U'' L R'' U R // 3rd pair
y'' U R U'' R2'' F R F'' // 4th pair
U2'' r U R'' U'' r'' R U R U'' R'' // OLL
U D'' R U R'' U'' D R2 U'' R U'' R'' U R'' U R2 U'' // PLL', 54, 55, 13.64);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 28', 'U2'' r U R'' U'' r'' R U R U'' R''', 'r U R'' U'' r'' R U R U'' R''', 'U2''', NULL, 10, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14127' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U2'' r U R'' U'' r'' R U R U'' R''');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'Gd Perm', 'U D'' R U R'' U'' D R2 U'' R U'' R'' U R'' U R2 U''', 'D'' R U R'' U'' D R2 U'' R U'' R'' U R'' U R2', 'U', 'U''', 15, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14127' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'U D'' R U R'' U'' D R2 U'' R U'' R'' U R'' U R2 U''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'R F U L'' B L'' F2 R2 F'' D2 F2 L2 B'' L2 U2 B'' D2 L'' F''', '4c28d9847014a1e0', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14126', 'https://reco.nz/solve/14126', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '4c28d9847014a1e0'), '3x3', 'Yiheng Wang', 408, '4.08', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'D'' U'' B2 F L2 R'' F R L'' U L U'' D // xxcross
U'' U U'' U2 U2'' L U2 L'' U'' L U L'' // 3rd pair
U R U'' R'' y U'' L'' U L // 4th pair
U R'' U2'' R U R'' U R // OLL(CP)
U2'' // AUF', 42, 43, 10.29);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 27 (Sune)', 'U R'' U2'' R U R'' U R', 'R'' U2'' R U R'' U R', 'U', NULL, 7, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14126' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U R'' U2'' R U R'' U R');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'B'' L'' U'' D2 L'' D R U'' F L2 B2 D B2 U D B2 R2 B2 U L2 D2', 'e6cf0428faca4324', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14125', 'https://reco.nz/solve/14125', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = 'e6cf0428faca4324'), '3x3', 'Yiheng Wang', 397, '3.97', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x'' z2 // inspection
U'' r'' U'' B'' R2 B'' R'' D // cross
R'' F R F'' // 1st pair
U L U L'' // 2nd pair
U'' L'' U L U'' L'' U'' L // 3rd pair
y U'' R U2'' R'' U R U'' R'' // 4th pair
U r'' U2'' R U R'' U r // OLL
R U'' R U R'' D R D'' R U'' D R2'' U R2 D'' R2'' // PLL', 56, 57, 14.11);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 5', 'U r'' U2'' R U R'' U r', 'r'' U2'' R U R'' U r', 'U', NULL, 7, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14125' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U r'' U2'' R U R'' U r');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'V Perm', 'R U'' R U R'' D R D'' R U'' D R2'' U R2 D'' R2''', 'R U'' R U R'' D R D'' R U'' D R2'' U R2 D'' R2''', NULL, NULL, 16, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14125' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'R U'' R U R'' D R D'' R U'' D R2'' U R2 D'' R2''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'R F2 B R'' F D2 L'' R2 U'' L2 U'' F2 B2 D B2 U2 F2 U2 L2 B'' D''', 'fb7b93ed8598a739', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14124', 'https://reco.nz/solve/14124', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = 'fb7b93ed8598a739'), '3x3', 'Yiheng Wang', 383, '3.83', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x2 // inspection
U'' R'' r'' U'' D r U D R2'' D'' // xcross
L'' U L R'' U'' R U R'' U R // 2nd pair
U'' L'' U L // 3rd pair
U R U2'' R'' U R U'' R'' // 4th pair
r'' R2 U R'' U R U2'' R'' U M'' // OLL
R U R'' F'' R U R'' U'' R'' F R2 U'' R'' U'' // PLL', 56, 56, 14.62);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 11', 'r'' R2 U R'' U R U2'' R'' U M''', 'r'' R2 U R'' U R U2'' R'' U M''', NULL, NULL, 10, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14124' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'r'' R2 U R'' U R U2'' R'' U M''');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'Jb Perm', 'R U R'' F'' R U R'' U'' R'' F R2 U'' R'' U''', 'R U R'' F'' R U R'' U'' R'' F R2 U'' R''', NULL, 'U''', 13, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14124' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'R U R'' F'' R U R'' U'' R'' F R2 U'' R'' U''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'U'' R'' D F L2 F L B U F2 L2 B2 D'' B2 D B2 R2 D'' B2 D', '67c23f79d951fc05', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14123', 'https://reco.nz/solve/14123', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '67c23f79d951fc05'), '3x3', 'Yiheng Wang', 436, '4.36', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x2 // inspection
F'' B R2'' U'' F R U'' L U L'' U'' D'' // xcross
L U L'' y'' U L'' U'' L // 2nd pair
R U R'' U'' R U R'' // 3rd pair
U R'' U'' R U'' R'' U R // 4th pair
U'' U2'' r'' U r2 U'' r2'' U'' r2 U r'' // OLL
F R U'' R'' U'' R U R'' F'' R U R'' U'' R'' F R F'' U'' // PLL', 63, 64, 14.45);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 50', 'U'' U2'' r'' U r2 U'' r2'' U'' r2 U r''', 'r'' U r2 U'' r2'' U'' r2 U r''', 'U'' U2''', NULL, 9, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14123' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U'' U2'' r'' U r2 U'' r2'' U'' r2 U r''');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'Y Perm', 'F R U'' R'' U'' R U R'' F'' R U R'' U'' R'' F R F'' U''', 'F R U'' R'' U'' R U R'' F'' R U R'' U'' R'' F R F''', NULL, 'U''', 17, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14123' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'F R U'' R'' U'' R U R'' F'' R U R'' U'' R'' F R F'' U''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'U D'' R F D'' L U'' D R'' L2 D2 R2 U2 B D2 B R2 D2 R2 D2 B2', '00fa83d630288a22', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14122', 'https://reco.nz/solve/14122', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '00fa83d630288a22'), '3x3', 'Yiheng Wang', 542, '5.42', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'z2 // inspection
F R'' U'' F D'' L'' U L F R F'' // xcross
L U2 L'' // 2nd pair
y U'' L'' U l U'' U M'' U'' R U R'' // 3rd pair
L'' U'' L U2'' L'' U L // 4th pair
U'' l U'' l2'' U l2 U l2'' U'' l2 // OLL
x U R'' U'' R'' F R2 U'' R'' U'' R U R'' F'' U2 // PLL', 56, 58, 10.33);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL', 'U'' l U'' l2'' U l2 U l2'' U'' l2', 'l U'' l2'' U l2 U l2'' U'' l2', 'U''', NULL, 9, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14122' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U'' l U'' l2'' U l2 U l2'' U'' l2');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'PLL', 'x U R'' U'' R'' F R2 U'' R'' U'' R U R'' F'' U2', 'x U R'' U'' R'' F R2 U'' R'' U'' R U R'' F''', NULL, 'U2', 13, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14122' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'x U R'' U'' R'' F R2 U'' R'' U'' R U R'' F'' U2');
