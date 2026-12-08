/**
 * Generates clean, chunked, idempotent D1 SQL batch files from:
 *   - data/raw/reconz-solves.jsonl
 *   - data/raw/wca-persons-map.json
 *   - data/raw/wca-comps-map.json
 *
 * Usage:
 *   pnpm exec tsx scripts/build-d1-sql.ts [--batch-size=400]
 */

import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import type { FullSolveData } from "./import-reconz-full";
import type { MappedComp, MappedPerson } from "./map-wca";

const SOLVES_JSONL_PATH = "data/raw/reconz-solves.jsonl";
const PERSONS_MAP_PATH = "data/raw/wca-persons-map.json";
const COMPS_MAP_PATH = "data/raw/wca-comps-map.json";
const OUT_DIR = "data/raw/d1-batches";

function sqlStr(val: string | null | undefined): string {
  if (val === null || val === undefined) return "NULL";
  return `'${String(val).replace(/'/g, "''")}'`;
}

function main() {
  const args = process.argv.slice(2);
  const batchSize = parseInt(args.find((a) => a.startsWith("--batch-size="))?.split("=")[1] ?? "400", 10);

  if (!existsSync(SOLVES_JSONL_PATH)) {
    throw new Error(`Missing ${SOLVES_JSONL_PATH}`);
  }

  const personsMap: Record<string, MappedPerson | null> = existsSync(PERSONS_MAP_PATH)
    ? (JSON.parse(readFileSync(PERSONS_MAP_PATH, "utf8")) as Record<string, MappedPerson | null>)
    : {};
  const compsMap: Record<string, MappedComp | null> = existsSync(COMPS_MAP_PATH)
    ? (JSON.parse(readFileSync(COMPS_MAP_PATH, "utf8")) as Record<string, MappedComp | null>)
    : {};

  const solves: FullSolveData[] = [];
  const seenIds = new Set<string>();
  for (const line of readFileSync(SOLVES_JSONL_PATH, "utf8").split(/\r?\n/)) {
    if (!line.trim()) continue;
    try {
      const s = JSON.parse(line) as FullSolveData;
      if (!seenIds.has(s.id)) {
        seenIds.add(s.id);
        solves.push(s);
      }
    } catch {
      // skip
    }
  }

  mkdirSync(OUT_DIR, { recursive: true });
  for (const f of readdirSync(OUT_DIR)) {
    if (f.endsWith(".sql")) rmSync(`${OUT_DIR}/${f}`);
  }

  // Batch 000: WCA Persons & Competitions
  const metaLines: string[] = ["-- Batch 000: WCA Persons & Competitions"];
  const seenWcaPersons = new Set<string>();
  for (const p of Object.values(personsMap)) {
    if (!p || seenWcaPersons.has(p.wca_id)) continue;
    seenWcaPersons.add(p.wca_id);
    metaLines.push(
      `INSERT OR REPLACE INTO wca_persons (id, wca_id, name, country_iso2, avatar_url) VALUES (${sqlStr(
        p.wca_id
      )}, ${sqlStr(p.wca_id)}, ${sqlStr(p.name)}, ${sqlStr(p.country_iso2)}, ${sqlStr(p.avatar_url)});`
    );
  }
  const seenWcaComps = new Set<string>();
  for (const c of Object.values(compsMap)) {
    if (!c || seenWcaComps.has(c.id)) continue;
    seenWcaComps.add(c.id);
    metaLines.push(
      `INSERT OR REPLACE INTO wca_competitions (id, name, country_iso2, city, start_date, end_date, is_wca) VALUES (${sqlStr(
        c.id
      )}, ${sqlStr(c.name)}, ${sqlStr(c.country_iso2)}, ${sqlStr(c.city)}, ${sqlStr(
        c.start_date
      )}, ${sqlStr(c.end_date)}, 1);`
    );
  }
  writeFileSync(`${OUT_DIR}/batch-000-wca.sql`, metaLines.join("\n") + "\n", "utf8");

  // Solve batches
  let batchNum = 1;
  let totalAlgs = 0;
  for (let i = 0; i < solves.length; i += batchSize) {
    const chunk = solves.slice(i, i + batchSize);
    const lines: string[] = [`-- Batch ${String(batchNum).padStart(3, "0")}: solves ${i + 1}..${i + chunk.length}`];

    for (const s of chunk) {
      const person = personsMap[s.solver_name.trim()] ?? null;
      const comp = s.competition_name ? compsMap[s.competition_name.trim()] ?? null : null;

      lines.push(
        `INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_id, competition_name, source) VALUES (${sqlStr(
          s.event
        )}, ${sqlStr(s.scramble_text)}, ${sqlStr(s.canonical_hash)}, ${sqlStr(
          comp?.id ?? null
        )}, ${sqlStr(comp?.name ?? s.competition_name)}, 'reconz');`
      );

      // Update scramble competition_id if it was previously NULL and we now mapped it
      if (comp?.id) {
        lines.push(
          `UPDATE scrambles SET competition_id = ${sqlStr(comp.id)}, competition_name = ${sqlStr(
            comp.name
          )} WHERE event = ${sqlStr(s.event)} AND canonical_hash = ${sqlStr(
            s.canonical_hash
          )} AND competition_id IS NULL;`
        );
      }

      lines.push(
        `INSERT INTO solves (source, source_id, source_url, scramble_id, event, solver_name, solver_wca_id, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_id, competition_name, reconstructor, video_url, tags, reconstruction_raw, stm, etm, tps, stats_json) VALUES ('reconz', ${sqlStr(
          s.id
        )}, ${sqlStr(s.source_url)}, (SELECT id FROM scrambles WHERE event = ${sqlStr(
          s.event
        )} AND canonical_hash = ${sqlStr(s.canonical_hash)}), ${sqlStr(s.event)}, ${sqlStr(
          s.solver_name
        )}, ${sqlStr(person?.wca_id ?? null)}, ${s.time_centis ?? "NULL"}, ${sqlStr(
          s.time_display
        )}, ${s.is_dnf}, ${s.is_plus2}, ${sqlStr(s.method)}, ${sqlStr(s.solve_date)}, ${sqlStr(
          comp?.id ?? null
        )}, ${sqlStr(comp?.name ?? s.competition_name)}, ${sqlStr(s.reconstructor)}, ${sqlStr(
          s.video_url
        )}, ${sqlStr(JSON.stringify(s.tags))}, ${sqlStr(s.reconstruction_raw)}, ${s.stm}, ${
          s.etm
        }, ${s.tps ?? "NULL"}, ${sqlStr(
          s.stats_json ? JSON.stringify(s.stats_json) : null
        )}) ON CONFLICT(source, source_id) DO UPDATE SET solver_wca_id = excluded.solver_wca_id, competition_id = excluded.competition_id, video_url = excluded.video_url, stats_json = excluded.stats_json;`
      );

      for (const alg of s.detected_algs) {
        totalAlgs++;
        lines.push(
          `INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, solver_wca_id, event) SELECT s.id, ${sqlStr(
            alg.category
          )}, ${sqlStr(alg.caseName)}, ${sqlStr(alg.rawAlg)}, ${sqlStr(
            alg.normalizedAlg
          )}, ${sqlStr(alg.preAuf || null)}, ${sqlStr(alg.postAuf || null)}, ${
            alg.moveCount
          }, ${sqlStr(s.solver_name)}, ${sqlStr(person?.wca_id ?? null)}, ${sqlStr(
            s.event
          )} FROM solves s WHERE s.source = 'reconz' AND s.source_id = ${sqlStr(
            s.id
          )} AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = ${sqlStr(
            alg.category
          )} AND a.raw_alg = ${sqlStr(alg.rawAlg)});`
        );
      }
    }

    const fileName = `${OUT_DIR}/batch-${String(batchNum).padStart(3, "0")}.sql`;
    writeFileSync(fileName, lines.join("\n") + "\n", "utf8");
    batchNum++;
  }

  console.log(
    `Generated ${batchNum} SQL files in ${OUT_DIR} (${solves.length} solves, ${totalAlgs} algs, ${seenWcaPersons.size} WCA persons, ${seenWcaComps.size} WCA comps)`
  );
}

main();
