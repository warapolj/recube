import { ParsedReconstruction, ReconstructionStep } from "../types";
import { tokenizeMoves } from "./cube3x3";
import { identifyOllCase, identifyPllCase } from "./recognizer";

const ROTATION_REGEX = /^[xyz](2'?|'|2)?$/;
const AUF_REGEX = /^U(2'?|'|2)?$/;
const MOVE_PART_REGEX = /^(\d?[UDRLFB]w?|[udrlfbMESxyz])(2'|2|'|3)?$/;

/**
 * Normalize a reconstruction algorithm for deduplication & Pro Usage grouping:
 * - Merges consecutive same-direction quarter turns (U U -> U2, U' U' -> U2, R R -> R2, D D -> D2)
 * - Normalizes 180° prime notation (U2' -> U2, R2' -> R2)
 * - Preserves opposite-direction lockups/regrips (U U', U U' U, R R' R) untouched.
 */
export function normalizeReconAlg(movesStr: string): string {
  const tokens = tokenizeMoves(movesStr);
  const stack: Array<{ base: string; q: 1 | 2 | 3 }> = [];

  for (const tok of tokens) {
    const m = MOVE_PART_REGEX.exec(tok);
    if (!m) continue;
    const base = m[1];
    const mod = m[2] ?? "";
    let q: 1 | 2 | 3 = 1;
    if (mod === "'" || mod === "3") q = 3;
    else if (mod === "2" || mod === "2'") q = 2;

    const top = stack[stack.length - 1];
    // Merge ONLY same-direction quarter turns (U + U -> U2, U' + U' -> U2), NOT U + U'
    if (top && top.base === base && top.q === q && (q === 1 || q === 3)) {
      top.q = 2;
    } else {
      stack.push({ base, q });
    }
  }

  return stack
    .map((s) => `${s.base}${s.q === 1 ? "" : s.q === 2 ? "2" : "'"}`)
    .join(" ");
}

/**
 * Normalize a scramble string and compute a deterministic canonical hash
 * so identical scrambles map to the same record across reco.nz, WCA, and users.
 */
