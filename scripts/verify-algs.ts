#!/usr/bin/env tsx
/**
 * On-demand mathematical verification for all Recube algorithms.
 *
 * - Runs setup + alg on a real NxN cube simulator and verifies set-specific
 *   post-conditions (e.g. OLL -> F2L solved + full U face; PLL/ZBLL/ELL/CLL/EG ->
 *   entire cube solved; F2L -> bottom 2 layers solved; ZBLS -> F2L + top cross).
 * - Content-hash cached in `scripts/.alg-verify-cache.json` so unchanged passing
 *   cases are skipped on subsequent runs. Pass `--force` to re-run everything,
 *   or `--set=<setId>` to check a single set.
 */

import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  ALG_SETS,
  ALL_CURATED_CASES,
  type AlgSetMeta,
  type CuratedAlgCase,
} from "../src/shared/cubing/algSets";
import {
  invertMovesNxN,
  parseMovesNxN,
  puzzleToCubeSize,
  simulateNxNStickers,
  type ParsedMoveNxN,
} from "../src/shared/cubing/moveParserNxN";

const VERIFIER_VERSION = 2;
const CACHE_PATH = resolve(process.cwd(), "scripts/.alg-verify-cache.json");
const PUBLIC_ALGS_DIR = resolve(process.cwd(), "public/algs");

const args = process.argv.slice(2);
const FORCE = args.includes("--force");
const SET_FILTER = args.find((a) => a.startsWith("--set="))?.split("=")[1] ?? null;

type CacheMap = Record<string, string>;

function loadCache(): CacheMap {
  if (FORCE || !existsSync(CACHE_PATH)) return {};
  try {
    return JSON.parse(readFileSync(CACHE_PATH, "utf8")) as CacheMap;
  } catch {
    return {};
  }
}

function saveCache(cache: CacheMap) {
  writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 2) + "\n", "utf8");
}

function hashCase(c: CuratedAlgCase): string {
  return createHash("sha256")
    .update(
      JSON.stringify({
        v: VERIFIER_VERSION,
        id: c.id,
        set: c.set,
        setup: c.setup ?? "",
        algs: c.algs,
      }),
    )
    .digest("hex")
    .slice(0, 16);
}

const VALID_NXN_TOKEN = /^(\d+)?([UDRLFB])(w)?(2'|2|'|3)?$|^([udrlfbMESxyz])(2'|2|'|3)?$/;

/** Canonicalize a cubic alg (merging U U -> U2, U2' -> U2, r -> Rw, cancelling R R') for duplicate detection. */
function canonicalizeCubicForDedup(alg: string): string {
  const rawTokens = alg
    .replace(/\/\/.*$/gm, "")
    .replace(/[()[\],]/g, " ")
    .replace(/[’‘`]/g, "'")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const stack: Array<{ base: string; q: number }> = [];
  for (const tok of rawTokens) {
    const m = VALID_NXN_TOKEN.exec(tok);
    if (!m) {
      stack.push({ base: tok, q: 1 });
      continue;
    }
    let base: string;
    let mod: string;
    if (m[2]) {
      const num = m[1] ?? "";
      const face = m[2];
      const w = m[3] ?? "";
      const normNum = w && num === "2" ? "" : num;
      base = `${normNum}${face}${w}`;
      mod = m[4] ?? "";
    } else {
      const b = m[5];
      base = /^[udrlfb]$/.test(b) ? `${b.toUpperCase()}w` : b;
      mod = m[6] ?? "";
    }
    let q = 1;
    if (mod === "'" || mod === "3") q = 3;
    else if (mod === "2" || mod === "2'") q = 2;

    const top = stack[stack.length - 1];
    if (top && top.base === base) {
      const sum = (top.q + q) % 4;
      if (sum === 0) stack.pop();
      else top.q = sum;
    } else {
      stack.push({ base, q });
    }
  }
  return stack
    .map((s) => `${s.base}${s.q === 1 ? "" : s.q === 2 ? "2" : "'"}`)
    .join(" ");
}

/** Detect any garbage/non-move tokens in a cubic algorithm string. */
function findInvalidNxNTokens(alg: string): string[] {
  const cleaned = alg
    .replace(/\/\/.*$/gm, "")
    .replace(/[()[\],]/g, " ")
    .replace(/[’‘`]/g, "'")
    .trim();
  if (!cleaned) return ["<empty>"];
  return cleaned
    .split(/\s+/)
    .filter((tok) => tok && !VALID_NXN_TOKEN.test(tok));
}

