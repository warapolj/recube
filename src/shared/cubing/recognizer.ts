import { Cube3x3, invertAlg } from "./cube3x3";

/**
 * Canonical 21 PLL algorithms (standard speedcubing definitions).
 * Used to compute exact rotation-invariant & AUF-invariant state signatures.
 */
const CANONICAL_PLLS: Array<{ name: string; alg: string }> = [
  { name: "Aa Perm", alg: "x R' U R' D2 R U' R' D2 R2 x'" },
  { name: "Ab Perm", alg: "x R2 D2 R U R' D2 R U' R x'" },
  { name: "E Perm", alg: "x' R U' R' D R U R' D' R U R' D R U' R' D' x" },
  { name: "F Perm", alg: "R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R" },
  { name: "Ga Perm", alg: "R2 U R' U R' U' R U' R2 D U' R' U R D'" },
  { name: "Gb Perm", alg: "R' U' R U D' R2 U R' U R U' R U' R2 D" },
  { name: "Gc Perm", alg: "R2 U' R U' R U R' U R2 D' U R U' R' D" },
  { name: "Gd Perm", alg: "R U R' U' D R2 U' R U' R' U R' U R2 D'" },
  { name: "H Perm", alg: "M2 U M2 U2 M2 U M2" },
  { name: "Ja Perm", alg: "x R2 F R F' R U2 r' U r U2 x'" },
  { name: "Jb Perm", alg: "R U R' F' R U R' U' R' F R2 U' R'" },
  { name: "Na Perm", alg: "R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'" },
  { name: "Nb Perm", alg: "R' U R U' R' F' U' F R U R' F R' F' R U' R" },
  { name: "Ra Perm", alg: "R U' R' U' R U R D R' U' R D' R' U2 R'" },
  { name: "Rb Perm", alg: "R' U2 R U2 R' F R U R' U' R' F' R2" },
  { name: "T Perm", alg: "R U R' U' R' F R2 U' R' U' R U R' F'" },
  { name: "Ua Perm", alg: "M2 U M U2 M' U M2" },
  { name: "Ub Perm", alg: "M2 U' M U2 M' U' M2" },
  { name: "V Perm", alg: "R' U R' U' y R' F' R2 U' R' U R' F R F" },
  { name: "Y Perm", alg: "F R U' R' U' R U R' F' R U R' U' R' F R F'" },
  { name: "Z Perm", alg: "M' U M2 U M2 U M' U2 M2" },
];

/**
 * Canonical 57 OLL algorithms (OLL 1 through OLL 57).
 */
