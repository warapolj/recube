/**
 * Importer for official WCA competition scrambles from WCA_export_Scrambles.tsv.
 * Download the official WCA Results Export from:
 *   https://www.worldcubeassociation.org/export/results
 *
 * Usage:
 *   pnpm import:wca -- --file=WCA_export_Scrambles.tsv --event=333 --comp=WC2025 --out=data/wca-scrambles.sql
 *   pnpm exec wrangler d1 execute recube-db --local --file=data/wca-scrambles.sql
 */

import { createReadStream, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { createInterface } from "node:readline";
import { computeScrambleHash, normalizeScrambleText } from "../src/shared/cubing/parser";

const WCA_EVENT_MAP: Record<string, string> = {
  "333": "3x3",
  "222": "2x2",
  "444": "4x4",
  "555": "5x5",
  "333oh": "3x3oh",
  "333bf": "3x3bld",
  pyram: "pyram",
  skewb: "skewb",
  sq1: "sq1",
  minx: "megaminx",
};

function sqlStr(val: string | null | undefined): string {
  if (val === null || val === undefined) return "NULL";
  return `'${val.replace(/'/g, "''")}'`;
}

async function main() {
  const args = process.argv.slice(2);
  const fileArg = args.find((a) => a.startsWith("--file="))?.split("=")[1];
  const eventFilter = args.find((a) => a.startsWith("--event="))?.split("=")[1] ?? "333";
  const compFilter = args.find((a) => a.startsWith("--comp="))?.split("=")[1] ?? "";
  const limit = parseInt(args.find((a) => a.startsWith("--limit="))?.split("=")[1] ?? "1000", 10);
  const outPath = args.find((a) => a.startsWith("--out="))?.split("=")[1] ?? "data/wca-scrambles.sql";

  if (!fileArg) {
    console.error("Usage: pnpm import:wca -- --file=/path/to/WCA_export_Scrambles.tsv [--event=333] [--comp=WC2025] [--limit=1000]");
    process.exit(1);
  }

  const rl = createInterface({ input: createReadStream(fileArg), crlfDelay: Infinity });
  const sqlLines: string[] = [
    "-- Auto-generated from WCA_export_Scrambles.tsv by scripts/import-wca-scrambles.ts",
    "",
  ];

  let header: string[] = [];
  let count = 0;

  for await (const line of rl) {
    if (!header.length) {
      header = line.split("\t");
      continue;
    }
    if (count >= limit) break;

    const cols = line.split("\t");
    const row = Object.fromEntries(header.map((h, i) => [h, cols[i] ?? ""]));

    if (eventFilter && row.eventId !== eventFilter) continue;
    if (compFilter && !row.competitionId.toLowerCase().includes(compFilter.toLowerCase())) continue;

    const mappedEvent = WCA_EVENT_MAP[row.eventId] ?? row.eventId;
    const scrambleText = normalizeScrambleText(row.scramble.replace(/\|/g, " "));
    const hash = computeScrambleHash(mappedEvent, scrambleText);

    sqlLines.push(
      `INSERT OR IGNORE INTO scrambles (event, scramble_text, canonical_hash, competition_id, competition_name, round_name, group_id, is_extra, scramble_num, source) VALUES (${sqlStr(
        mappedEvent
      )}, ${sqlStr(scrambleText)}, ${sqlStr(hash)}, ${sqlStr(row.competitionId)}, ${sqlStr(
        row.competitionId
      )}, ${sqlStr(row.roundTypeId)}, ${sqlStr(row.groupId)}, ${
        row.isExtra === "1" ? 1 : 0
      }, ${parseInt(row.scrambleNum, 10) || "NULL"}, 'wca');`
    );
    count++;
  }

  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, sqlLines.join("\n") + "\n", "utf8");
  console.log(`Wrote ${count} WCA scrambles to ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
