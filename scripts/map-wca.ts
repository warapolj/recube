/**
 * Maps all unique solver names and competition names from data/raw/reconz-solves.jsonl
 * to official WCA Persons (WCA ID, country, avatar) and WCA Competitions (ID, country, city, dates)
 * using the official WCA API v0, with local JSON caching so it's resumable.
 *
 * Usage:
 *   pnpm exec tsx scripts/map-wca.ts [--concurrency=5]
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import type { FullSolveData } from "./import-reconz-full";

const SOLVES_JSONL_PATH = "data/raw/reconz-solves.jsonl";
const PERSONS_MAP_PATH = "data/raw/wca-persons-map.json";
const COMPS_MAP_PATH = "data/raw/wca-comps-map.json";
const WCA_API = "https://www.worldcubeassociation.org/api/v0";

export interface MappedPerson {
  wca_id: string;
  name: string;
  country_iso2: string | null;
  avatar_url: string | null;
}

export interface MappedComp {
  id: string;
  name: string;
  country_iso2: string | null;
  city: string | null;
  start_date: string | null;
  end_date: string | null;
}

function normalizeName(s: string): string {
  return s
    .replace(/\([^)]*\)/g, "") // strip native name in parens e.g. "Yiheng Wang (王艺衡)"
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchJson<T>(url: string, retries = 3): Promise<T | null> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { Accept: "application/json", "User-Agent": "recube-wca-mapper/0.1" },
      });
      if (res.status === 429) {
        await new Promise((r) => setTimeout(r, 1500 * attempt));
        continue;
      }
      if (!res.ok) return null;
      return (await res.json()) as T;
    } catch {
      await new Promise((r) => setTimeout(r, 500 * attempt));
    }
  }
  return null;
}

async function main() {
  if (!existsSync(SOLVES_JSONL_PATH)) {
    throw new Error(`Missing ${SOLVES_JSONL_PATH}. Run import-reconz-full.ts first.`);
  }
  mkdirSync("data/raw", { recursive: true });

  const args = process.argv.slice(2);
  const concurrency = parseInt(args.find((a) => a.startsWith("--concurrency="))?.split("=")[1] ?? "5", 10);

  const lines = readFileSync(SOLVES_JSONL_PATH, "utf8").split(/\r?\n/).filter(Boolean);
  const uniqueSolvers = new Set<string>();
  const uniqueComps = new Set<string>();

  for (const line of lines) {
    try {
      const s = JSON.parse(line) as FullSolveData;
      if (s.solver_name?.trim()) uniqueSolvers.add(s.solver_name.trim());
      if (s.competition_name?.trim()) uniqueComps.add(s.competition_name.trim());
    } catch {
      // skip
    }
  }

  console.log(`Found ${uniqueSolvers.size} unique solvers and ${uniqueComps.size} unique competitions.`);

  // --- 1. Map WCA Persons ---
  const personsMap: Record<string, MappedPerson | null> = existsSync(PERSONS_MAP_PATH)
    ? (JSON.parse(readFileSync(PERSONS_MAP_PATH, "utf8")) as Record<string, MappedPerson | null>)
    : {};

  const unmappedSolvers = Array.from(uniqueSolvers).filter((name) => !(name in personsMap));
  console.log(`Mapping ${unmappedSolvers.length} unmapped solvers to WCA Persons...`);

  let pIdx = 0;
  let pMatched = 0;
  async function personWorker() {
    while (true) {
      const i = pIdx++;
      if (i >= unmappedSolvers.length) break;
      const solver = unmappedSolvers[i];
      const normTarget = normalizeName(solver);

      const data = await fetchJson<{
        result?: Array<{
          wca_id?: string;
          name: string;
          country_iso2?: string;
          avatar?: { thumb_url?: string };
        }>;
      }>(`${WCA_API}/search/users?q=${encodeURIComponent(solver)}&persons_table=true`);

      const candidates = (data?.result ?? []).filter((u) => u.wca_id);
      const exact = candidates.find((u) => normalizeName(u.name) === normTarget);
      const chosen = exact ?? (candidates.length === 1 ? candidates[0] : null);

      if (chosen && chosen.wca_id) {
        personsMap[solver] = {
          wca_id: chosen.wca_id,
          name: chosen.name,
          country_iso2: chosen.country_iso2 ?? null,
          avatar_url: chosen.avatar?.thumb_url ?? null,
        };
        pMatched++;
      } else {
        personsMap[solver] = null;
      }

      if ((i + 1) % 50 === 0 || i + 1 === unmappedSolvers.length) {
        writeFileSync(PERSONS_MAP_PATH, JSON.stringify(personsMap, null, 2), "utf8");
        console.log(`  Solvers: ${i + 1}/${unmappedSolvers.length} (matched ${pMatched})`);
      }
      await new Promise((r) => setTimeout(r, 120));
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => personWorker()));
  writeFileSync(PERSONS_MAP_PATH, JSON.stringify(personsMap, null, 2), "utf8");

  // --- 2. Map WCA Competitions ---
  const compsMap: Record<string, MappedComp | null> = existsSync(COMPS_MAP_PATH)
    ? (JSON.parse(readFileSync(COMPS_MAP_PATH, "utf8")) as Record<string, MappedComp | null>)
    : {};

  const unmappedComps = Array.from(uniqueComps).filter((name) => !(name in compsMap));
  console.log(`Mapping ${unmappedComps.length} unmapped competitions to WCA Competitions...`);

  let cIdx = 0;
  let cMatched = 0;
  async function compWorker() {
    while (true) {
      const i = cIdx++;
      if (i >= unmappedComps.length) break;
      const compName = unmappedComps[i];
      const normTarget = normalizeName(compName);

      // Skip clearly non-WCA competitions
      if (/monkey league|unofficial|pb|home|at home|practice|twitch|youtube|weekly/i.test(compName)) {
        compsMap[compName] = null;
        continue;
      }

      const data = await fetchJson<
        Array<{
          id: string;
          name: string;
          country_iso2?: string;
          city?: string;
          start_date?: string;
          end_date?: string;
        }>
      >(`${WCA_API}/competitions?q=${encodeURIComponent(compName)}&per_page=5`);

      const exact = (data ?? []).find((c) => normalizeName(c.name) === normTarget);
      const chosen = exact ?? (data && data.length === 1 && normalizeName(data[0].name).includes(normTarget) ? data[0] : null);

      if (chosen) {
        compsMap[compName] = {
          id: chosen.id,
          name: chosen.name,
          country_iso2: chosen.country_iso2 ?? null,
          city: chosen.city ?? null,
          start_date: chosen.start_date ?? null,
          end_date: chosen.end_date ?? null,
        };
        cMatched++;
      } else {
        compsMap[compName] = null;
      }

      if ((i + 1) % 50 === 0 || i + 1 === unmappedComps.length) {
        writeFileSync(COMPS_MAP_PATH, JSON.stringify(compsMap, null, 2), "utf8");
        console.log(`  Competitions: ${i + 1}/${unmappedComps.length} (matched ${cMatched})`);
      }
      await new Promise((r) => setTimeout(r, 120));
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => compWorker()));
  writeFileSync(COMPS_MAP_PATH, JSON.stringify(compsMap, null, 2), "utf8");

  const totalMappedPersons = Object.values(personsMap).filter(Boolean).length;
  const totalMappedComps = Object.values(compsMap).filter(Boolean).length;
  console.log(
    `\nWCA mapping done! Persons matched: ${totalMappedPersons}/${Object.keys(personsMap).length}, Comps matched: ${totalMappedComps}/${Object.keys(compsMap).length}`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