const CANONICAL_OLLS: Array<{ name: string; alg: string }> = [
  { name: "OLL 1", alg: "R U2 R2 F R F' U2 R' F R F'" },
  { name: "OLL 2", alg: "F R U R' U' F' f R U R' U' f'" },
  { name: "OLL 3", alg: "f R U R' U' f' U' F R U R' U' F'" },
  { name: "OLL 4", alg: "f R U R' U' f' U F R U R' U' F'" },
  { name: "OLL 5", alg: "r' U2 R U R' U r" },
  { name: "OLL 6", alg: "r U2 R' U' R U' r'" },
  { name: "OLL 7", alg: "r U R' U R U2 r'" },
  { name: "OLL 8", alg: "r' U' R U' R' U2 r" },
  { name: "OLL 9", alg: "R U R' U' R' F R2 U R' U' F'" },
  { name: "OLL 10", alg: "R U R' U R' F R F' R U2 R'" },
  { name: "OLL 11", alg: "r U R' U R' F R F' R U2 r'" },
  { name: "OLL 12", alg: "M' R' U' R U' R' U2 R U' R r'" },
  { name: "OLL 13", alg: "F U R U' R2 F' R U R U' R'" },
  { name: "OLL 14", alg: "R' F R U R' F' R F U' F'" },
  { name: "OLL 15", alg: "r' U' r R' U' R U r' U r" },
  { name: "OLL 16", alg: "r U r' R U R' U' r U' r'" },
  { name: "OLL 17", alg: "R U R' U R' F R F' U2 R' F R F'" },
  { name: "OLL 18", alg: "r U R' U R U2 r2 U' R U' R' U2 r" },
  { name: "OLL 19", alg: "r' R U R U R' U' M' R' F R F'" },
  { name: "OLL 20", alg: "r U R' U' M2 U R U' R' U' M'" },
  { name: "OLL 21 (H)", alg: "R U2 R' U' R U R' U' R U' R'" },
  { name: "OLL 22 (Pi)", alg: "R U2 R2 U' R2 U' R2 U2 R" },
  { name: "OLL 23 (Headlights)", alg: "R2 D' R U2 R' D R U2 R" },
  { name: "OLL 24 (Chameleon)", alg: "r U R' U' r' F R F'" },
  { name: "OLL 25 (Bowtie)", alg: "F' r U R' U' r' F R" },
  { name: "OLL 26 (Antisune)", alg: "R U2 R' U' R U' R'" },
  { name: "OLL 27 (Sune)", alg: "R U R' U R U2 R'" },
  { name: "OLL 28", alg: "r U R' U' r' R U R U' R'" },
  { name: "OLL 29", alg: "R U R' U' R U' R' F' U' F R U R'" },
  { name: "OLL 30", alg: "F R' F R2 U' R' U' R U R' F2" },
  { name: "OLL 31", alg: "R' U' F U R U' R' F' R" },
  { name: "OLL 32", alg: "S R U R' U' R' F R f'" },
  { name: "OLL 33", alg: "R U R' U' R' F R F'" },
  { name: "OLL 34", alg: "R U R2 U' R' F R U R U' F'" },
  { name: "OLL 35", alg: "R U2 R2 F R F' R U2 R'" },
  { name: "OLL 36", alg: "L' U' L U' L' U L U L F' L' F" },
  { name: "OLL 37", alg: "F R' F' R U R U' R'" },
  { name: "OLL 38", alg: "R U R' U R U' R' U' R' F R F'" },
  { name: "OLL 39", alg: "L F' L' U' L U F U' L'" },
  { name: "OLL 40", alg: "R' F R U R' U' F' U R" },
  { name: "OLL 41", alg: "R U R' U R U2 R' F R U R' U' F'" },
  { name: "OLL 42", alg: "R' U' R U' R' U2 R F R U R' U' F'" },
  { name: "OLL 43", alg: "F' U' L' U L F" },
  { name: "OLL 44", alg: "F U R U' R' F'" },
  { name: "OLL 45 (T)", alg: "F R U R' U' F'" },
  { name: "OLL 46", alg: "R' U' R' F R F' U R" },
  { name: "OLL 47", alg: "F' L' U' L U L' U' L U F" },
  { name: "OLL 48", alg: "F R U R' U' R U R' U' F'" },
  { name: "OLL 49", alg: "r U' r2 U r2 U r2 U' r" },
  { name: "OLL 50", alg: "r' U r2 U' r2 U' r2 U r'" },
  { name: "OLL 51", alg: "f R U R' U' R U R' U' f'" },
  { name: "OLL 52", alg: "R U R' U R U' B U' B' R'" },
  { name: "OLL 53", alg: "r' U' R U' R' U R U' R' U2 r" },
  { name: "OLL 54", alg: "r U R' U R U' R' U R U2 r'" },
  { name: "OLL 55", alg: "R' F R U R U' R2 F' R2 U' R' U R U R'" },
  { name: "OLL 56", alg: "r U r' U R U' R' U R U' R' r U' r'" },
  { name: "OLL 57", alg: "R U R' U' M' U R U' r'" },
];

/**
 * Re-orient cube so that the bottom two layers' D center is on D (index 31)
 * — i.e., if an alg ended with x/z/M/r wide moves, bring the solved F2L back to D!
 */
function alignSolvedF2LToBottom(cube: Cube3x3): Cube3x3 | null {
  const rotations = [
    "", "x", "x2", "x'", "z", "z'",
  ];
  for (const rot of rotations) {
    const c = cube.clone();
    if (rot) c.applyAlg(rot);
    if (isF2LSolved(c)) return c;
  }
  return null;
}

function isF2LSolved(cube: Cube3x3): boolean {
  const s = cube.stickers;
  const dColor = s[31];
  for (let i = 27; i < 36; i++) {
    if (s[i] !== dColor) return false;
  }
  // Check middle + bottom rows of R(9..17), F(18..26), L(36..44), B(45..53)
  for (const base of [9, 18, 36, 45]) {
    const center = s[base + 4];
    for (const idx of [3, 4, 5, 6, 7, 8]) {
      if (s[base + idx] !== center) return false;
    }
  }
  return true;
}