export function normalizeScrambleText(scramble: string): string {
  return scramble
    .replace(/&[a-zA-Z0-9_]+=[a-zA-Z0-9_.%-]*/g, "")
    .replace(/[’`]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function computeScrambleHash(event: string, scramble: string): string {
  const canonical = normalizeScrambleText(scramble)
    .replace(/2'/g, "2")
    .toUpperCase();
  const input = `${event.toLowerCase().trim()}::${canonical}`;
  // Dual 32-bit FNV-1a hash -> 16-char hex string (fast, zero-dep, identical in Workers & Node)
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return (h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0");
}

export function countMoves(movesStr: string): { stm: number; etm: number } {
  const tokens = tokenizeMoves(movesStr);
  let stm = 0;
  let etm = 0;
  for (const t of tokens) {
    etm++;
    if (!ROTATION_REGEX.test(t)) {
      stm++;
    }
  }
  return { stm, etm };
}

export function stripAuf(movesStr: string): { preAuf: string; coreAlg: string; postAuf: string } {
  const tokens = tokenizeMoves(movesStr);
  let start = 0;
  let end = tokens.length;

  const pre: string[] = [];
  while (start < end && AUF_REGEX.test(tokens[start])) {
    pre.push(tokens[start]);
    start++;
  }

  const post: string[] = [];
  while (end > start && AUF_REGEX.test(tokens[end - 1])) {
    post.unshift(tokens[end - 1]);
    end--;
  }

  const core = tokens.slice(start, end).join(" ");
  return {
    preAuf: pre.join(" "),
    coreAlg: normalizeReconAlg(core || tokens.join(" ")),
    postAuf: post.join(" "),
  };
}

export function classifyStepComment(comment: string): string {
  const c = comment.toLowerCase().trim();
  if (!c) return "OTHER";
  if (/\binspect/.test(c)) return "INSPECTION";
  if (/\b(zbll|2gll)\b/.test(c)) return "ZBLL";
  if (/\bcoll\b/.test(c)) return "COLL";
  if (/\bcmll\b/.test(c)) return "CMLL";
  if (/\bcll\b/.test(c)) return "CLL";
  if (/\bell\b/.test(c)) return "ELL";
  if (/\bpbl\b/.test(c)) return "PBL";
  if (/\bwv\b|winter variation/.test(c)) return "WV";
  if (/\bvls\b|\bols\b/.test(c)) return "OLS";
  if (/\b(epll|cpll|pll)\b|perm\b/.test(c)) return "PLL";
  if (/\b(ollcp|oll|1lll|ll)\b/.test(c)) return "OLL";
  if (/\bx+cross\b|\bcross\b|\beoline\b|\bfb\b|first block/.test(c)) return "CROSS";
  if (/\bf2l\b|\bpair\b|\bslot\b|\bsb\b|second block/.test(c)) return "F2L";
  if (/\bauf\b/.test(c)) return "AUF";
  return "OTHER";
}

/**
 * Parse a multiline reconstruction text (reco.nz / alg.cubing.net style) into steps,
 * compute STM/ETM, and automatically detect & classify OLL, PLL, ZBLL, COLL, CMLL algs.
 */
export function parseReconstruction(raw: string, event = "3x3"): ParsedReconstruction {
  const lines = raw.split(/\r?\n/);
  const steps: ReconstructionStep[] = [];
  const detectedAlgs: ParsedReconstruction["detectedAlgs"] = [];

  let totalStm = 0;
  let totalEtm = 0;
  const cumulativeParts: string[] = [];
  const is3x3Like = event === "3x3" || event === "3x3oh" || event === "3x3bld";

  lines.forEach((rawLine, idx) => {
    const trimmed = rawLine.trim();
    if (!trimmed) return;

    const commentIdx = trimmed.indexOf("//");
    const moves = (commentIdx >= 0 ? trimmed.slice(0, commentIdx) : trimmed).trim();
    const comment = (commentIdx >= 0 ? trimmed.slice(commentIdx + 2) : "").trim();
    const category = classifyStepComment(comment);

    const { stm, etm } = countMoves(moves);
    if (category !== "INSPECTION") {
      totalStm += stm;
      totalEtm += etm;
    }

    if (moves) {
      cumulativeParts.push(moves);
    }

    let detectedAlg: ReconstructionStep["detectedAlg"] | undefined;

    if (moves && stm >= 3) {
      const { preAuf, coreAlg, postAuf } = stripAuf(moves);
      const coreCount = countMoves(coreAlg).stm;

      if (is3x3Like && category === "PLL") {
        const pllName = identifyPllCase(moves) ?? extractExplicitCaseName(comment, "PLL");
        if (pllName) {
          detectedAlg = {
            category: "PLL",
            caseName: pllName,
            normalizedAlg: coreAlg,
            preAuf,
            postAuf,
            moveCount: coreCount,
          };
        }
      } else if (is3x3Like && category === "OLL") {
        const ollName = identifyOllCase(moves) ?? extractExplicitCaseName(comment, "OLL");
        if (ollName) {
          detectedAlg = {
            category: "OLL",
            caseName: ollName,
            normalizedAlg: coreAlg,
            preAuf,
            postAuf,
            moveCount: coreCount,
          };
        }
      } else if (["ZBLL", "COLL", "CMLL", "CLL", "ELL", "PBL", "WV", "OLS"].includes(category)) {
        const explicit = extractExplicitCaseName(comment, category);
        detectedAlg = {
          category,
          caseName: explicit ?? `${category} Case`,
          normalizedAlg: coreAlg,
          preAuf,
          postAuf,
          moveCount: coreCount,
        };
      }
    }

    if (detectedAlg) {
      detectedAlgs.push({
        ...detectedAlg,
        rawAlg: moves,
      });
    }

    steps.push({
      lineNumber: idx + 1,
      moves,
      comment,
      category,
      stm,
      etm,
      cumulativeMoves: cumulativeParts.join(" "),
      detectedAlg,
    });
  });

  return {
    steps,
    totalStm,
    totalEtm,
    cleanAlg: cumulativeParts.join(" "),
    detectedAlgs,
  };
}

function extractExplicitCaseName(comment: string, category: string): string | null {
  const cleaned = comment.replace(/\(([^)]+)\)/g, "$1").trim();
  if (category === "PLL") {
    const m = cleaned.match(/\b(Aa|Ab|E|F|Ga|Gb|Gc|Gd|H|Ja|Jb|Na|Nb|Ra|Rb|T|Ua|Ub|V|Y|Z)\b/i);
    if (m) {
      const code = m[1][0].toUpperCase() + m[1].slice(1).toLowerCase();
      return `${code} Perm`;
    }
  }
  if (category === "OLL") {
    const m = cleaned.match(/OLL\s*#?(\d{1,2})/i);
    if (m) return `OLL ${m[1]}`;
  }
  if (cleaned.length > 0 && cleaned.length <= 40) {
    return cleaned;
  }
  return null;
}

export function parseTimeToCentis(timeStr: string): {
  centis: number | null;
  display: string;
  isDnf: boolean;
  isPlus2: boolean;
} {
  const s = timeStr.trim();
  const isDnf = /dnf/i.test(s);
  const isPlus2 = /\+$/.test(s);
  const numMatch = s.match(/(\d+):(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)/);
  if (!numMatch) {
    return { centis: null, display: s || "DNF", isDnf, isPlus2 };
  }
  let seconds = 0;
  if (numMatch[1] && numMatch[2]) {
    seconds = parseInt(numMatch[1], 10) * 60 + parseFloat(numMatch[2]);
  } else if (numMatch[3]) {
    seconds = parseFloat(numMatch[3]);
  }
  const centis = Math.round(seconds * 100);
  return { centis, display: s, isDnf, isPlus2 };
}
