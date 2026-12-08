/**
 * Full, resumable, polite crawler for reco.nz reconstructions.
 *
 * Stage 1: Crawls all /solve/index?page=N pages -> data/raw/reconz-index.json
 * Stage 2: Crawls every /solve/:id page (resumable, skips already fetched IDs) -> data/raw/reconz-solves.jsonl
 *
 * Usage:
 *   pnpm exec tsx scripts/import-reconz-full.ts [--concurrency=8] [--max-solves=0]
 */

import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import {
  computeScrambleHash,
  normalizeScrambleText,
  parseReconstruction,
  parseTimeToCentis,
} from "../src/shared/cubing/parser";

export interface IndexRow {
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

export interface FullSolveData {
  id: string;
  source_url: string;
  event: string;
  time_display: string;
  time_centis: number | null;
  is_dnf: number;
  is_plus2: number;
  solver_name: string;
  method: string | null;
  solve_date: string | null;
  competition_name: string | null;
  reconstructor: string | null;
  tags: string[];
  video_url: string | null;
  scramble_text: string;
  canonical_hash: string;
  reconstruction_raw: string;
  stm: number;
  etm: number;
  tps: number | null;
  stats_json: Record<string, Record<string, string>> | null;
  detected_algs: Array<{
    category: string;
    caseName: string;
    rawAlg: string;
    normalizedAlg: string;
    preAuf: string;
    postAuf: string;
    moveCount: number;
  }>;
}

const INDEX_PATH = "data/raw/reconz-index.json";
const SOLVES_JSONL_PATH = "data/raw/reconz-solves.jsonl";
const USER_AGENT = "recube-archive/0.2 (open-source speedcubing reconstruction archive; https://github.com/warapolj/recube)";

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

function normalizeEventName(ev: string): string {
  const lower = ev.toLowerCase().trim();
  if (lower === "oh" || lower === "3x3 oh") return "3x3oh";
  if (lower === "bld" || lower === "3bld" || lower === "3x3 bld") return "3x3bld";
  if (lower === "pyraminx") return "pyram";
  if (lower === "square-1") return "sq1";
  return lower || "3x3";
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

function parseStatsTable(html: string): Record<string, Record<string, string>> | null {
  const tableMatch = html.match(/<table[^>]*id=['"]solvestats['"][^>]*>([\s\S]*?)<\/table>/i);
  if (!tableMatch) return null;

  const trs = Array.from(tableMatch[1].matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)).map((m) => m[1]);
  if (trs.length < 2) return null;

  const headers = Array.from(trs[0].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi)).map((m) =>
    decodeHtml(m[1].replace(/<[^>]+>/g, "")).toLowerCase()
  );
  if (headers.length < 2) return null;

  const stats: Record<string, Record<string, string>> = {};
  for (let r = 1; r < trs.length; r++) {
    const cells = Array.from(trs[r].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi)).map((m) =>
      decodeHtml(m[1].replace(/<[^>]+>/g, ""))
    );
    if (cells.length < 2) continue;
    const metric = cells[0].toLowerCase();
    for (let c = 1; c < Math.min(cells.length, headers.length); c++) {
      const colName = headers[c];
      if (!colName) continue;
      if (!stats[colName]) stats[colName] = {};
      if (cells[c]) stats[colName][metric] = cells[c];
    }
  }

  return Object.keys(stats).length > 0 ? stats : null;
}

function parseSolvePage(html: string): {
  scramble: string;
  reconstruction: string;
  videoUrl: string | null;
  stats: Record<string, Record<string, string>> | null;
} | null {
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

  const iframeMatch = html.match(/<iframe[^>]+src=["'](https?:\/\/[^"']+)["']/i);
  const videoUrl = iframeMatch ? iframeMatch[1] : null;
  const stats = parseStatsTable(html);

  return { scramble, reconstruction, videoUrl, stats };
}

async function fetchWithRetry(url: string, retries = 3): Promise<string | null> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      const res = await fetch(url, {
        headers: { "User-Agent": USER_AGENT },
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch {
      if (attempt === retries) return null;
      await new Promise((r) => setTimeout(r, 400 * attempt));
    }
  }
  return null;
}

async function crawlIndex(refreshIndex: boolean): Promise<IndexRow[]> {
  if (!refreshIndex && existsSync(INDEX_PATH)) {
    const cached = JSON.parse(readFileSync(INDEX_PATH, "utf8")) as IndexRow[];
    console.log(`Loaded ${cached.length} rows from cached ${INDEX_PATH}`);
    return cached;
  }

  console.log("Stage 1: Crawling all reco.nz index pages...");
  const allRows: IndexRow[] = [];
  const seen = new Set<string>();
  let page = 1;
  let consecutiveEmpty = 0;

  while (consecutiveEmpty < 2) {
    // Fetch in small parallel batches of 5 index pages
    const batchPages = [page, page + 1, page + 2, page + 3, page + 4];
    const results = await Promise.all(
      batchPages.map(async (p) => {
        const url = p === 1 ? "https://reco.nz/solve/index" : `https://reco.nz/solve/index?page=${p}`;
        const html = await fetchWithRetry(url);
        return { p, rows: html ? parseIndexRows(html) : [] };
      })
    );

    let batchFound = 0;
    for (const { rows } of results) {
      for (const r of rows) {
        if (!seen.has(r.id)) {
          seen.add(r.id);
          allRows.push(r);
          batchFound++;
        }
      }
    }

    if (batchFound === 0) {
      consecutiveEmpty++;
    } else {
      consecutiveEmpty = 0;
      console.log(`  Indexed up to page ${page + 4} -> ${allRows.length} total solves`);
    }

    page += 5;
    await new Promise((r) => setTimeout(r, 150));
  }

  mkdirSync("data/raw", { recursive: true });
  writeFileSync(INDEX_PATH, JSON.stringify(allRows, null, 2), "utf8");
  console.log(`Saved ${allRows.length} index rows to ${INDEX_PATH}`);
  return allRows;
}

async function main() {
  const args = process.argv.slice(2);
  const concurrency = parseInt(args.find((a) => a.startsWith("--concurrency="))?.split("=")[1] ?? "10", 10);
  const maxSolves = parseInt(args.find((a) => a.startsWith("--max-solves="))?.split("=")[1] ?? "0", 10);
  const refreshIndex = args.includes("--refresh-index");

  mkdirSync("data/raw", { recursive: true });
  const indexRows = await crawlIndex(refreshIndex);

  // Load already-crawled solve IDs for resumability
  const doneIds = new Set<string>();
  if (existsSync(SOLVES_JSONL_PATH)) {
    const lines = readFileSync(SOLVES_JSONL_PATH, "utf8").split(/\r?\n/);
    for (const line of lines) {
      if (!line.trim()) continue;
      try {
        const obj = JSON.parse(line) as { id?: string };
        if (obj.id) doneIds.add(obj.id);
      } catch {
        // skip malformed line
      }
    }
  }

  const remaining = indexRows.filter((r) => !doneIds.has(r.id));
  const queue = maxSolves > 0 ? remaining.slice(0, maxSolves) : remaining;
  console.log(
    `Stage 2: ${doneIds.size} already crawled, ${queue.length} to fetch (concurrency=${concurrency})...`
  );

  let cursor = 0;
  let fetched = 0;
  let skipped = 0;
  const startTs = Date.now();

  async function worker() {
    while (true) {
      const idx = cursor++;
      if (idx >= queue.length) break;
      const row = queue[idx];
      const url = `https://reco.nz/solve/${row.id}`;
      const html = await fetchWithRetry(url);
      if (!html) {
        skipped++;
        continue;
      }
      const pageData = parseSolvePage(html);
      if (!pageData) {
        skipped++;
        continue;
      }

      const event = normalizeEventName(row.event);
      const hash = computeScrambleHash(event, pageData.scramble);
      const parsedRecon = parseReconstruction(pageData.reconstruction, event);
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

      const record: FullSolveData = {
        id: row.id,
        source_url: url,
        event,
        time_display: timeInfo.display,
        time_centis: timeInfo.centis,
        is_dnf: timeInfo.isDnf ? 1 : 0,
        is_plus2: timeInfo.isPlus2 ? 1 : 0,
        solver_name: row.solver,
        method: row.method || null,
        solve_date: row.date || null,
        competition_name: row.competition || null,
        reconstructor: row.reconstructor || null,
        tags,
        video_url: pageData.videoUrl,
        scramble_text: pageData.scramble,
        canonical_hash: hash,
        reconstruction_raw: pageData.reconstruction,
        stm,
        etm: parsedRecon.totalEtm,
        tps,
        stats_json: pageData.stats,
        detected_algs: parsedRecon.detectedAlgs,
      };

      appendFileSync(SOLVES_JSONL_PATH, JSON.stringify(record) + "\n", "utf8");
      fetched++;

      if (fetched % 250 === 0 || fetched === queue.length) {
        const elapsed = ((Date.now() - startTs) / 1000).toFixed(1);
        const rate = (fetched / Math.max(0.1, (Date.now() - startTs) / 1000)).toFixed(1);
        console.log(
          `  Progress: ${doneIds.size + fetched}/${indexRows.length} (+${fetched} new, ${skipped} skipped) | ${rate} solves/s | ${elapsed}s`
        );
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  console.log(`\nCrawl complete! Total new=${fetched}, skipped=${skipped}, file=${SOLVES_JSONL_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