function isUFaceOriented(cube: Cube3x3): boolean {
  const s = cube.stickers;
  const uColor = s[4];
  for (let i = 0; i < 9; i++) {
    if (s[i] !== uColor) return false;
  }
  return true;
}

/**
 * Compute rotation-invariant & AUF-invariant signature of the 12 top-layer side stickers
 * for PLL identification.
 */
function pllSignature(cube: Cube3x3): string | null {
  const aligned = alignSolvedF2LToBottom(cube);
  if (!aligned || !isUFaceOriented(aligned)) return null;

  let best = "";
  const base = aligned.clone();
  for (let y = 0; y < 4; y++) {
    const c = base.clone();
    for (let u = 0; u < 4; u++) {
      const s = c.stickers;
      // 12 side stickers in order: F(18,19,20), R(9,10,11), B(45,46,47), L(36,37,38)
      // Relabel colors relative to F, R, B, L centers so it's color-neutral!
      const colorMap = new Map<number, string>();
      colorMap.set(s[22], "0"); // F center
      colorMap.set(s[13], "1"); // R center
      colorMap.set(s[49], "2"); // B center
      colorMap.set(s[40], "3"); // L center

      const indices = [18, 19, 20, 9, 10, 11, 45, 46, 47, 36, 37, 38];
      const sig = indices.map((i) => colorMap.get(s[i]) ?? "?").join("");
      if (!best || sig < best) best = sig;

      c.applyMove("U");
    }
    base.applyMove("y");
  }
  return best;
}

/**
 * Compute rotation-invariant OLL orientation signature (21-bit mask of U-color stickers on LL).
 */
function ollSignature(cube: Cube3x3): string | null {
  const aligned = alignSolvedF2LToBottom(cube);
  if (!aligned) return null;

  let best = "";
  const base = aligned.clone();
  for (let y = 0; y < 4; y++) {
    const s = base.stickers;
    const uColor = s[4];
    const indices = [
      0, 1, 2, 3, 4, 5, 6, 7, 8,
      18, 19, 20, 9, 10, 11, 45, 46, 47, 36, 37, 38,
    ];
    const sig = indices.map((i) => (s[i] === uColor ? "1" : "0")).join("");
    if (!best || sig < best) best = sig;
    base.applyMove("y");
  }
  return best;
}

let pllMap: Map<string, string> | null = null;
let ollMap: Map<string, string> | null = null;

function ensureLookupMaps(): void {
  if (pllMap && ollMap) return;
  pllMap = new Map();
  ollMap = new Map();

  for (const item of CANONICAL_PLLS) {
    const c = new Cube3x3();
    c.applyAlg(invertAlg(item.alg));
    const sig = pllSignature(c);
    if (sig) pllMap.set(sig, item.name);
  }

  for (const item of CANONICAL_OLLS) {
    const c = new Cube3x3();
    c.applyAlg(invertAlg(item.alg));
    const sig = ollSignature(c);
    if (sig) ollMap.set(sig, item.name);
  }
}

export function identifyPllCase(alg: string): string | null {
  ensureLookupMaps();
  const c = new Cube3x3();
  c.applyAlg(invertAlg(alg));
  const sig = pllSignature(c);
  if (!sig || sig === "000111222333") return null; // solved / PLL skip
  return pllMap!.get(sig) ?? null;
}

export function identifyOllCase(alg: string): string | null {
  ensureLookupMaps();
  const c = new Cube3x3();
  c.applyAlg(invertAlg(alg));
  const sig = ollSignature(c);
  if (!sig || sig.startsWith("111111111")) return null; // OLL skip
  return ollMap!.get(sig) ?? null;
}

export function getCanonicalAlgForCase(category: string, caseName: string): string | null {
  if (category === "PLL") {
    return CANONICAL_PLLS.find((p) => p.name === caseName)?.alg ?? null;
  }
  if (category === "OLL") {
    return CANONICAL_OLLS.find((o) => o.name === caseName)?.alg ?? null;
  }
  return null;
}