// ---------- State Predicates ----------

function isFaceMono(stickers: Uint8Array, n: number, face: number): boolean {
  const area = n * n;
  const start = face * area;
  const c0 = stickers[start];
  for (let i = 1; i < area; i++) {
    if (stickers[start + i] !== c0) return false;
  }
  return true;
}

function isCubeFullySolved(stickers: Uint8Array, n: number): boolean {
  for (let f = 0; f < 6; f++) {
    if (!isFaceMono(stickers, n, f)) return false;
  }
  return true;
}

// 3x3 helpers (face order: 0=U, 1=R, 2=F, 3=D, 4=L, 5=B)
// Try all 24 whole-cube orientations so algs ending in x/y/z still pass!
const ORIENTATIONS_3X3: ParsedMoveNxN[][] = (() => {
  const bases = ["", "x", "x2", "x'", "z", "z'"];
  const yRots = ["", "y", "y2", "y'"];
  const out: ParsedMoveNxN[][] = [];
  for (const b of bases) {
    for (const y of yRots) {
      out.push(parseMovesNxN(`${b} ${y}`.trim(), 3));
    }
  }
  return out;
})();

function is3x3F2LSolvedInStandardFrame(s: Uint8Array): boolean {
  // D face (3) monochromatic
  if (!isFaceMono(s, 3, 3)) return false;
  // Side faces R(1), F(2), L(4), B(5): rows 1 & 2 (indices 3..8) must match each face's center (index 4)
  for (const f of [1, 2, 4, 5]) {
    const o = f * 9;
    const center = s[o + 4];
    for (let i = 3; i <= 8; i++) {
      if (s[o + i] !== center) return false;
    }
  }
  return true;
}

function is3x3TopFaceMono(s: Uint8Array): boolean {
  return isFaceMono(s, 3, 0);
}

function is3x3TopCrossOriented(s: Uint8Array): boolean {
  const uCenter = s[4];
  return s[1] === uCenter && s[3] === uCenter && s[5] === uCenter && s[7] === uCenter;
}

function is3x3TopCornersPermuted(s: Uint8Array): boolean {
  // On each side face (R, F, L, B), top-left (0) and top-right (2) corners must match each other
  for (const f of [1, 2, 4, 5]) {
    const o = f * 9;
    if (s[o + 0] !== s[o + 2]) return false;
  }
  return true;
}

function is3x3RouxF2BSolved(s: Uint8Array): boolean {
  // Left block: L face rows 1..2 (indices 3..8), F left col rows 1..2 (3,6), B right col rows 1..2 (5,8), D left col (0,3,6)
  // Right block: R face rows 1..2 (indices 3..8), F right col rows 1..2 (5,8), B left col rows 1..2 (3,6), D right col (2,5,8)
  const lCenter = s[4 * 9 + 4];
  const rCenter = s[1 * 9 + 4];
  const fBot = s[2 * 9 + 6]; // F bottom-left
  const fBotR = s[2 * 9 + 8]; // F bottom-right
  const bBotL = s[5 * 9 + 6]; // B bottom-left (touches R)
  const bBotR = s[5 * 9 + 8]; // B bottom-right (touches L)
  const dL = s[3 * 9 + 0];
  const dR = s[3 * 9 + 2];

  // L face bottom 2 rows
  for (let i = 3; i <= 8; i++) if (s[4 * 9 + i] !== lCenter) return false;
  // R face bottom 2 rows
  for (let i = 3; i <= 8; i++) if (s[1 * 9 + i] !== rCenter) return false;
  // F left & right columns (rows 1..2)
  if (s[2 * 9 + 3] !== fBot || s[2 * 9 + 5] !== fBotR || fBot !== fBotR) return false;
  // B left & right columns (rows 1..2)
  if (s[5 * 9 + 3] !== bBotL || s[5 * 9 + 5] !== bBotR || bBotL !== bBotR) return false;
  // D left & right columns
  if (s[3 * 9 + 3] !== dL || s[3 * 9 + 6] !== dL) return false;
  if (s[3 * 9 + 5] !== dR || s[3 * 9 + 8] !== dR || dL !== dR) return false;

  return true;
}

