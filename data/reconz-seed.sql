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
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3oh', 'L2 F2 L D2 B2 D2 B2 R2 D2 L'' F2 L D B L'' F D2 R'' U'' R2 B2 U2', 'cf41aaf6c7129b9a', 'Makati Heroes Speedcubing 2026', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14147', 'https://reco.nz/solve/14147', (SELECT id FROM scrambles WHERE event = '3x3oh' AND canonical_hash = 'cf41aaf6c7129b9a'), '3x3oh', 'Crimson Arradaza', 798, '7.98', 0, 0, 'Roux', '2026-08-24', 'Makati Heroes Speedcubing 2026', 'kyh', '["NR"]', 'x'' y2 // inspection
D R U'' f'' z U'' r'' F'' // FB
U R'' U'' R U'' R'' U'' R // SS
U M'' U R U2'' R'' U R U'' r'' // SP
U'' U R'' U'' R U'' R'' U2'' F R F'' r U r'' // CMLL
M U'' M'' U'' U'' M U M // EOLRb
U'' M'' U2'' M'' U2 M'' M'' U2'' // EP', 55, 56, 6.89);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'CMLL', 'CMLL', 'U'' U R'' U'' R U'' R'' U2'' F R F'' r U r''', 'R'' U'' R U'' R'' U2'' F R F'' r U r''', 'U'' U', NULL, 12, 'Crimson Arradaza', '3x3oh' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14147' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'CMLL' AND a.raw_alg = 'U'' U R'' U'' R U'' R'' U2'' F R F'' r U r''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3oh', 'R2 B2 F2 U'' R2 D'' L2 D'' L2 U B2 D2 F R2 D L F L'' F'' U'' R'' U', 'b26bfac30120eee7', 'Makati Heroes Speedcubing 2026', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14146', 'https://reco.nz/solve/14146', (SELECT id FROM scrambles WHERE event = '3x3oh' AND canonical_hash = 'b26bfac30120eee7'), '3x3oh', 'Crimson Arradaza', 815, '8.15', 0, 0, 'Roux', '2026-08-24', 'Makati Heroes Speedcubing 2026', 'kyh', '["NR"]', 'z'' // inspection
r'' B D'' R U'' R // FB
y'' r'' U r2 M'' U'' R U2'' R'' U R U'' r'' // SS
U'' R'' U'' U'' R U'' R'' U R // SP
F R'' F'' R U R U'' R'' // CMLL
U'' R U R'' U'' M'' U R U'' U'' U r'' U'' M'' M'' // EOLR
U'' M'' M'' U2'' // EP', 54, 55, 6.63);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'CMLL', 'CMLL', 'F R'' F'' R U R U'' R''', 'F R'' F'' R U R U'' R''', NULL, NULL, 8, 'Crimson Arradaza', '3x3oh' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14146' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'CMLL' AND a.raw_alg = 'F R'' F'' R U R U'' R''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3oh', 'F'' L2 D2 L2 D2 B2 L2 B L2 F'' D2 F L'' D'' B L D'' F2 U2 F R', '36366e58cb826894', 'Makati Heroes Speedcubing 2026', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14145', 'https://reco.nz/solve/14145', (SELECT id FROM scrambles WHERE event = '3x3oh' AND canonical_hash = '36366e58cb826894'), '3x3oh', 'Crimson Arradaza', 714, '7.14', 0, 0, 'Roux', '2026-08-24', 'Makati Heroes Speedcubing 2026', 'kyh', '["NR"]', 'x2 // inspection
F D U'' R u'' // FB
R'' U'' U U r U'' M U R'' // SS
U'' U'' R'' U R U'' R'' U'' R // SP
U'' U'' U'' R'' U'' R U'' R'' U F'' U F R // CMLL
U M U'' U'' M'' U'' U'' M'' // EOLRb
U M M U2'' M'' U2'' M'' M'' // EP', 52, 52, 7.28);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'CMLL', 'CMLL', 'U'' U'' U'' R'' U'' R U'' R'' U F'' U F R', 'R'' U'' R U'' R'' U F'' U F R', 'U'' U'' U''', NULL, 10, 'Crimson Arradaza', '3x3oh' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14145' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'CMLL' AND a.raw_alg = 'U'' U'' U'' R'' U'' R U'' R'' U F'' U F R');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3oh', 'D'' R2 D L2 D'' B2 R2 U'' L2 U R2 B2 F'' U B2 L'' U'' B L2 B L'' U''', '85dd4cfbdbfb974f', 'Makati Heroes Speedcubing 2026', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14144', 'https://reco.nz/solve/14144', (SELECT id FROM scrambles WHERE event = '3x3oh' AND canonical_hash = '85dd4cfbdbfb974f'), '3x3oh', 'Crimson Arradaza', 781, '7.81', 0, 0, 'Roux', '2026-08-24', 'Makati Heroes Speedcubing 2026', 'kyh', '["NR"]', 'x'' y // inspection
U r u'' U'' R'' U'' U'' F'' R F'' // FB
U'' r2 M U2'' r U r'' // SS
U R'' U M U'' r // SP
r'' F R F'' r U'' R'' U'' R U'' r'' // CMLL
U U'' M'' M U M'' U M U M U M'' M'' // EOLR
U M U2'' M'' U2'' M'' M'' // EP', 54, 54, 6.91);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'CMLL', 'CMLL', 'r'' F R F'' r U'' R'' U'' R U'' r''', 'r'' F R F'' r U'' R'' U'' R U'' r''', NULL, NULL, 11, 'Crimson Arradaza', '3x3oh' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14144' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'CMLL' AND a.raw_alg = 'r'' F R F'' r U'' R'' U'' R U'' r''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3oh', 'D F2 R2 U R2 F2 L2 D'' B2 D2 U'' R2 U'' F'' D L'' D R'' D'' B'' R'' U', '2bcd2e23dcf014df', 'Makati Heroes Speedcubing 2026', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14143', 'https://reco.nz/solve/14143', (SELECT id FROM scrambles WHERE event = '3x3oh' AND canonical_hash = '2bcd2e23dcf014df'), '3x3oh', 'Crimson Arradaza', 596, '5.96', 0, 0, 'Roux', '2026-08-24', 'Makati Heroes Speedcubing 2026', 'kyh', '["NR"]', 'x2 y'' // inspection
U'' M'' R'' D F'' D // FB
U'' R'' U'' U'' R U'' R'' U R // SS
U'' M R U'' R'' // SP
U U'' R U'' U'' R'' U'' R U R'' U'' R U'' R'' // CMLL
U M'' U'' M'' U'' M U M'' U'' M'' M'' // EOLR
U'' M U2'' M'' U2'' // EP', 50, 50, 8.39);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'CMLL', 'CMLL', 'U U'' R U'' U'' R'' U'' R U R'' U'' R U'' R''', 'R U'' U'' R'' U'' R U R'' U'' R U'' R''', 'U U''', NULL, 12, 'Crimson Arradaza', '3x3oh' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14143' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'CMLL' AND a.raw_alg = 'U U'' R U'' U'' R'' U'' R U R'' U'' R U'' R''');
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
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'D2 F2 B L F D F U'' D'' L D'' B2 U2 R2 L2 U'' R2 U'' R2 B2 U', '06d928d30e0fee87', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14121', 'https://reco.nz/solve/14121', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '06d928d30e0fee87'), '3x3', 'Yiheng Wang', 359, '3.59', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'y'' // inspection
U'' D'' R'' U L F'' L F // xcross
U L U L'' U'' L U L'' // 2nd pair
U2'' R U R2'' U2'' R // 3rd pair
U2 R U2'' R'' U R U'' R'' // 4th pair
U r U2'' R'' U'' R U R'' U'' R U'' r'' // OLL
U x R2'' D2 R U R'' D2 R U'' R x'' U'' // PLL', 53, 55, 14.76);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 54', 'U r U2'' R'' U'' R U R'' U'' R U'' r''', 'r U2'' R'' U'' R U R'' U'' R U'' r''', 'U', NULL, 11, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14121' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U r U2'' R'' U'' R U R'' U'' R U'' r''');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'Ab Perm', 'U x R2'' D2 R U R'' D2 R U'' R x'' U''', 'x R2'' D2 R U R'' D2 R U'' R x''', 'U', 'U''', 9, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14121' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'U x R2'' D2 R U R'' D2 R U'' R x'' U''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'F'' U'' B2 D R F'' R U2 R D'' R2 U'' L2 B2 D2 B2 D F2 B2 R2 D''', '2409a9a0c8671194', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14120', 'https://reco.nz/solve/14120', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '2409a9a0c8671194'), '3x3', 'Yiheng Wang', 517, '5.17', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'z y'' // inspection
U'' l'' L2 F'' R U R'' U'' D // xcross
L U L2'' U'' L y D'' U'' R'' U R D // 2nd pair
U2 R U'' R'' y D U2 R R'' U'' R U R'' U'' D'' // 3rd pair
R U'' R'' // 4th pair
U R U R'' U'' R'' F R F'' R U R'' U'' M'' U R U'' r'' // OLL
U R'' U'' F'' R U R'' U'' R'' F R2 U'' R'' U'' R U R'' U R U // PLL', 75, 77, 14.51);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 29', 'U R U R'' U'' R'' F R F'' R U R'' U'' M'' U R U'' r''', 'R U R'' U'' R'' F R F'' R U R'' U'' M'' U R U'' r''', 'U', NULL, 17, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14120' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U R U R'' U'' R'' F R F'' R U R'' U'' M'' U R U'' r''');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'F Perm', 'U R'' U'' F'' R U R'' U'' R'' F R2 U'' R'' U'' R U R'' U R U', 'R'' U'' F'' R U R'' U'' R'' F R2 U'' R'' U'' R U R'' U R', 'U', 'U', 18, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14120' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'U R'' U'' F'' R U R'' U'' R'' F R2 U'' R'' U'' R U R'' U R U');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'L'' F2 L2 B2 F2 U'' R2 D F2 U R2 U2 F2 R'' D B U R2 F'' U'' R''', '1a5345f6a054e4d2', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14119', 'https://reco.nz/solve/14119', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '1a5345f6a054e4d2'), '3x3', 'Yiheng Wang', 399, '3.99', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x z'' // inspection
D2 r'' R D R // cross
U'' R U R'' // 1st pair
L F'' L'' F // 2nd pair
y R'' U'' R // 3rd pair
U y'' U R'' U'' R U'' R'' U R // 4th pair
U2 F'' r U R'' U'' r'' F R // OLL
U'' D'' U'' R U R'' U'' D R2 U'' R U'' R'' U R'' U R2 // PLL', 51, 53, 12.78);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 25 (Bowtie)', 'U2 F'' r U R'' U'' r'' F R', 'F'' r U R'' U'' r'' F R', 'U2', NULL, 8, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14119' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U2 F'' r U R'' U'' r'' F R');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'Gd Perm', 'U'' D'' U'' R U R'' U'' D R2 U'' R U'' R'' U R'' U R2', 'D'' U'' R U R'' U'' D R2 U'' R U'' R'' U R'' U R2', 'U''', NULL, 16, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14119' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'U'' D'' U'' R U R'' U'' D R2 U'' R U'' R'' U R'' U R2');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'L D2 F2 L F D L F'' L D2 B2 D'' L2 D B2 U R2 U2 B2 U F2', '35068360b475b44c', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14118', 'https://reco.nz/solve/14118', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '35068360b475b44c'), '3x3', 'Yiheng Wang', 555, '5.55', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'y2 // inspection
U R R U R'' D F R D // cross
R U'' R2'' U'' R // 1st pair
U'' R U R'' R R'' U R U'' R'' // 2nd pair
y'' L'' U'' L // 3rd pair
R U R'' U R U R'' // 4th pair
R U R'' U R U2'' R'' // OLL
U2'' U'' R'' U'' R U D'' R2 U U'' R U R'' U U'' R U'' R'' U R'' U R U'' R U'' R2'' D U2 // PLL', 69, 70, 12.43);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 27 (Sune)', 'R U R'' U R U2'' R''', 'R U R'' U R U2'' R''', NULL, NULL, 7, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14118' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'R U R'' U R U2'' R''');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'Gb Perm', 'U2'' U'' R'' U'' R U D'' R2 U U'' R U R'' U U'' R U'' R'' U R'' U R U'' R U'' R2'' D U2', 'R'' U'' R U D'' R2 U U'' R U R'' U U'' R U'' R'' U R'' U R U'' R U'' R2'' D', 'U2'' U''', 'U2', 25, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14118' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'U2'' U'' R'' U'' R U D'' R2 U U'' R U R'' U U'' R U'' R'' U R'' U R U'' R U'' R2'' D U2');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'U B'' D R'' B U2 B'' R'' U'' B2 U2 B'' R2 B'' U2 F D2 F'' U2 F U2', '546ba76e40ef388a', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14117', 'https://reco.nz/solve/14117', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '546ba76e40ef388a'), '3x3', 'Yiheng Wang', 497, '4.97', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'y // inspection
L U R U'' R'' D R y'' R'' F R y'' U R'' F R // xcross
U'' R U'' R'' U'' R U'' R2'' F R F'' // 2nd pair
R'' U2'' R U R'' U2'' R // 3rd pair
y'' U R U'' R'' U R'' D'' r U r'' D R2 U R'' // 4th pair
U'' r U R'' U'' r'' F R F'' // OLL
U'' x'' R U'' R D2 R'' U R D2 R2'' x U // PLL', 66, 71, 13.28);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 24 (Chameleon)', 'U'' r U R'' U'' r'' F R F''', 'r U R'' U'' r'' F R F''', 'U''', NULL, 8, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14117' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U'' r U R'' U'' r'' F R F''');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'Ab Perm', 'U'' x'' R U'' R D2 R'' U R D2 R2'' x U', 'x'' R U'' R D2 R'' U R D2 R2'' x', 'U''', 'U', 9, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14117' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'U'' x'' R U'' R D2 R'' U R D2 R2'' x U');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'L2 U'' F U2 F'' R'' D2 F'' D B2 L D2 B2 R D2 B2 U2 R2 D2 R', 'f433809edc709ed2', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14116', 'https://reco.nz/solve/14116', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = 'f433809edc709ed2'), '3x3', 'Yiheng Wang', 405, '4.05', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x2 // inspection
U L'' D'' U'' L'' R2'' U R U2 R U2'' R'' F'' // xxcross
U'' R U'' R'' U R U R'' // 3rd pair
y'' U'' L F'' L'' F // 4th pair
U2 L'' U'' L U'' L'' U L U L F'' L'' F // OLL(CP)
M'' U M2'' U M2'' U M'' U2 M2'' U'' // EPLL', 49, 50, 12.1);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 36', 'U2 L'' U'' L U'' L'' U L U L F'' L'' F', 'L'' U'' L U'' L'' U L U L F'' L'' F', 'U2', NULL, 12, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14116' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U2 L'' U'' L U'' L'' U L U L F'' L'' F');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'B2 R'' F2 D2 R'' F2 R'' B2 L'' F2 D2 L'' U L'' F R U2 L'' U R2', '5f0eadd13b27538d', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14115', 'https://reco.nz/solve/14115', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '5f0eadd13b27538d'), '3x3', 'Yiheng Wang', 442, '4.42', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'z2 // inspection
U D2 R'' U R'' L F D // xcross
R U R'' U'' L U L'' U'' L U'' L'' // 2nd pair
U R U'' R'' // 3rd pair
U y'' U R U'' R2'' F R F'' // 4th pair
U'' R'' U'' R'' F R F'' R U'' R'' U2 R // OLL
U'' R U'' R'' U'' R U R D R'' U'' R D'' R'' U2 R'' // PLL', 59, 60, 13.35);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 51', 'U'' R'' U'' R'' F R F'' R U'' R'' U2 R', 'R'' U'' R'' F R F'' R U'' R'' U2 R', 'U''', NULL, 11, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14115' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U'' R'' U'' R'' F R F'' R U'' R'' U2 R');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'Ra Perm', 'U'' R U'' R'' U'' R U R D R'' U'' R D'' R'' U2 R''', 'R U'' R'' U'' R U R D R'' U'' R D'' R'' U2 R''', 'U''', NULL, 15, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14115' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'U'' R U'' R'' U'' R U R D R'' U'' R D'' R'' U2 R''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'L'' F R F'' B U L2 D'' R U2 R'' B2 L2 F2 R'' B2 L D2 F2 L2 F''', '1a9c7e191d45f19d', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14114', 'https://reco.nz/solve/14114', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '1a9c7e191d45f19d'), '3x3', 'Yiheng Wang', 470, '4.70', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'z2 // inspection
R F'' r2'' D R U'' D // cross
R U'' R'' // 1st pair
L'' U'' L2 U L'' // 2nd pair
U L'' U'' L R'' U'' R // 3rd pair
U U'' L'' U2 L U'' L F'' L'' F // 4th pair
U F U R U2 R'' U'' R U2 R'' U'' F'' // OLL
U D'' R2 U R'' U R'' U'' R U'' R2 D U'' R'' U R U // PLL', 61, 61, 12.98);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 30', 'U F U R U2 R'' U'' R U2 R'' U'' F''', 'F U R U2 R'' U'' R U2 R'' U'' F''', 'U', NULL, 11, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14114' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U F U R U2 R'' U'' R U2 R'' U'' F''');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'Ga Perm', 'U D'' R2 U R'' U R'' U'' R U'' R2 D U'' R'' U R U', 'D'' R2 U R'' U R'' U'' R U'' R2 D U'' R'' U R', 'U', 'U', 15, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14114' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'U D'' R2 U R'' U R'' U'' R U'' R2 D U'' R'' U R U');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'D L'' D R L F'' U'' F L R2 F L2 B R2 F2 D2 F'' D2 L2 F'' U2', '97f35f3e47d8efaa', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14113', 'https://reco.nz/solve/14113', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '97f35f3e47d8efaa'), '3x3', 'Yiheng Wang', 410, '4.10', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x2 // inspection
D'' L F U L'' U'' L D'' U R u'' // xcross
R'' U'' R L'' U L // 2nd pair
U2 R'' U2'' R2 U R'' // 3rd pair
y U2 U'' R'' F R F'' // 4th pair
U2'' r U R'' U R U2'' r'' // OLL
D'' R U R'' U'' D R2 U'' R U'' R'' U R'' U R2 U // PLL', 53, 54, 12.93);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 7', 'U2'' r U R'' U R U2'' r''', 'r U R'' U R U2'' r''', 'U2''', NULL, 7, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14113' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U2'' r U R'' U R U2'' r''');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'Gd Perm', 'D'' R U R'' U'' D R2 U'' R U'' R'' U R'' U R2 U', 'D'' R U R'' U'' D R2 U'' R U'' R'' U R'' U R2', NULL, 'U', 15, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14113' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'D'' R U R'' U'' D R2 U'' R U'' R'' U R'' U R2 U');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'F'' U2 R U F'' D L B U2 L'' B2 L F2 R'' F2 R'' U2 R'' B2 D2 B', '642d18477d6ab6cb', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14112', 'https://reco.nz/solve/14112', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '642d18477d6ab6cb'), '3x3', 'Yiheng Wang', 658, '6.58', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '["DNF"]', 'y2 // inspection
D U R B'' R2'' U'' D F'' U R'' U'' R U D // xcross
R U'' R'' // 2nd pair
y R U2'' R'' U2 R U'' R'' // 3rd pair
y'' U L'' U L U L'' U'' L // 4th pair
U2'' R'' F R F'' R'' F R F'' R U R'' U'' R U R'' // OLL
U'' R2'' F2 R U2 R U2'' R'' F R U R'' U'' R'' F R2 U u // PLL', 66, 68, 10.03);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 42', 'U2'' R'' F R F'' R'' F R F'' R U R'' U'' R U R''', 'R'' F R F'' R'' F R F'' R U R'' U'' R U R''', 'U2''', NULL, 15, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14112' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U2'' R'' F R F'' R'' F R F'' R U R'' U'' R U R''');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'PLL', 'U'' R2'' F2 R U2 R U2'' R'' F R U R'' U'' R'' F R2 U u', 'R2'' F2 R U2 R U2'' R'' F R U R'' U'' R'' F R2 U u', 'U''', NULL, 17, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14112' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'U'' R2'' F2 R U2 R U2'' R'' F R U R'' U'' R'' F R2 U u');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'D'' B2 U'' B2 D2 F2 U L2 U'' L2 U2 L2 R'' B'' F R2 U B2 R F2', 'acc80fe3303c9bdf', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14111', 'https://reco.nz/solve/14111', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = 'acc80fe3303c9bdf'), '3x3', 'Yiheng Wang', 623, '6.23', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x2 y // inspection
U R'' D L'' R2'' F R // cross
U'' R'' U R // 1st pair
y'' R'' U'' R // 2nd pair
U L'' U'' L // 3rd pair
U R U R'' U R U'' R'' // 4th pair
U r'' U r r U'' r2'' U'' r2 U r'' // OLL
U'' U'' D'' R U R'' D R2 U'' U R'' U'' U R'' U'' R2 U'' R U'' R'' U R'' U R2 U2'' // PLL', 62, 63, 9.95);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 50', 'U r'' U r r U'' r2'' U'' r2 U r''', 'r'' U r r U'' r2'' U'' r2 U r''', 'U', NULL, 10, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14111' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U r'' U r r U'' r2'' U'' r2 U r''');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'Gd Perm', 'U'' U'' D'' R U R'' D R2 U'' U R'' U'' U R'' U'' R2 U'' R U'' R'' U R'' U R2 U2''', 'D'' R U R'' D R2 U'' U R'' U'' U R'' U'' R2 U'' R U'' R'' U R'' U R2', 'U'' U''', 'U2''', 22, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14111' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'U'' U'' D'' R U R'' D R2 U'' U R'' U'' U R'' U'' R2 U'' R U'' R'' U R'' U R2 U2''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'L'' D F R F L2 F D2 R2 D F2 D'' L2 F2 L2 U B2 D B U2', 'dad0c42bc3ea574f', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14110', 'https://reco.nz/solve/14110', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = 'dad0c42bc3ea574f'), '3x3', 'Yiheng Wang', 372, '3.72', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'R'' U'' D'' R'' F U'' R'' U R U L'' // xxcross
U'' L'' U2 L U L'' U'' L // 3rd pair
y U2'' L'' U L U'' L'' U L2 // 4th pair
U F'' L F L'' U'' L'' // OLL
R'' U'' F'' R U R'' U'' R'' F R2 U'' R'' U'' R U R'' U R U // PLL', 53, 54, 14.25);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL', 'U F'' L F L'' U'' L''', 'F'' L F L'' U'' L''', 'U', NULL, 6, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14110' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U F'' L F L'' U'' L''');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'F Perm', 'R'' U'' F'' R U R'' U'' R'' F R2 U'' R'' U'' R U R'' U R U', 'R'' U'' F'' R U R'' U'' R'' F R2 U'' R'' U'' R U R'' U R', NULL, 'U', 18, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14110' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'R'' U'' F'' R U R'' U'' R'' F R2 U'' R'' U'' R U R'' U R U');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'F B'' R F2 U'' L F R F L2 F2 D'' R2 L2 F2 L2 U'' L2 D2 R2 B2', 'cb336e4b3a0fec1f', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14109', 'https://reco.nz/solve/14109', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = 'cb336e4b3a0fec1f'), '3x3', 'Yiheng Wang', 390, '3.90', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'y // inspection
U F'' R B2 D2 U R D'' F D // xxcross
R'' U R U'' R U R2'' U R // 3rd/4th pairs
F R'' F'' R U R U'' R'' // OLL
U'' U'' F R U'' R'' U'' R U R'' F'' R U R'' U'' R'' F R F'' U // PLL', 47, 47, 12.05);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 37', 'F R'' F'' R U R U'' R''', 'F R'' F'' R U R U'' R''', NULL, NULL, 8, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14109' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'F R'' F'' R U R U'' R''');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'Y Perm', 'U'' U'' F R U'' R'' U'' R U R'' F'' R U R'' U'' R'' F R F'' U', 'F R U'' R'' U'' R U R'' F'' R U R'' U'' R'' F R F''', 'U'' U''', 'U', 17, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14109' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'U'' U'' F R U'' R'' U'' R U R'' F'' R U R'' U'' R'' F R F'' U');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'R2 F2 B'' U'' L'' F B'' R2 D2 L2 U R2 F2 L2 D'' F2 B2 D L U2 F2', '020f4ab31bad0e87', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14108', 'https://reco.nz/solve/14108', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '020f4ab31bad0e87'), '3x3', 'Yiheng Wang', 327, '3.27', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'y2 // inspection
F r2 U2'' L'' U L D'' U L'' U'' L2 F L'' // xxcross
U2 R'' U2'' R2 U R'' // 3rd pair
y R U R'' U R U'' R'' // 4th pair
U'' L'' U R U'' L U R'' // OLL
R U R'' U'' R'' F R2 U'' R'' U'' R U R'' F'' // PLL', 48, 49, 14.68);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 26 (Antisune)', 'U'' L'' U R U'' L U R''', 'L'' U R U'' L U R''', 'U''', NULL, 7, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14108' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U'' L'' U R U'' L U R''');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'T Perm', 'R U R'' U'' R'' F R2 U'' R'' U'' R U R'' F''', 'R U R'' U'' R'' F R2 U'' R'' U'' R U R'' F''', NULL, NULL, 14, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14108' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'R U R'' U'' R'' F R2 U'' R'' U'' R U R'' F''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'F U L D B U'' D'' B D'' F2 U2 R2 D2 B R2 B'' D2 B'' L2 F'' U2', '9f860669ad14395d', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14107', 'https://reco.nz/solve/14107', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '9f860669ad14395d'), '3x3', 'Yiheng Wang', 503, '5.03', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'z2 y // inspection
U'' R'' D R'' D // cross
U2 F'' U'' F // 1st pair
U R'' U2'' R U'' R'' U R // 2nd pair
U L'' U L U L U L'' // 3rd pair
y'' R U'' R'' U R U R'' // 4th pair
U R U R'' U R U2'' R'' // OLL
x R2'' D D R U R'' D2 R U'' R // PLL', 50, 52, 9.94);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 27 (Sune)', 'U R U R'' U R U2'' R''', 'R U R'' U R U2'' R''', 'U', NULL, 7, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14107' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U R U R'' U R U2'' R''');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'Ab Perm', 'x R2'' D D R U R'' D2 R U'' R', 'x R2'' D D R U R'' D2 R U'' R', NULL, NULL, 10, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14107' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'x R2'' D D R U R'' D2 R U'' R');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'D2 B R'' F2 U L D L'' F L2 F2 U2 R2 L2 F'' D2 F U2 B L2', 'f441592ff940398b', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14106', 'https://reco.nz/solve/14106', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = 'f441592ff940398b'), '3x3', 'Yiheng Wang', 1845, '18.45', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x'' // inspection
r2'' U'' D'' x D'' U'' F R'' U'' R2'' // xcross
U'' R // 2nd pair
y'' U R'' U'' R2 // 3rd pair
U'' R'' // 4th pair
L U F'' L F L'' U'' L'' // OLL
R'' U R U'' R'' F'' U'' F R U R'' R U'' U R'' U'' R U'' f f'' R R'' f f'' R R'' S R f'' U U'' F R'' R y F'' L F l'' U'' U R'' U'' R r R U'' R U R'' U'' R r U'' R U R'' U'' R r R U'' R U R'' U'' R r y z x y y x'' y U'' U'' R'' F R2 U'' R'' U'' R'' F R2 U'' R'' U'' R U R'' F'' R U R'' U'' U R'' U'' D2 y F'' y y R'' F R L'' y'' R'' U'' R U'' R2'' F R U'' F'' U L'' U'' L U'' L'' U2 L U R U'' R U R'' D R D'' R U'' D R2'' U R2 D'' R2'' U // PLL', 158, 172, 8.56);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 44', 'L U F'' L F L'' U'' L''', 'L U F'' L F L'' U'' L''', NULL, NULL, 8, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14106' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'L U F'' L F L'' U'' L''');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'Nb Perm', 'R'' U R U'' R'' F'' U'' F R U R'' R U'' U R'' U'' R U'' f f'' R R'' f f'' R R'' S R f'' U U'' F R'' R y F'' L F l'' U'' U R'' U'' R r R U'' R U R'' U'' R r U'' R U R'' U'' R r R U'' R U R'' U'' R r y z x y y x'' y U'' U'' R'' F R2 U'' R'' U'' R'' F R2 U'' R'' U'' R U R'' F'' R U R'' U'' U R'' U'' D2 y F'' y y R'' F R L'' y'' R'' U'' R U'' R2'' F R U'' F'' U L'' U'' L U'' L'' U2 L U R U'' R U R'' D R D'' R U'' D R2'' U R2 D'' R2'' U', 'R'' U R U'' R'' F'' U'' F R U R'' R U'' U R'' U'' R U'' f f'' R R'' f f'' R R'' S R f'' U U'' F R'' R y F'' L F l'' U'' U R'' U'' R r R U'' R U R'' U'' R r U'' R U R'' U'' R r R U'' R U R'' U'' R r y z x y y x'' y U'' U'' R'' F R2 U'' R'' U'' R'' F R2 U'' R'' U'' R U R'' F'' R U R'' U'' U R'' U'' D2 y F'' y y R'' F R L'' y'' R'' U'' R U'' R2'' F R U'' F'' U L'' U'' L U'' L'' U2 L U R U'' R U R'' D R D'' R U'' D R2'' U R2 D'' R2''', NULL, 'U', 132, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14106' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'R'' U R U'' R'' F'' U'' F R U R'' R U'' U R'' U'' R U'' f f'' R R'' f f'' R R'' S R f'' U U'' F R'' R y F'' L F l'' U'' U R'' U'' R r R U'' R U R'' U'' R r U'' R U R'' U'' R r R U'' R U R'' U'' R r y z x y y x'' y U'' U'' R'' F R2 U'' R'' U'' R'' F R2 U'' R'' U'' R U R'' F'' R U R'' U'' U R'' U'' D2 y F'' y y R'' F R L'' y'' R'' U'' R U'' R2'' F R U'' F'' U L'' U'' L U'' L'' U2 L U R U'' R U R'' D R D'' R U'' D R2'' U R2 D'' R2'' U');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'L'' D'' L'' F'' D2 R U'' L'' U'' L2 D2 B'' R2 U2 B'' R2 U2 B2 D2 B2 U''', '103381be5b57814a', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14105', 'https://reco.nz/solve/14105', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '103381be5b57814a'), '3x3', 'Yiheng Wang', 415, '4.15', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x'' // inspection
l L'' U L'' B L R'' U R U R'' F R U'' D // xcross
R U'' R'' U2 R'' U R // 2nd pair
U R U'' R'' U2 U2'' R U'' R'' U2 L'' U'' L // 3rd pair
U R'' F R F'' R U'' R'' // 4th pair
U R'' U'' F'' U F R // OLL
R U R'' F'' R U R'' U'' R'' F R2 U'' R'' U'' // PLL', 64, 64, 15.42);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 43', 'U R'' U'' F'' U F R', 'R'' U'' F'' U F R', 'U', NULL, 6, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14105' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U R'' U'' F'' U F R');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'Jb Perm', 'R U R'' F'' R U R'' U'' R'' F R2 U'' R'' U''', 'R U R'' F'' R U R'' U'' R'' F R2 U'' R''', NULL, 'U''', 13, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14105' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'R U R'' F'' R U R'' U'' R'' F R2 U'' R'' U''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'F'' L B2 U2 B2 L'' B'' U'' R2 D F2 L2 B2 U2 R2 U2 D R2 L U', 'b508c666a72a6232', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14104', 'https://reco.nz/solve/14104', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = 'b508c666a72a6232'), '3x3', 'Yiheng Wang', 393, '3.93', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x2 // inspection
D B'' F U2'' R2 // xcross
U2'' R'' L U'' L'' // 2nd pair
U F'' L F L'' // 3rd pair
U'' R U R'' // 4th pair
U2'' R U R'' U'' R'' F R2 U R'' U'' F'' // OLL
U R U'' R'' U'' R U R D R'' U'' R D'' R'' U2 R'' U2'' // PLL', 48, 48, 12.21);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 9', 'U2'' R U R'' U'' R'' F R2 U R'' U'' F''', 'R U R'' U'' R'' F R2 U R'' U'' F''', 'U2''', NULL, 11, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14104' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U2'' R U R'' U'' R'' F R2 U R'' U'' F''');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'Ra Perm', 'U R U'' R'' U'' R U R D R'' U'' R D'' R'' U2 R'' U2''', 'R U'' R'' U'' R U R D R'' U'' R D'' R'' U2 R''', 'U', 'U2''', 15, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14104' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'U R U'' R'' U'' R U R D R'' U'' R D'' R'' U2 R'' U2''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'F'' D L'' B R'' B2 U F2 D'' L'' D2 F D2 F R2 U2 R2 D2 F'' B'' R2', 'a26e30ee4c591262', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14103', 'https://reco.nz/solve/14103', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = 'a26e30ee4c591262'), '3x3', 'Yiheng Wang', 574, '5.74', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'y'' // inspection
R2'' B L2 U L'' U'' R'' F R U R U'' R'' u // xxcross
U'' L'' U2 L2 U L2'' U L // 3rd pair
U y'' R'' U R U'' R'' U'' R // 4th pair
U L'' U'' U U'' L U'' L'' U2 L // OLL
U2 R'' U'' R U D'' R2 U R'' U R U'' R U'' R2'' D U'' // PLL', 57, 58, 9.93);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 26 (Antisune)', 'U L'' U'' U U'' L U'' L'' U2 L', 'L'' U'' U U'' L U'' L'' U2 L', 'U', NULL, 9, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14103' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U L'' U'' U U'' L U'' L'' U2 L');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'Gb Perm', 'U2 R'' U'' R U D'' R2 U R'' U R U'' R U'' R2'' D U''', 'R'' U'' R U D'' R2 U R'' U R U'' R U'' R2'' D', 'U2', 'U''', 15, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14103' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'U2 R'' U'' R U D'' R2 U R'' U R U'' R U'' R2'' D U''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'B2 R2 D F2 D U R2 U L2 U'' B2 L'' F2 U B'' R'' D'' L'' U', 'af749cbca7781788', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14102', 'https://reco.nz/solve/14102', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = 'af749cbca7781788'), '3x3', 'Yiheng Wang', 454, '4.54', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'z2 y // inspection
D U'' R B'' R'' F'' D2 U'' R2'' // xcross
R U'' R'' // 2nd pair
L'' U L U'' L'' U L // 3rd pair
U R'' U'' R y U'' R U R'' // 4th pair
U'' R'' U'' R'' F R F'' R'' F R F'' U R // OLL
x'' R R'' F R U'' R'' D R U R'' D'' R U R'' D R U'' R'' D'' F'' // PLL', 60, 62, 13.22);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 47', 'U'' R'' U'' R'' F R F'' R'' F R F'' U R', 'R'' U'' R'' F R F'' R'' F R F'' U R', 'U''', NULL, 12, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14102' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U'' R'' U'' R'' F R F'' R'' F R F'' U R');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'E Perm', 'x'' R R'' F R U'' R'' D R U R'' D'' R U R'' D R U'' R'' D'' F''', 'x'' R R'' F R U'' R'' D R U R'' D'' R U R'' D R U'' R'' D'' F''', NULL, NULL, 20, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14102' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'x'' R R'' F R U'' R'' D R U R'' D'' R U R'' D R U'' R'' D'' F''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'B2 U'' F D2 L B'' R'' U'' R B2 R2 D B2 R2 B2 U D'' F2 D F2', '644317f13709ee75', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14101', 'https://reco.nz/solve/14101', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '644317f13709ee75'), '3x3', 'Yiheng Wang', 387, '3.87', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x2 y // inspection
L F2'' D'' L U L'' R'' F // xcross
U R U'' R2'' U'' R // 2nd pair
U'' R'' F R2 // 3rd pair
U R'' U2'' F'' // 4th pair
U R U R'' U'' R'' F R2 U R'' U'' F'' // OLL
U R'' U'' F'' R U R'' U'' R'' F R2 U'' R'' U'' R U R'' U R // PLL', 53, 53, 13.7);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 9', 'U R U R'' U'' R'' F R2 U R'' U'' F''', 'R U R'' U'' R'' F R2 U R'' U'' F''', 'U', NULL, 11, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14101' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U R U R'' U'' R'' F R2 U R'' U'' F''');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'F Perm', 'U R'' U'' F'' R U R'' U'' R'' F R2 U'' R'' U'' R U R'' U R', 'R'' U'' F'' R U R'' U'' R'' F R2 U'' R'' U'' R U R'' U R', 'U', NULL, 18, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14101' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'U R'' U'' F'' R U R'' U'' R'' F R2 U'' R'' U'' R U R'' U R');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'R F2 R D L2 F2 U'' B'' L2 U'' R2 U2 D R2 F2 B2 D F2 D'' B2 F', '432f4fb29dc4efde', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14100', 'https://reco.nz/solve/14100', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '432f4fb29dc4efde'), '3x3', 'Yiheng Wang', 397, '3.97', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'z2 y // inspection
U'' L'' U L D'' U'' R'' U R'' // xcross
D'' U'' R U R'' U'' D // 2nd pair
y'' R U R'' U2 R U'' R2'' // 3rd pair
U R U2 R'' U'' R // 4th pair
U'' U R'' U'' R'' F R F'' U R // OLL
U x R2'' D2 R U R'' D2 R U'' R x'' U'' // PLL', 50, 53, 12.59);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 46', 'U'' U R'' U'' R'' F R F'' U R', 'R'' U'' R'' F R F'' U R', 'U'' U', NULL, 8, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14100' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U'' U R'' U'' R'' F R F'' U R');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'Ab Perm', 'U x R2'' D2 R U R'' D2 R U'' R x'' U''', 'x R2'' D2 R U R'' D2 R U'' R x''', 'U', 'U''', 9, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14100' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'U x R2'' D2 R U R'' D2 R U'' R x'' U''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'D R2 D'' R2 D L2 D2 U'' L2 U'' F2 U2 R'' F L2 B'' L2 U2 F'' R''', '463b85bc7f4a02e0', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14099', 'https://reco.nz/solve/14099', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '463b85bc7f4a02e0'), '3x3', 'Yiheng Wang', 379, '3.79', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'z2 y // inspection
R2'' U'' R F R U'' l U'' l'' // xcross
U'' L U L'' // 2nd pair
U'' L'' U L R'' U R // 3rd pair
U L'' U2 L U L'' U'' L // 4th pair
U'' R U R'' U R U2'' R'' U'' R U R'' U R U2'' R'' // OLL
U R'' U2'' R U2'' R'' F R U R'' U'' R'' F'' R2 U // PLL', 59, 59, 15.57);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 22 (Pi)', 'U'' R U R'' U R U2'' R'' U'' R U R'' U R U2'' R''', 'R U R'' U R U2'' R'' U'' R U R'' U R U2'' R''', 'U''', NULL, 15, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14099' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U'' R U R'' U R U2'' R'' U'' R U R'' U R U2'' R''');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'Rb Perm', 'U R'' U2'' R U2'' R'' F R U R'' U'' R'' F'' R2 U', 'R'' U2'' R U2'' R'' F R U R'' U'' R'' F'' R2', 'U', 'U', 13, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14099' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'U R'' U2'' R U2'' R'' F R U R'' U'' R'' F'' R2 U');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'B R'' F2 U L2 D'' R2 D2 F2 U'' B2 F2 R2 U2 R'' D'' F D U'' F L2', '02bafe0dbbbb9bc1', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14098', 'https://reco.nz/solve/14098', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '02bafe0dbbbb9bc1'), '3x3', 'Yiheng Wang', 445, '4.45', 0, 0, 'CFOP', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'z2 y // inspection
D'' U'' L F'' U R'' U2'' R U L2'' // xcross
R U'' R'' L'' U L // 2nd pair
R U2'' R'' U R U R'' // 3rd pair
U'' R'' U R U R'' U R U'' R'' U R // 4th pair
U'' R U U'' U R'' U R'' F R F'' U2'' R'' F R F'' // OLL
U L'' U'' L F L'' U'' L U L F'' L2'' U L U // PLL', 66, 66, 14.83);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'OLL', 'OLL 17', 'U'' R U U'' U R'' U R'' F R F'' U2'' R'' F R F''', 'R U U'' U R'' U R'' F R F'' U2'' R'' F R F''', 'U''', NULL, 15, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14098' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'OLL' AND a.raw_alg = 'U'' R U U'' U R'' U R'' F R F'' U2'' R'' F R F''');
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'Ja Perm', 'U L'' U'' L F L'' U'' L U L F'' L2'' U L U', 'L'' U'' L F L'' U'' L U L F'' L2'' U L', 'U', 'U', 13, 'Yiheng Wang', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14098' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'U L'' U'' L F L'' U'' L U L F'' L2'' U L U');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'U R L'' F'' R2 B U2 R F L2 D'' B2 R2 F2 R2 U F2 R2 L2 F2 U', '1a1e5b609ac4078c', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14097', 'https://reco.nz/solve/14097', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '1a1e5b609ac4078c'), '3x3', 'Xuanyi Geng', 556, '5.56', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x z // inspection
R2'' D2 r U2 L F'' U2 L'' U'' D'' // pseudo xcross
R U R'' // 2nd pair
y'' L'' U L U'' L'' U'' L R2'' r2 U2'' r2'' R2 // 3rd pair/fix cross
U2'' y y'' R U'' R2'' F R F'' R U'' R'' // 4th pair/ZBLS
R'' U'' R U'' R'' U2'' R U'' R'' U2'' R U R'' U R U // ZBLL', 51, 54, 9.17);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'R'' U'' R U'' R'' U2'' R U'' R'' U2'' R U R'' U R U', 'R'' U'' R U'' R'' U2'' R U'' R'' U2'' R U R'' U R', NULL, 'U', 15, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14097' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'R'' U'' R U'' R'' U2'' R U'' R'' U2'' R U R'' U R U');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'B'' D F2 R2 U L D'' B'' U'' F2 B2 U2 L D2 R F2 L F2 R'' B2', '3164df1914e83b05', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14096', 'https://reco.nz/solve/14096', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '3164df1914e83b05'), '3x3', 'Xuanyi Geng', 464, '4.64', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x'' z2 // inspection
r'' U R U r2'' U r U'' r'' // cross
R'' U'' R D'' L U L'' u // 1st/2nd pairs
U2'' R U R'' U R U'' R'' // 3rd pair
D D'' U'' D U'' R U'' R'' U R U'' R2'' F R F'' D'' // 4th pair/ZBLS
U2'' R2'' D'' R U2 R'' D R U2 R U'' // ZBLL', 52, 52, 11.21);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'U2'' R2'' D'' R U2 R'' D R U2 R U''', 'R2'' D'' R U2 R'' D R U2 R', 'U2''', 'U''', 9, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14096' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'U2'' R2'' D'' R U2 R'' D R U2 R U''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'R2 D B2 D2 R2 F2 D F2 L2 U'' R2 U L B'' R'' F2 U'' R'' D2 B2 R', 'a76905cd91f83749', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14095', 'https://reco.nz/solve/14095', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = 'a76905cd91f83749'), '3x3', 'Xuanyi Geng', 384, '3.84', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'z2 // inspection
r'' F U'' x r2'' R u'' // cross
U'' L F'' L'' F // 1st pair
R U R'' // 2nd pair
U'' L U L'' U L U'' L'' // 3rd pair
y U'' R'' D'' r U r'' D R // 4th pair/ZBLS
U R'' D'' R U R'' D R2 U'' R'' U R U R'' U'' R U R'' // ZBLL', 48, 50, 12.5);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'U R'' D'' R U R'' D R2 U'' R'' U R U R'' U'' R U R''', 'R'' D'' R U R'' D R2 U'' R'' U R U R'' U'' R U R''', 'U', NULL, 17, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14095' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'U R'' D'' R U R'' D R2 U'' R'' U R U R'' U'' R U R''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'L2 D'' R F R B2 D L R2 F L2 F R2 L2 B L2 U2 R2 B L2 R', '27bea8dd5aac7f69', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14094', 'https://reco.nz/solve/14094', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '27bea8dd5aac7f69'), '3x3', 'Xuanyi Geng', 572, '5.72', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x'' // inspection
r R2'' F R'' U D R U'' R'' F E'' // xcross
R'' U'' R // 2nd pair
U'' R'' F R F'' U U'' L U2 L'' // 3rd pair
U'' R U2'' R'' U r U'' r'' U'' r U r'' // 4th pair/ZBLS
U L'' R U R'' U'' L U R U R'' U'' R U'' R'' // ZBLL', 51, 51, 8.92);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'U L'' R U R'' U'' L U R U R'' U'' R U'' R''', 'L'' R U R'' U'' L U R U R'' U'' R U'' R''', 'U', NULL, 14, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14094' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'U L'' R U R'' U'' L U R U R'' U'' R U'' R''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'B'' D B'' R U L D2 B2 U'' B U R2 U'' F2 R2 F2 R2 U F2 L2 D', '744892886537274c', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14093', 'https://reco.nz/solve/14093', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '744892886537274c'), '3x3', 'Xuanyi Geng', 511, '5.11', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x2 // inspection
D'' r'' D U x L2 U'' R'' U R u'' // xcross
U'' R'' U'' R U'' R U'' R'' // 2nd pair
L F'' L'' F L'' U L // 3rd pair
y U'' R'' F R2 U R'' U'' F2 U'' F // 4th pair/ZBLS
U2 F'' r U R'' U'' r'' F R U2'' // ZBLL', 45, 47, 8.81);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'U2 F'' r U R'' U'' r'' F R U2''', 'F'' r U R'' U'' r'' F R', 'U2', 'U2''', 8, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14093' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'U2 F'' r U R'' U'' r'' F R U2''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'F2 D'' R'' D2 R2 L2 D R U L2 F U2 B L2 B2 L2 D2 F'' B2 U2 R2', 'd8b8e86f83d2e893', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14092', 'https://reco.nz/solve/14092', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = 'd8b8e86f83d2e893'), '3x3', 'Xuanyi Geng', 457, '4.57', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x'' z'' // inspection
r2'' U r R'' F'' U2 F'' D'' L L'' U U'' L l'' U l L2'' // xcross
U'' L // 2nd pair
y L'' U'' L // 3rd pair
U2'' F R U R'' U'' F'' R U R'' // 4th pair/ZBLS
U2 R'' U2'' R U R'' U'' R F U'' R'' U'' R U F'' U'' // ZBLL', 48, 49, 10.5);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'U2 R'' U2'' R U R'' U'' R F U'' R'' U'' R U F'' U''', 'R'' U2'' R U R'' U'' R F U'' R'' U'' R U F''', 'U2', 'U''', 14, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14092' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'U2 R'' U2'' R U R'' U'' R F U'' R'' U'' R U F'' U''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'D L'' U'' F2 L'' B'' R'' U'' L'' R2 U2 F2 B R2 F'' R2 U2 B R2 D2', '502e0a7f5c953e03', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14091', 'https://reco.nz/solve/14091', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '502e0a7f5c953e03'), '3x3', 'Xuanyi Geng', 385, '3.85', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x'' z2 // inspection
U'' r'' D'' R F R'' U R'' U D'' // cross
L U L'' // 1st pair
U'' F U F'' // 2nd pair
U'' R'' U'' R // 3rd pair
F'' U'' L'' U2 L U2'' L'' U L F // 4th pair/ZBLS
U R2 U'' R2'' U'' R U2'' D'' R U'' R'' D U'' R U R2'' // ZBLL', 47, 47, 12.21);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'U R2 U'' R2'' U'' R U2'' D'' R U'' R'' D U'' R U R2''', 'R2 U'' R2'' U'' R U2'' D'' R U'' R'' D U'' R U R2''', 'U', NULL, 15, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14091' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'U R2 U'' R2'' U'' R U2'' D'' R U'' R'' D U'' R U R2''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'B U2 F'' U'' L U'' D B R'' F2 R U2 R2 D2 B2 D2 R2 D2 L'' B2 F', '25211810f9b06bec', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14090', 'https://reco.nz/solve/14090', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '25211810f9b06bec'), '3x3', 'Xuanyi Geng', 495, '4.95', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x2 // inspection
D R'' F'' L2 F L'' U R'' U R2 U'' R'' U D // xxcross
y'' R U'' R'' U'' L U'' L'' // 3rd pair
U2'' R'' F R F'' U'' R U'' R'' // 4th pair/ZBLS
U'' R'' U2'' R U R'' U R2 U'' L'' U R'' U'' L U2 // ZBLL', 45, 46, 9.09);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'U'' R'' U2'' R U R'' U R2 U'' L'' U R'' U'' L U2', 'R'' U2'' R U R'' U R2 U'' L'' U R'' U'' L', 'U''', 'U2', 13, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14090' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'U'' R'' U2'' R U R'' U R2 U'' L'' U R'' U'' L U2');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'R F U L'' B L'' F2 R2 F'' D2 F2 L2 B'' L2 U2 B'' D2 L'' F''', '4c28d9847014a1e0', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14089', 'https://reco.nz/solve/14089', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '4c28d9847014a1e0'), '3x3', 'Xuanyi Geng', 440, '4.40', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x'' // inspection
D'' U2'' r R2'' D U R U'' R U D // xcross
R U2'' R'' U R'' U'' R // 2nd pair
U'' R U'' R'' U R U R'' // 3rd pair
U L'' U L U2'' F U R U'' R'' U'' F'' // 4th pair/ZBLS
U F R U'' R'' U'' R U R'' F'' R U R'' U'' R'' F R F'' U'' // PLL', 57, 57, 12.95);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'PLL', 'Y Perm', 'U F R U'' R'' U'' R U R'' F'' R U R'' U'' R'' F R F'' U''', 'F R U'' R'' U'' R U R'' F'' R U R'' U'' R'' F R F''', 'U', 'U''', 17, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14089' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'PLL' AND a.raw_alg = 'U F R U'' R'' U'' R U R'' F'' R U R'' U'' R'' F R F'' U''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'B'' L'' U'' D2 L'' D R U'' F L2 B2 D B2 U D B2 R2 B2 U L2 D2', 'e6cf0428faca4324', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14088', 'https://reco.nz/solve/14088', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = 'e6cf0428faca4324'), '3x3', 'Xuanyi Geng', 457, '4.57', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x // inspection
U'' l'' L2 F'' L'' D y'' L'' U2 L R'' // xcross
L U'' L'' // 2nd pair
R'' U'' R U2 R'' U2'' R // 3rd pair
U F R U R'' U'' F'' R U R'' // 4th pair/ZBLS
R U'' R'' U'' R U2'' R'' U2 R'' D'' R U'' R'' D R U // ZBLL', 46, 47, 10.07);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'R U'' R'' U'' R U2'' R'' U2 R'' D'' R U'' R'' D R U', 'R U'' R'' U'' R U2'' R'' U2 R'' D'' R U'' R'' D R', NULL, 'U', 15, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14088' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'R U'' R'' U'' R U2'' R'' U2 R'' D'' R U'' R'' D R U');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'R F2 B R'' F D2 L'' R2 U'' L2 U'' F2 B2 D B2 U2 F2 U2 L2 B'' D''', 'fb7b93ed8598a739', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14087', 'https://reco.nz/solve/14087', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = 'fb7b93ed8598a739'), '3x3', 'Xuanyi Geng', 526, '5.26', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x2 // inspection
R2'' R r'' D U'' r D L'' U2 L R2 U'' R'' D2 R U R'' D // xxcross
y'' U'' R U'' R2'' U R // 3rd pair
U'' F R U R'' U'' F'' R U'' R'' // 4th pair/ZBLS
U'' R U2'' R'' U'' R U R'' U2'' R'' F R2 U'' R'' U'' R U R'' F'' U // ZBLL', 54, 55, 10.27);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'U'' R U2'' R'' U'' R U R'' U2'' R'' F R2 U'' R'' U'' R U R'' F'' U', 'R U2'' R'' U'' R U R'' U2'' R'' F R2 U'' R'' U'' R U R'' F''', 'U''', 'U', 18, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14087' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'U'' R U2'' R'' U'' R U R'' U2'' R'' F R2 U'' R'' U'' R U R'' F'' U');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'U'' R'' D F L2 F L B U F2 L2 B2 D'' B2 D B2 R2 D'' B2 D', '67c23f79d951fc05', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14086', 'https://reco.nz/solve/14086', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '67c23f79d951fc05'), '3x3', 'Xuanyi Geng', 540, '5.40', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x2 // inspection
B F'' R2'' F R u'' // cross
R U R'' U'' R U R'' // 1st pair
U'' R'' U'' R L'' U L // 2nd pair
y'' L U2 L'' U'' L U L'' // 3rd pair
l U2 L2'' U'' L U L U2 l'' // 4th pair/ZBLS
U2 F'' R U2'' R'' U2'' R'' F U2'' R U R U'' R2'' U2'' R U'' // ZBLL', 53, 54, 9.81);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'U2 F'' R U2'' R'' U2'' R'' F U2'' R U R U'' R2'' U2'' R U''', 'F'' R U2'' R'' U2'' R'' F U2'' R U R U'' R2'' U2'' R', 'U2', 'U''', 15, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14086' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'U2 F'' R U2'' R'' U2'' R'' F U2'' R U R U'' R2'' U2'' R U''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'U D'' R F D'' L U'' D R'' L2 D2 R2 U2 B D2 B R2 D2 R2 D2 B2', '00fa83d630288a22', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14085', 'https://reco.nz/solve/14085', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '00fa83d630288a22'), '3x3', 'Xuanyi Geng', 446, '4.46', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'z2 // inspection
F R'' F D'' R2 // cross
U'' R'' L U2 L'' // 1st pair
U'' R U'' R'' U2'' L'' U L // 2nd pair
U2 R'' U2'' R U'' R'' U R // 3rd pair
U'' R U'' R'' F'' U2'' L'' U L F // 4th pair/ZBLS
U2 R U'' L'' U R'' U'' L U R'' U2'' R U R'' U R U'' // ZBLL', 53, 53, 11.88);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'U2 R U'' L'' U R'' U'' L U R'' U2'' R U R'' U R U''', 'R U'' L'' U R'' U'' L U R'' U2'' R U R'' U R', 'U2', 'U''', 15, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14085' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'U2 R U'' L'' U R'' U'' L U R'' U2'' R U R'' U R U''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'D2 F2 B L F D F U'' D'' L D'' B2 U2 R2 L2 U'' R2 U'' R2 B2 U', '06d928d30e0fee87', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14084', 'https://reco.nz/solve/14084', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '06d928d30e0fee87'), '3x3', 'Xuanyi Geng', 375, '3.75', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'y'' // inspection
R2'' F R2 D'' U R'' // cross
L'' U'' L // 1st pair
R'' U'' R U R'' U'' R2 // 2nd pair
U2'' R'' U'' R U R'' // 3rd pair
y'' U2 L F'' L'' F L'' U L // 4th pair/ZBLS
L'' U2 L U L'' U L U'' // ZBLL', 38, 39, 10.13);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'L'' U2 L U L'' U L U''', 'L'' U2 L U L'' U L', NULL, 'U''', 7, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14084' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'L'' U2 L U L'' U L U''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'F'' U'' B2 D R F'' R U2 R D'' R2 U'' L2 B2 D2 B2 D F2 B2 R2 D''', '2409a9a0c8671194', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14083', 'https://reco.nz/solve/14083', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '2409a9a0c8671194'), '3x3', 'Xuanyi Geng', 564, '5.64', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x z'' // inspection
U'' D R'' F R2 r'' U'' L R'' U R D r R'' U'' R r'' // xcross
U L U'' L'' // 2nd pair
y R U'' R'' D D'' R'' F R F'' // 3rd pair
U2'' F U F'' // 4th pair/ZBLS
U R'' U'' R U'' U R'' U R U R'' U'' R U R2'' D'' R U2 R'' D R2 U2'' R'' U2 R U'' // ZBLL', 60, 61, 10.64);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'U R'' U'' R U'' U R'' U R U R'' U'' R U R2'' D'' R U2 R'' D R2 U2'' R'' U2 R U''', 'R'' U'' R U'' U R'' U R U R'' U'' R U R2'' D'' R U2 R'' D R2 U2'' R'' U2 R', 'U', 'U''', 24, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14083' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'U R'' U'' R U'' U R'' U R U R'' U'' R U R2'' D'' R U2 R'' D R2 U2'' R'' U2 R U''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'L'' F2 L2 B2 F2 U'' R2 D F2 U R2 U2 F2 R'' D B U R2 F'' U'' R''', '1a5345f6a054e4d2', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14082', 'https://reco.nz/solve/14082', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '1a5345f6a054e4d2'), '3x3', 'Xuanyi Geng', 438, '4.38', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x'' z'' // inspection
r R'' D'' L U'' L U L'' U'' R U R2 // xxcross
U2'' R'' F U2'' F'' // 3rd pair
U2 R U'' R'' F'' L'' U2 L F // 4th pair/ZBLS
U F U'' R U'' R'' U R U R'' U2'' R U2'' R'' U F'' // ZBLL', 42, 42, 9.59);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'U F U'' R U'' R'' U R U R'' U2'' R U2'' R'' U F''', 'F U'' R U'' R'' U R U R'' U2'' R U2'' R'' U F''', 'U', NULL, 15, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14082' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'U F U'' R U'' R'' U R U R'' U2'' R U2'' R'' U F''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'L D2 F2 L F D L F'' L D2 B2 D'' L2 D B2 U R2 U2 B2 U F2', '35068360b475b44c', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14081', 'https://reco.nz/solve/14081', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '35068360b475b44c'), '3x3', 'Xuanyi Geng', 375, '3.75', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x'' // inspection
r U'' D'' R'' U R'' r U r'' R U'' R2'' U'' R D'' // xxcross
L U L'' // 3rd pair
y F R'' F'' R // 4th pair/ZBLS
U'' U L'' U2 R U'' L U R'' U L'' U L // ZBLL', 35, 36, 9.33);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'U'' U L'' U2 R U'' L U R'' U L'' U L', 'L'' U2 R U'' L U R'' U L'' U L', 'U'' U', NULL, 11, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14081' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'U'' U L'' U2 R U'' L U R'' U L'' U L');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'U B'' D R'' B U2 B'' R'' U'' B2 U2 B'' R2 B'' U2 F D2 F'' U2 F U2', '546ba76e40ef388a', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14080', 'https://reco.nz/solve/14080', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '546ba76e40ef388a'), '3x3', 'Xuanyi Geng', 516, '5.16', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'z'' y // inspection
r'' R U'' R'' r U r'' D'' F R // cross
y'' R'' U'' R // 1st pair
U R U'' R'' U L U L'' // 2nd pair
R U'' R'' U L'' U'' L // 3rd pair
U y'' R'' U'' R U R'' U2'' R // 4th pair/ZBLS
U2'' F R U'' R'' U R U2'' R'' U'' R U R'' U'' F'' U // ZBLL', 52, 54, 10.08);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'U2'' F R U'' R'' U R U2'' R'' U'' R U R'' U'' F'' U', 'F R U'' R'' U R U2'' R'' U'' R U R'' U'' F''', 'U2''', 'U', 14, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14080' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'U2'' F R U'' R'' U R U2'' R'' U'' R U R'' U'' F'' U');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'L2 U'' F U2 F'' R'' D2 F'' D B2 L D2 B2 R D2 B2 U2 R2 D2 R', 'f433809edc709ed2', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14079', 'https://reco.nz/solve/14079', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = 'f433809edc709ed2'), '3x3', 'Xuanyi Geng', 392, '3.92', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x z'' // inspection
R'' U'' F R'' D'' r y'' L'' U2 L D'' // xcross
L'' U L U L'' U'' L // 2nd pair
R'' U2'' R // 3rd pair
U'' F'' L'' U L U'' L'' U2 L F // 4th pair/ZBLS
R2 D R'' U R D'' R'' U R'' U'' R U'' R'' // ZBLL', 43, 44, 10.97);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'R2 D R'' U R D'' R'' U R'' U'' R U'' R''', 'R2 D R'' U R D'' R'' U R'' U'' R U'' R''', NULL, NULL, 13, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14079' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'R2 D R'' U R D'' R'' U R'' U'' R U'' R''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'B2 R'' F2 D2 R'' F2 R'' B2 L'' F2 D2 L'' U L'' F R U2 L'' U R2', '5f0eadd13b27538d', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14078', 'https://reco.nz/solve/14078', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '5f0eadd13b27538d'), '3x3', 'Xuanyi Geng', 349, '3.49', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x z // inspection
D F U2 l'' U2 D2 R // pseudo xcross
U R'' U'' R // 2nd pair
U R U'' R'' D'' // 3rd pair
y U'' R U R2'' F R F'' // 4th pair/ZBLS
U R2'' U'' R U F'' U2 R'' U2'' R F U'' R // ZBLL', 36, 37, 10.32);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'U R2'' U'' R U F'' U2 R'' U2'' R F U'' R', 'R2'' U'' R U F'' U2 R'' U2'' R F U'' R', 'U', NULL, 12, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14078' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'U R2'' U'' R U F'' U2 R'' U2'' R F U'' R');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'L'' F R F'' B U L2 D'' R U2 R'' B2 L2 F2 R'' B2 L D2 F2 L2 F''', '1a9c7e191d45f19d', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14077', 'https://reco.nz/solve/14077', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '1a9c7e191d45f19d'), '3x3', 'Xuanyi Geng', 374, '3.74', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'z2 // inspection
R F'' r2'' D U'' R D // cross
R U'' R'' // 1st pair
U'' L'' U'' L2 U L'' // 2nd pair
R'' U'' R U R'' U2'' R // 3rd pair
F R U2'' R'' U F'' U L'' U'' L // 4th pair/ZBLS
U2 R U'' R'' U R U R'' U R U'' R2'' D'' R U R'' D R U'' // ZBLL', 52, 52, 13.9);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'U2 R U'' R'' U R U R'' U R U'' R2'' D'' R U R'' D R U''', 'R U'' R'' U R U R'' U R U'' R2'' D'' R U R'' D R', 'U2', 'U''', 17, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14077' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'U2 R U'' R'' U R U R'' U R U'' R2'' D'' R U R'' D R U''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'D L'' D R L F'' U'' F L R2 F L2 B R2 F2 D2 F'' D2 L2 F'' U2', '97f35f3e47d8efaa', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14076', 'https://reco.nz/solve/14076', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '97f35f3e47d8efaa'), '3x3', 'Xuanyi Geng', 500, '5.00', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'L F'' U R U'' D'' R2'' U F2 // xcross
y'' U R U'' R'' U R'' U'' R // 2nd pair
U2 L'' U'' L U L'' U'' L // 3rd pair
U'' R U'' R'' U R U'' R'' U R'' F R F'' // 4th pair/ZBLS
U2'' L'' U2 l U2 U'' U'' l'' L U2 R U'' L'' U L R'' // ZBLL', 54, 55, 10.8);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'U2'' L'' U2 l U2 U'' U'' l'' L U2 R U'' L'' U L R''', 'L'' U2 l U2 U'' U'' l'' L U2 R U'' L'' U L R''', 'U2''', NULL, 15, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14076' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'U2'' L'' U2 l U2 U'' U'' l'' L U2 R U'' L'' U L R''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'F'' U2 R U F'' D L B U2 L'' B2 L F2 R'' F2 R'' U2 R'' B2 D2 B', '642d18477d6ab6cb', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14075', 'https://reco.nz/solve/14075', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '642d18477d6ab6cb'), '3x3', 'Xuanyi Geng', 501, '5.01', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x2 y // inspection
D R'' F U'' R D2 U2'' R'' U R F'' // xcross
R U R2'' F R R'' F'' r U R U'' x'' U'' L'' // 2nd/3rd pairs
U L'' U L U2'' L'' U2 L2 F'' L'' F // 4th pair/ZBLS
L'' U R U'' L U2'' R'' F'' r U R'' U'' r'' F R2 U'' R'' U'' // ZBLL', 53, 54, 10.58);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'L'' U R U'' L U2'' R'' F'' r U R'' U'' r'' F R2 U'' R'' U''', 'L'' U R U'' L U2'' R'' F'' r U R'' U'' r'' F R2 U'' R''', NULL, 'U''', 17, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14075' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'L'' U R U'' L U2'' R'' F'' r U R'' U'' r'' F R2 U'' R'' U''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'D'' B2 U'' B2 D2 F2 U L2 U'' L2 U2 L2 R'' B'' F R2 U B2 R F2', 'acc80fe3303c9bdf', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14074', 'https://reco.nz/solve/14074', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = 'acc80fe3303c9bdf'), '3x3', 'Xuanyi Geng', 452, '4.52', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'y // inspection
r'' R U'' F'' R'' D r y R U'' R'' L U2 L'' y'' U D // xxcross
R U'' R'' U'' L U L'' // 3rd pair
F'' L'' U2 L U'' F U'' R U R'' // 4th pair/ZBLS
U'' R'' U'' R'' D'' R U R'' D R U'' R U'' R'' U2 R U2'' // ZBLL', 49, 51, 10.84);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'U'' R'' U'' R'' D'' R U R'' D R U'' R U'' R'' U2 R U2''', 'R'' U'' R'' D'' R U R'' D R U'' R U'' R'' U2 R', 'U''', 'U2''', 15, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14074' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'U'' R'' U'' R'' D'' R U R'' D R U'' R U'' R'' U2 R U2''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'L'' D F R F L2 F D2 R2 D F2 D'' L2 F2 L2 U B2 D B U2', 'dad0c42bc3ea574f', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14073', 'https://reco.nz/solve/14073', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = 'dad0c42bc3ea574f'), '3x3', 'Xuanyi Geng', 382, '3.82', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x // inspection
R'' F'' r'' U'' R'' F // cross
U'' R'' U R // 1st pair
L F'' L'' F u'' L'' U L u // 2nd/3rd pairs
F'' U F R U R'' // 4th pair/ZBLS
U'' L'' U2 L U F L'' U'' L U L F'' L2'' U L U // ZBLL', 41, 41, 10.73);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'U'' L'' U2 L U F L'' U'' L U L F'' L2'' U L U', 'L'' U2 L U F L'' U'' L U L F'' L2'' U L', 'U''', 'U', 14, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14073' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'U'' L'' U2 L U F L'' U'' L U L F'' L2'' U L U');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'F B'' R F2 U'' L F R F L2 F2 D'' R2 L2 F2 L2 U'' L2 D2 R2 B2', 'cb336e4b3a0fec1f', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14072', 'https://reco.nz/solve/14072', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = 'cb336e4b3a0fec1f'), '3x3', 'Xuanyi Geng', 424, '4.24', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x'' // inspection
R'' U D'' x D U'' R'' F'' U D // xcross
U R'' U2'' // 2nd pair
R2 U2'' R'' // 3rd pair
y'' L'' U'' L U'' L F'' L'' F // 4th pair/ZBLS
U F R U'' R'' U'' R U2'' R'' U'' F'' R'' U'' R U'' R'' U2'' R // ZBLL', 41, 43, 9.67);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'U F R U'' R'' U'' R U2'' R'' U'' F'' R'' U'' R U'' R'' U2'' R', 'F R U'' R'' U'' R U2'' R'' U'' F'' R'' U'' R U'' R'' U2'' R', 'U', NULL, 17, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14072' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'U F R U'' R'' U'' R U2'' R'' U'' F'' R'' U'' R U'' R'' U2'' R');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'R2 F2 B'' U'' L'' F B'' R2 D2 L2 U R2 F2 L2 D'' F2 B2 D L U2 F2', '020f4ab31bad0e87', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14071', 'https://reco.nz/solve/14071', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '020f4ab31bad0e87'), '3x3', 'Xuanyi Geng', 465, '4.65', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'y2 // inspection
F r2 U2'' L'' U L D'' U L'' U'' L2 F L'' // xxcross
U2'' R'' U2'' R2 U R'' // 3rd pair
y R U R'' U R U'' R'' // 4th pair/ZBLS
R U2'' R'' U'' R U R'' L'' U U'' U R U'' L U2'' R'' U // ZBLL', 43, 44, 9.25);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'R U2'' R'' U'' R U R'' L'' U U'' U R U'' L U2'' R'' U', 'R U2'' R'' U'' R U R'' L'' U U'' U R U'' L U2'' R''', NULL, 'U', 16, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14071' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'R U2'' R'' U'' R U R'' L'' U U'' U R U'' L U2'' R'' U');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'F U L D B U'' D'' B D'' F2 U2 R2 D2 B R2 B'' D2 B'' L2 F'' U2', '9f860669ad14395d', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14070', 'https://reco.nz/solve/14070', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '9f860669ad14395d'), '3x3', 'Xuanyi Geng', 346, '3.46', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'z2 y // inspection
R'' U'' D R U2 R2 U'' R'' y'' R U'' R'' D // xcross
R'' U'' R // 2nd pair
U2 R U2'' R'' // 3rd pair
U'' F U2'' R U'' R'' F'' // 4th pair/ZBLS
U R U2'' R'' U2'' L'' U R U'' L R'' U'' // ZBLL', 38, 39, 10.98);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'U R U2'' R'' U2'' L'' U R U'' L R'' U''', 'R U2'' R'' U2'' L'' U R U'' L R''', 'U', 'U''', 10, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14070' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'U R U2'' R'' U2'' L'' U R U'' L R'' U''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'D2 B R'' F2 U L D L'' F L2 F2 U2 R2 L2 F'' D2 F U2 B L2', 'f441592ff940398b', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14069', 'https://reco.nz/solve/14069', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = 'f441592ff940398b'), '3x3', 'Xuanyi Geng', 446, '4.46', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x2 y // inspection
D'' L R U2'' r U2'' r'' F'' U F U D // xcross
R'' U2'' R // 2nd pair
U'' L'' U L U L'' U'' L // 3rd pair
y'' U2'' L'' U2 L U'' l'' U l U l'' U'' l // 4th pair/ZBLS
U R U R'' U R U L'' U R'' U'' L U U // ZBLL', 49, 50, 10.99);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'U R U R'' U R U L'' U R'' U'' L U U', 'R U R'' U R U L'' U R'' U'' L', 'U', 'U U', 11, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14069' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'U R U R'' U R U L'' U R'' U'' L U U');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'L'' D'' L'' F'' D2 R U'' L'' U'' L2 D2 B'' R2 U2 B'' R2 U2 B2 D2 B2 U''', '103381be5b57814a', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14068', 'https://reco.nz/solve/14068', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '103381be5b57814a'), '3x3', 'Xuanyi Geng', 401, '4.01', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x'' // inspection
r'' R U r'' U F2 r R'' U R U R U R2'' F R D // xxcross
R U'' R'' F U F'' // 3rd pair
R U R'' U2'' F'' L'' U2 L U'' F // 4th pair/ZBLS
U'' R U R'' U R U L U R'' L'' U2 L U L'' U2 // ZBLL', 49, 49, 12.22);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'U'' R U R'' U R U L U R'' L'' U2 L U L'' U2', 'R U R'' U R U L U R'' L'' U2 L U L''', 'U''', 'U2', 14, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14068' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'U'' R U R'' U R U L U R'' L'' U2 L U L'' U2');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'F'' L B2 U2 B2 L'' B'' U'' R2 D F2 L2 B2 U2 R2 U2 D R2 L U', 'b508c666a72a6232', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14067', 'https://reco.nz/solve/14067', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = 'b508c666a72a6232'), '3x3', 'Xuanyi Geng', 542, '5.42', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x2 y // inspection
L2 l'' U r'' D'' R2 U R'' // pseudo xcross
U R'' U2'' R y U R'' U R // 2nd pair
U R U'' R'' D // 3rd pair
U'' U'' F U F'' L F'' L2'' U'' L U F // 4th pair/ZBLS
U'' R U R'' U R U2'' R'' U R'' U'' R U'' R'' U2'' R U2 // ZBLL', 50, 51, 9.23);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'U'' R U R'' U R U2'' R'' U R'' U'' R U'' R'' U2'' R U2', 'R U R'' U R U2'' R'' U R'' U'' R U'' R'' U2'' R', 'U''', 'U2', 15, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14067' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'U'' R U R'' U R U2'' R'' U R'' U'' R U'' R'' U2'' R U2');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'F'' D L'' B R'' B2 U F2 D'' L'' D2 F D2 F R2 U2 R2 D2 F'' B'' R2', 'a26e30ee4c591262', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14066', 'https://reco.nz/solve/14066', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = 'a26e30ee4c591262'), '3x3', 'Xuanyi Geng', 430, '4.30', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x'' z'' // inspection
R2'' U x L2 U L'' R U'' R'' F U D // xxcross
L'' U L U R'' U R L'' U2 L U F U'' F'' // 3rd pair
R'' U R U'' R'' U2 R U'' R'' U R // 4th pair/ZBLS
U F R U R'' U'' R U'' R'' U'' R U R'' F'' U2 // ZBLL', 51, 52, 11.86);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'U F R U R'' U'' R U'' R'' U'' R U R'' F'' U2', 'F R U R'' U'' R U'' R'' U'' R U R'' F''', 'U', 'U2', 13, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14066' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'U F R U R'' U'' R U'' R'' U'' R U R'' F'' U2');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'B2 R2 D F2 D U R2 U L2 U'' B2 L'' F2 U B'' R'' D'' L'' U', 'af749cbca7781788', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14065', 'https://reco.nz/solve/14065', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = 'af749cbca7781788'), '3x3', 'Xuanyi Geng', 355, '3.55', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x'' z2 // inspection
F r'' R'' D r U r'' R U'' R D // xcross
U R U R'' // 2nd pair
d'' R'' U'' R // 3rd pair
r U r'' U'' R U'' R'' r U r'' // 4th pair/ZBLS
U R U R'' U R U2'' R2'' U'' R U'' R'' U2'' R U2 // ZBLL', 44, 44, 12.39);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'U R U R'' U R U2'' R2'' U'' R U'' R'' U2'' R U2', 'R U R'' U R U2'' R2'' U'' R U'' R'' U2'' R', 'U', 'U2', 13, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14065' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'U R U R'' U R U2'' R2'' U'' R U'' R'' U2'' R U2');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'B2 U'' F D2 L B'' R'' U'' R B2 R2 D B2 R2 B2 U D'' F2 D F2', '644317f13709ee75', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14064', 'https://reco.nz/solve/14064', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '644317f13709ee75'), '3x3', 'Xuanyi Geng', 536, '5.36', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'L U'' D'' R'' U'' F L U L'' U'' R'' // xcross
y'' U2'' L'' U2 L U L'' U'' L // 2nd pair
d'' U'' R'' R U R'' U2'' R U R'' U'' R // 3rd pair
F U R'' F R F'' U2 F'' // 4th pair/ZBLS
U2'' F R U R'' U'' R U R'' U'' F'' U'' R'' F'' U'' F U R U // ZBLL', 58, 59, 10.82);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'U2'' F R U R'' U'' R U R'' U'' F'' U'' R'' F'' U'' F U R U', 'F R U R'' U'' R U R'' U'' F'' U'' R'' F'' U'' F U R', 'U2''', 'U', 17, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14064' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'U2'' F R U R'' U'' R U R'' U'' F'' U'' R'' F'' U'' F U R U');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'R F2 R D L2 F2 U'' B'' L2 U'' R2 U2 D R2 F2 B2 D F2 D'' B2 F', '432f4fb29dc4efde', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14063', 'https://reco.nz/solve/14063', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '432f4fb29dc4efde'), '3x3', 'Xuanyi Geng', 376, '3.76', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'x z'' // inspection
U'' R'' U'' r'' D'' R // cross
U2 D L F'' L'' F // 1st pair
y U R'' U2'' R // 2nd pair
U R U2'' R'' D'' // 3rd pair
U2'' L F'' L'' F U2'' L F'' L'' F // 4th pair/ZBLS
U R'' U2'' R U R D R'' U'' R D'' R'' U R'' U R U'' // ZBLL', 48, 49, 12.77);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'U R'' U2'' R U R D R'' U'' R D'' R'' U R'' U R U''', 'R'' U2'' R U R D R'' U'' R D'' R'' U R'' U R', 'U', 'U''', 15, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14063' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'U R'' U2'' R U R D R'' U'' R D'' R'' U R'' U R U''');
INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES ('3x3', 'D R2 D'' R2 D L2 D2 U'' L2 U'' F2 U2 R'' F L2 B'' L2 U2 F'' R''', '463b85bc7f4a02e0', 'Monkey League Season 6', 'reconz');
INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', '14062', 'https://reco.nz/solve/14062', (SELECT id FROM scrambles WHERE event = '3x3' AND canonical_hash = '463b85bc7f4a02e0'), '3x3', 'Xuanyi Geng', 360, '3.60', 0, 0, 'ZB', '2026-08-24', 'Monkey League Season 6', 'Stewy', '[]', 'y // inspection
U'' R'' F D'' U'' R U R F'' // xcross
U L'' L U L'' U L // 2nd pair
y'' U'' R'' U R // 3rd pair
L F'' L'' F U'' L'' U L // 4th pair/ZBLS
U'' R U R'' U R U2'' R'' U'' R U'' L'' U R'' U'' L U'' // ZBLL', 45, 46, 12.5);
INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, 'ZBLL', 'ZBLL', 'U'' R U R'' U R U2'' R'' U'' R U'' L'' U R'' U'' L U''', 'R U R'' U R U2'' R'' U'' R U'' L'' U R'' U'' L', 'U''', 'U''', 15, 'Xuanyi Geng', '3x3' FROM solves s WHERE s.source = 'reconz' AND s.source_id = '14062' AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = 'ZBLL' AND a.raw_alg = 'U'' R U R'' U R U2'' R'' U'' R U'' L'' U R'' U'' L U''');
