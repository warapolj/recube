/**
 * Polite importer for historical speedcubing reconstructions from reco.nz.
 * Usage:
 *   pnpm import:reconz -- --limit=25 --out=data/reconz-seed.sql
 *   pnpm exec wrangler d1 execute recube-db --local --file=data/reconz-seed.sql
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import {
  computeScrambleHash,
  normalizeScrambleText,
  parseReconstruction,
  parseTimeToCentis,
} from "../src/shared/cubing/parser";

interface IndexRow {
  id: string;
  event: string;
  time: string;
  solver: string;
  method: string;
  date: string;
  competition: string;
  tags: string;
  stm: string;
  tps: string;
  reconstructor: string;
}

function decodeHtml(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0*39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .trim();
}

function sqlStr(val: string | null | undefined): string {
  if (val === null || val === undefined) return "NULL";
  return `'${val.replace(/'/g, "''")}'`;
}

function parseIndexRows(html: string): IndexRow[] {
  const rows: IndexRow[] = [];
  const rowRegex = /<tr class=['"]solve-row['"] data-id=['"](\d+)['"]>(.*?)<\/tr>/gs;
  let match: RegExpExecArray | null;
  while ((match = rowRegex.exec(html)) !== null) {
    const cells = Array.from(match[2].matchAll(/<td>(.*?)<\/td>/gs)).map((m) =>
      decodeHtml(m[1].replace(/<[^>]+>/g, ""))
    );
    if (cells.length >= 11) {
      rows.push({
        id: cells[0],
        event: cells[1] || "3x3",
        time: cells[2] || "DNF",
        solver: cells[3] || "Unknown",
        method: cells[4] || "",
        date: cells[5] || "",
        competition: cells[6] || "",
        tags: cells[7] || "",
        stm: cells[8] || "",
        tps: cells[9] || "",
        reconstructor: cells[10] || "",
      });
    }
  }
  return rows;
}

function parseSolvePage(html: string): { scramble: string; reconstruction: string } | null {
  const divMatch = html.match(/<div id=["']reconstruction["']>([\s\S]*?)<\/div>/i);
  if (!divMatch) return null;

  const rawLines = divMatch[1]
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .split(/\r?\n/)
    .map((l) => decodeHtml(l))
    .filter((l) => l.length > 0);

  if (rawLines.length < 2) return null;
  const scramble = normalizeScrambleText(rawLines[0]);
  const reconstruction = rawLines.slice(1).join("\n");
  return { scramble, reconstruction };
}

async function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function normalizeEventName(ev: string): string {
  const lower = ev.toLowerCase().trim();
  if (lower === "oh") return "3x3oh";
  if (lower === "bld" || lower === "3bld") return "3x3bld";
  return lower || "3x3";
}

async function main() {
  const args = process.argv.slice(2);
  const limitArg = args.find((a) => a.startsWith("--limit="));
  const outArg = args.find((a) => a.startsWith("--out="));
  const pagesArg = args.find((a) => a.startsWith("--pages="));
  const limit = limitArg ? parseInt(limitArg.split("=")[1], 10) : 80;
  const pages = pagesArg ? parseInt(pagesArg.split("=")[1], 10) : Math.max(1, Math.ceil(limit / 50));
  const outPath = outArg ? outArg.split("=")[1] : "data/reconz-seed.sql";

  console.log(`Fetching reco.nz solve index (pages=${pages}, limit=${limit})...`);
  const allRows: IndexRow[] = [];
  const seenIds = new Set<string>();
  for (let p = 1; p <= pages; p++) {
    const pageUrl = p === 1 ? "https://reco.nz/solve/index" : `https://reco.nz/solve/index?page=${p}`;
    const indexRes = await fetch(pageUrl, {
      headers: { "User-Agent": "recube-importer/0.1 (community open-source archive)" },
    });
    if (!indexRes.ok) break;
    const indexHtml = await indexRes.text();
    const pageRows = parseIndexRows(indexHtml);
    if (pageRows.length === 0) break;
    for (const r of pageRows) {
      if (!seenIds.has(r.id)) {
        seenIds.add(r.id);
        allRows.push(r);
      }
    }
    if (allRows.length >= limit) break;
    await sleep(250);
  }
  const targetRows = allRows.slice(0, limit);
  console.log(`Collected ${allRows.length} rows; fetching ${targetRows.length} solve pages...`);

  const sqlLines: string[] = [
    "-- Auto-generated from reco.nz by scripts/import-reconz.ts",
    "-- Credit: reco.nz and individual community reconstructors",
    "",
  ];

  let imported = 0;
  for (const row of targetRows) {
    await sleep(250);
    const url = `https://reco.nz/solve/${row.id}`;
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "recube-importer/0.1 (community open-source archive)" },
      });
      if (!res.ok) {
        console.warn(`Skipping #${row.id}: HTTP ${res.status}`);
        continue;
      }
      const html = await res.text();
      const parsedPage = parseSolvePage(html);
      if (!parsedPage) {
        console.warn(`Skipping #${row.id}: could not parse reconstruction block`);
        continue;
      }

      const event = normalizeEventName(row.event);
      const hash = computeScrambleHash(event, parsedPage.scramble);
      const parsedRecon = parseReconstruction(parsedPage.reconstruction, event);
      const timeInfo = parseTimeToCentis(row.time);
      const stm = parseInt(row.stm, 10) || parsedRecon.totalStm;
      const tps =
        parseFloat(row.tps) ||
        (timeInfo.centis && timeInfo.centis > 0 && stm > 0
          ? Number(((stm / timeInfo.centis) * 100).toFixed(2))
          : null);
      const tags = row.tags
        ? row.tags
            .replace(/[\[\]]/g, " ")
            .split(/\s+/)
            .filter(Boolean)
        : [];

      // 1. Upsert scramble
      sqlLines.push(
        `INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_name, source) VALUES (${sqlStr(
          event
        )}, ${sqlStr(parsedPage.scramble)}, ${sqlStr(hash)}, ${sqlStr(
          row.competition || null
        )}, 'reconz');`
      );

      // 2. Insert solve
      sqlLines.push(
        `INSERT OR IGNORE INTO solves (source, source_id, source_url, scramble_id, event, solver_name, time_centis, time_display, is_dnf, is_plus2, method, solve_date, competition_name, reconstructor, tags, reconstruction_raw, stm, etm, tps) VALUES ('reconz', ${sqlStr(
          row.id
        )}, ${sqlStr(url)}, (SELECT id FROM scrambles WHERE event = ${sqlStr(
          event
        )} AND canonical_hash = ${sqlStr(hash)}), ${sqlStr(event)}, ${sqlStr(row.solver)}, ${
          timeInfo.centis ?? "NULL"
        }, ${sqlStr(timeInfo.display)}, ${timeInfo.isDnf ? 1 : 0}, ${
          timeInfo.isPlus2 ? 1 : 0
        }, ${sqlStr(row.method || null)}, ${sqlStr(row.date || null)}, ${sqlStr(
          row.competition || null
        )}, ${sqlStr(row.reconstructor || null)}, ${sqlStr(JSON.stringify(tags))}, ${sqlStr(
          parsedPage.reconstruction
        )}, ${stm}, ${parsedRecon.totalEtm}, ${tps ?? "NULL"});`
      );

      // 3. Insert extracted algs
      for (const alg of parsedRecon.detectedAlgs) {
        sqlLines.push(
          `INSERT INTO alg_occurrences (solve_id, category, case_name, raw_alg, normalized_alg, pre_auf, post_auf, move_count, solver_name, event) SELECT s.id, ${sqlStr(
            alg.category
          )}, ${sqlStr(alg.caseName)}, ${sqlStr(alg.rawAlg)}, ${sqlStr(
            alg.normalizedAlg
          )}, ${sqlStr(alg.preAuf || null)}, ${sqlStr(alg.postAuf || null)}, ${
            alg.moveCount
          }, ${sqlStr(row.solver)}, ${sqlStr(
            event
          )} FROM solves s WHERE s.source = 'reconz' AND s.source_id = ${sqlStr(
            row.id
          )} AND NOT EXISTS (SELECT 1 FROM alg_occurrences a WHERE a.solve_id = s.id AND a.category = ${sqlStr(
            alg.category
          )} AND a.raw_alg = ${sqlStr(alg.rawAlg)});`
        );
      }

      imported++;
      console.log(
        `[${imported}/${targetRows.length}] #${row.id} ${row.solver} ${row.time} (${parsedRecon.detectedAlgs
          .map((a) => a.caseName)
          .join(", ") || "no LL alg"})`
      );
    } catch (err) {
      console.warn(`Error fetching #${row.id}:`, err);
    }
  }

  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, sqlLines.join("\n") + "\n", "utf8");
  console.log(`\nDone! Wrote ${imported} solves to ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