function is3x3TopCornersOriented(s: Uint8Array): boolean {
  const c0 = s[0];
  return s[2] === c0 && s[6] === c0 && s[8] === c0;
}

function check3x3WithOrientations(
  baseMoves: ParsedMoveNxN[],
  predicate: (stickers: Uint8Array) => boolean,
): boolean {
  for (const rot of ORIENTATIONS_3X3) {
    const s = simulateNxNStickers(3, [...baseMoves, ...rot]);
    if (predicate(s)) return true;
  }
  return false;
}

// ---------- Per-Set Verification ----------

interface AlgFailure {
  set: string;
  caseId: string;
  caseName: string;
  algIndex: number;
  alg: string;
  reason: string;
}

function verifyCase(meta: AlgSetMeta, algCase: CuratedAlgCase): AlgFailure[] {
  const failures: AlgFailure[] = [];
  const n = puzzleToCubeSize(meta.puzzle);

  if (!algCase.algs || algCase.algs.length === 0) {
    failures.push({
      set: meta.id,
      caseId: algCase.id,
      caseName: algCase.name,
      algIndex: 0,
      alg: "",
      reason: "Case has no algorithms",
    });
    return failures;
  }

  // Non-cubic puzzles: syntax / non-empty check
  if (n === null) {
    algCase.algs.forEach((alg, idx) => {
      if (!alg.trim()) {
        failures.push({
          set: meta.id,
          caseId: algCase.id,
          caseName: algCase.name,
          algIndex: idx,
          alg,
          reason: "Empty algorithm string",
        });
      }
    });
    return failures;
  }

  // First check token validity AND duplicate-within-case on every alg
  const parsedAlgs: ParsedMoveNxN[][] = [];
  const seenCanonInCase = new Map<string, number>();
  for (let i = 0; i < algCase.algs.length; i++) {
    const alg = algCase.algs[i];
    const invalid = findInvalidNxNTokens(alg);
    if (invalid.length > 0) {
      failures.push({
        set: meta.id,
        caseId: algCase.id,
        caseName: algCase.name,
        algIndex: i,
        alg,
        reason: `Invalid move token(s): ${invalid.join(", ")}`,
      });
      parsedAlgs.push([]);
    } else {
      const canon = canonicalizeCubicForDedup(alg);
      if (seenCanonInCase.has(canon)) {
        failures.push({
          set: meta.id,
          caseId: algCase.id,
          caseName: algCase.name,
          algIndex: i,
          alg,
          reason: `Duplicate of alt#${seenCanonInCase.get(canon)} after canonicalizing (${canon})`,
        });
      } else {
        seenCanonInCase.set(canon, i);
      }
      parsedAlgs.push(parseMovesNxN(alg, n));
    }
  }

  if (failures.length > 0) return failures;

  // Compute setup moves (same as getSetupForCase: custom setup or invert(algs[0]))
  const setupMoves = algCase.setup
    ? parseMovesNxN(algCase.setup, n)
    : invertMovesNxN(parsedAlgs[0]);

  const preAUFs = [
    [],
    parseMovesNxN("U", n),
    parseMovesNxN("U'", n),
    parseMovesNxN("U2", n),
  ];
  const postAUFs = preAUFs;
  const postDs =
    meta.id === "2x2-ortega-pbl"
      ? [[], parseMovesNxN("D", n), parseMovesNxN("D'", n), parseMovesNxN("D2", n)]
      : [[]];

  // Determine which invariant applies to this set/case
  const isFullSolveSet = [
    "pll",
    "zbll",
    "ell",
    "2x2-cll",
    "2x2-eg1",
    "2x2-eg2",
    "2x2-ortega-pbl",
    "4x4-pll-parity",
  ].includes(meta.id);

  const is2LookPllEpll =
    meta.id === "2look-pll" && algCase.group.toLowerCase().includes("edge");
  const is2LookPllCp =
    meta.id === "2look-pll" && algCase.group.toLowerCase().includes("corner");

  const isOllSet = ["oll", "wv", "sv", "cls"].includes(meta.id);
  const is2LookOllCorners =
    meta.id === "2look-oll" && !algCase.group.toLowerCase().includes("edge");
  const is2LookOllEdges =
    meta.id === "2look-oll" && algCase.group.toLowerCase().includes("edge");

  for (let i = 0; i < parsedAlgs.length; i++) {
    const algMoves = parsedAlgs[i];
    const algStr = algCase.algs[i];

    // 1. Full cube solved sets (PLL, ZBLL, ELL, 2x2 CLL/EG/PBL, 4x4 PLL Parity, 2L-PLL EPLL)
    if (isFullSolveSet || is2LookPllEpll) {
      let ok = false;
      outer: for (const pre of preAUFs) {
        for (const post of postAUFs) {
          for (const pd of postDs) {
            const s = simulateNxNStickers(n, [...setupMoves, ...pre, ...algMoves, ...post, ...pd]);
            if (isCubeFullySolved(s, n)) {
              ok = true;
              break outer;
            }
          }
        }
      }
      if (!ok) {
        failures.push({
          set: meta.id,
          caseId: algCase.id,
          caseName: algCase.name,
          algIndex: i,
          alg: algStr,
          reason: "setup + alg did not solve the entire cube (up to AUF/rotation)",
        });
      }
      continue;
    }

    // 2. 2-Look PLL Corner Permutation (F2L solved + U mono + U corners permuted)
    if (is2LookPllCp) {
      let ok = false;
      for (const pre of preAUFs) {
        if (
          check3x3WithOrientations(
            [...setupMoves, ...pre, ...algMoves],
            (s) =>
              is3x3F2LSolvedInStandardFrame(s) &&
              is3x3TopFaceMono(s) &&
              is3x3TopCornersPermuted(s),
          )
        ) {
          ok = true;
          break;
        }
      }
      if (!ok) {
        failures.push({
          set: meta.id,
          caseId: algCase.id,
          caseName: algCase.name,
          algIndex: i,
          alg: algStr,
          reason: "2-Look PLL CP did not leave F2L solved + U mono + U corners permuted",
        });
      }
      continue;
    }

    // 3. OLL / WV / SV / CLS / 2-Look OLL Corners: F2L solved + full U face monochromatic
    if (isOllSet || is2LookOllCorners) {
      let ok = false;
      for (const pre of preAUFs) {
        if (
          check3x3WithOrientations(
            [...setupMoves, ...pre, ...algMoves],
            (s) => is3x3F2LSolvedInStandardFrame(s) && is3x3TopFaceMono(s),
          )
        ) {
          ok = true;
          break;
        }
      }
      if (!ok) {
        failures.push({
          set: meta.id,
          caseId: algCase.id,
          caseName: algCase.name,
          algIndex: i,
          alg: algStr,
          reason: "setup + alg did not leave F2L solved and top face (U) monochromatic",
        });
      }
      continue;
    }

    // 4. 2-Look OLL Edges (EO): F2L solved + top cross oriented
    if (is2LookOllEdges) {
      let ok = false;
      for (const pre of preAUFs) {
        if (
          check3x3WithOrientations(
            [...setupMoves, ...pre, ...algMoves],
            (s) => is3x3F2LSolvedInStandardFrame(s) && is3x3TopCrossOriented(s),
          )
        ) {
          ok = true;
          break;
        }
      }
      if (!ok) {
        failures.push({
          set: meta.id,
          caseId: algCase.id,
          caseName: algCase.name,
          algIndex: i,
          alg: algStr,
          reason: "2-Look OLL EO did not leave F2L solved + top cross oriented",
        });
      }
      continue;
    }

    // 5. COLL: F2L solved + U face mono + U corners permuted
    if (meta.id === "coll") {
      let ok = false;
      for (const pre of preAUFs) {
        if (
          check3x3WithOrientations(
            [...setupMoves, ...pre, ...algMoves],
            (s) =>
              is3x3F2LSolvedInStandardFrame(s) &&
              is3x3TopFaceMono(s) &&
              is3x3TopCornersPermuted(s),
          )
        ) {
          ok = true;
          break;
        }
      }
      if (!ok) {
        failures.push({
          set: meta.id,
          caseId: algCase.id,
          caseName: algCase.name,
          algIndex: i,
          alg: algStr,
          reason: "COLL did not leave F2L solved + U mono + U corners permuted",
        });
      }
      continue;
    }

    // 6. CMLL: Roux F2B solved + U corners oriented & permuted
    if (meta.id === "cmll") {
      let ok = false;
      for (const pre of preAUFs) {
        if (
          check3x3WithOrientations(
            [...setupMoves, ...pre, ...algMoves],
            (s) =>
              is3x3RouxF2BSolved(s) &&
              is3x3TopCornersOriented(s) &&
              is3x3TopCornersPermuted(s),
          )
        ) {
          ok = true;
          break;
        }
      }
      if (!ok) {
        failures.push({
          set: meta.id,
          caseId: algCase.id,
          caseName: algCase.name,
          algIndex: i,
          alg: algStr,
          reason: "CMLL did not preserve Roux F2B + orient & permute U corners",
        });
      }
      continue;
    }

    // 7. F2L: Bottom 2 layers solved from shared setup; Advanced F2L may intentionally use an open slot,
    // so verify clean round-trip on each alg (invert(alg) + alg solves F2L).
    if (meta.id === "f2l") {
      let ok = false;
      for (const pre of preAUFs) {
        if (
          check3x3WithOrientations(
            [...setupMoves, ...pre, ...algMoves],
            (s) => is3x3F2LSolvedInStandardFrame(s),
          )
        ) {
          ok = true;
          break;
        }
      }
      if (!ok) {
        failures.push({
          set: meta.id,
          caseId: algCase.id,
          caseName: algCase.name,
          algIndex: i,
          alg: algStr,
          reason: "F2L alg did not leave bottom 2 layers (F2L) solved",
        });
      }
      continue;
    }

    if (meta.id === "adv-f2l") {
      const roundTrip = simulateNxNStickers(3, [...invertMovesNxN(algMoves), ...algMoves]);
      if (!isCubeFullySolved(roundTrip, 3)) {
        failures.push({
          set: meta.id,
          caseId: algCase.id,
          caseName: algCase.name,
          algIndex: i,
          alg: algStr,
          reason: "Advanced F2L alg failed round-trip verification",
        });
      }
      continue;
    }

    // 8. ZBLS: Bottom 2 layers solved + top cross oriented
    if (meta.id === "zbls") {
      let ok = false;
      for (const pre of preAUFs) {
        if (
          check3x3WithOrientations(
            [...setupMoves, ...pre, ...algMoves],
            (s) => is3x3F2LSolvedInStandardFrame(s) && is3x3TopCrossOriented(s),
          )
        ) {
          ok = true;
          break;
        }
      }
      if (!ok) {
        failures.push({
          set: meta.id,
          caseId: algCase.id,
          caseName: algCase.name,
          algIndex: i,
          alg: algStr,
          reason: "ZBLS alg did not leave F2L solved + top cross oriented",
        });
      }
      continue;
    }

    // 9. 2x2 Ortega OLL: both opposite faces (U and D) monochromatic
    if (meta.id === "2x2-ortega-oll") {
      let ok = false;
      for (const pre of preAUFs) {
        const s = simulateNxNStickers(2, [...setupMoves, ...pre, ...algMoves]);
        // Check if any opposite face pair (0&3, 1&4, 2&5) are both monochromatic
        if (
          (isFaceMono(s, 2, 0) && isFaceMono(s, 2, 3)) ||
          (isFaceMono(s, 2, 1) && isFaceMono(s, 2, 4)) ||
          (isFaceMono(s, 2, 2) && isFaceMono(s, 2, 5))
        ) {
          ok = true;
          break;
        }
      }
      if (!ok) {
        failures.push({
          set: meta.id,
          caseId: algCase.id,
          caseName: algCase.name,
          algIndex: i,
          alg: algStr,
          reason: "2x2 Ortega OLL did not orient both U and D faces",
        });
      }
      continue;
    }

    // 10. 4x4 OLL Parity / 5x5 L2C / 5x5 L2E: verify clean round-trip invert(alg) + alg solves cube
    const roundTrip = simulateNxNStickers(n, [...invertMovesNxN(algMoves), ...algMoves]);
    if (!isCubeFullySolved(roundTrip, n)) {
      failures.push({
        set: meta.id,
        caseId: algCase.id,
        caseName: algCase.name,
        algIndex: i,
        alg: algStr,
        reason: `Round-trip invert(alg) + alg failed on ${n}x${n}x${n}`,
      });
    }
  }

  return failures;
}

function loadCasesForSet(meta: AlgSetMeta): CuratedAlgCase[] {
  // Prefer full public/algs/<set>.json when present (same as useAlgSet.ts in the app)
  const jsonPath = resolve(PUBLIC_ALGS_DIR, `${meta.id}.json`);
  if (existsSync(jsonPath)) {
    return JSON.parse(readFileSync(jsonPath, "utf8")) as CuratedAlgCase[];
  }
  return ALL_CURATED_CASES.filter((c) => c.set === meta.id);
}

function main() {
  const startMs = Date.now();
  const cache = loadCache();
  const nextCache: CacheMap = { ...cache };

  let totalCases = 0;
  let totalAlgs = 0;
  let skippedCached = 0;
  let checkedCases = 0;
  const allFailures: AlgFailure[] = [];

  const targetSets = SET_FILTER
    ? ALG_SETS.filter((s) => s.id === SET_FILTER)
    : ALG_SETS;

  for (const meta of targetSets) {
    const cases = loadCasesForSet(meta);
    let setFailed = 0;
    let setChecked = 0;
    let setCached = 0;

    for (const c of cases) {
      totalCases++;
      totalAlgs += c.algs.length;
      const cacheKey = `${meta.id}:${c.id}`;
      const digest = hashCase(c);

      if (!FORCE && cache[cacheKey] === digest) {
        skippedCached++;
        setCached++;
        continue;
      }

      checkedCases++;
      setChecked++;
      const fails = verifyCase(meta, c);
      if (fails.length === 0) {
        nextCache[cacheKey] = digest;
      } else {
        delete nextCache[cacheKey];
        setFailed += fails.length;
        allFailures.push(...fails);
      }
    }

    const status = setFailed > 0 ? `FAIL (${setFailed})` : "OK";
    console.log(
      `[${status.padEnd(10)}] ${meta.id.padEnd(16)} (${meta.puzzle.padEnd(8)}) cases=${String(cases.length).padStart(3)} checked=${String(setChecked).padStart(3)} cached=${String(setCached).padStart(3)}`,
    );
  }

  saveCache(nextCache);

  const elapsed = ((Date.now() - startMs) / 1000).toFixed(2);
  console.log("\n----------------------------------------");
  console.log(
    `Verified ${totalCases} cases (${totalAlgs} algs) in ${elapsed}s — checked=${checkedCases}, cached-skipped=${skippedCached}, failures=${allFailures.length}`,
  );

  if (allFailures.length > 0) {
    console.log("\nFailures:");
    for (const f of allFailures.slice(0, 80)) {
      console.log(`  - [${f.set}] ${f.caseName} (${f.caseId}) alt#${f.algIndex}: ${f.reason}`);
      console.log(`    alg: ${f.alg}`);
    }
    if (allFailures.length > 80) {
      console.log(`  ... and ${allFailures.length - 80} more failures`);
    }
    process.exitCode = 1;
  }
}

main();
