/**
 * Generalized NxNxN WCA / SiGN move parser, inverter, and discrete facelet simulator
 * supporting 2x2x2 through 7x7x7 cubes.
 *
 * Layer coordinates along each axis are 0 .. (N - 1):
 *   X: 0 = L (-X), N-1 = R (+X)
 *   Y: 0 = D (-Y), N-1 = U (+Y)
 *   Z: 0 = B (-Z), N-1 = F (+Z)
 */

export type Axis3D = "x" | "y" | "z";

export interface ParsedMoveNxN {
  token: string;
  axis: Axis3D;
  /** 0-indexed layer indices along `axis` (each in 0 .. N-1) */
  layers: number[];
  /** Rotation angle in radians (exact multiple of ±π/2) */
  angle: number;
  /** Signed quarter-turn count for discrete simulation (-2, -1, 1, 2) */
  quarterTurns: number;
  /** Magnitude of turn (1 or 2) for animation pacing */
  turns: 1 | 2;
}

const HALF_PI = Math.PI / 2;

export function puzzleToCubeSize(puzzle: string | undefined | null): number | null {
  switch (puzzle) {
    case "2x2x2":
      return 2;
    case "3x3x3":
      return 3;
    case "4x4x4":
      return 4;
    case "5x5x5":
      return 5;
    case "6x6x6":
      return 6;
    case "7x7x7":
      return 7;
    default:
      return null;
  }
}

function range(from: number, to: number): number[] {
  const out: number[] = [];
  for (let i = from; i <= to; i++) out.push(i);
  return out;
}

/**
 * Resolve a single WCA / SiGN move token on an NxNxN cube.
 * Supports:
 * - Outer single: R, L, U, D, F, B
 * - Wide: Rw, Lw, Uw, Dw, Fw, Bw, 3Rw, 3Uw, ..., and lowercase r, l, u, d, f, b
 * - Inner single slice: 2R, 2L, 2U, 2D, 2F, 2B, 3R, ...
 * - Middle slices: M (follows L), E (follows D), S (follows F)
 * - Rotations: x (follows R), y (follows U), z (follows F)
 */
const NXN_TOKEN_REGEX = /^(\d+)?([UDRLFB])(w)?(2'|2|'|3)?$|^([udrlfbMESxyz])(2'|2|'|3)?$/;

export function parseMovesNxN(input: string | undefined | null, size = 3): ParsedMoveNxN[] {
  if (!input) return [];
  const n = Math.max(2, Math.floor(size));
  const moves: ParsedMoveNxN[] = [];
  const lines = input.split(/\r?\n/);

  for (const rawLine of lines) {
    const withoutComment = rawLine.replace(/\/\/.*$/, "");
    const cleaned = withoutComment.replace(/[()[\],]/g, " ").replace(/[’‘`]/g, "'");
    const tokens = cleaned.trim().split(/\s+/).filter(Boolean);

    for (const tok of tokens) {
      const m = NXN_TOKEN_REGEX.exec(tok);
      if (!m) continue;

      let axis: Axis3D;
      let layers: number[];
      let dir: 1 | -1;
      let mod = "";

      if (m[2]) {
        // Uppercase face token: [num]? [UDRLFB] [w]? [mod]?
        const num = m[1] ? parseInt(m[1], 10) : null;
        const face = m[2];
        const isWide = Boolean(m[3]);
        mod = m[4] ?? "";

        const faceSpec: Record<string, { axis: Axis3D; highSide: boolean; dir: 1 | -1 }> = {
          R: { axis: "x", highSide: true, dir: -1 },
          L: { axis: "x", highSide: false, dir: 1 },
          U: { axis: "y", highSide: true, dir: -1 },
          D: { axis: "y", highSide: false, dir: 1 },
          F: { axis: "z", highSide: true, dir: -1 },
          B: { axis: "z", highSide: false, dir: 1 },
        };
        const spec = faceSpec[face];
        axis = spec.axis;
        dir = spec.dir;

        if (isWide) {
          const depth = Math.min(n, Math.max(2, num ?? 2));
          layers = spec.highSide ? range(n - depth, n - 1) : range(0, depth - 1);
        } else if (num !== null) {
          // Single inner slice (1-indexed from that face), e.g. 2R = layer n-2
          const clamped = Math.min(n, Math.max(1, num));
          const layerIdx = spec.highSide ? n - clamped : clamped - 1;
          layers = [layerIdx];
        } else {
          layers = [spec.highSide ? n - 1 : 0];
        }
      } else {
        // Lowercase wide or slice or rotation
        const base = m[5];
        mod = m[6] ?? "";

        if (base === "x" || base === "y" || base === "z") {
          axis = base;
          dir = -1;
          layers = range(0, n - 1);
        } else if (base === "M" || base === "E" || base === "S") {
          axis = base === "M" ? "x" : base === "E" ? "y" : "z";
          dir = base === "S" ? -1 : 1; // M follows L (+1), E follows D (+1), S follows F (-1)
          if (n <= 2) continue;
          layers = n % 2 === 1 ? [Math.floor(n / 2)] : [n / 2 - 1, n / 2];
        } else {
          // Lowercase r, l, u, d, f, b => outer 2 layers (wide)
          const depth = Math.min(n, 2);
          const lowSpec: Record<string, { axis: Axis3D; highSide: boolean; dir: 1 | -1 }> = {
            r: { axis: "x", highSide: true, dir: -1 },
            l: { axis: "x", highSide: false, dir: 1 },
            u: { axis: "y", highSide: true, dir: -1 },
            d: { axis: "y", highSide: false, dir: 1 },
            f: { axis: "z", highSide: true, dir: -1 },
            b: { axis: "z", highSide: false, dir: 1 },
          };
          const spec = lowSpec[base];
          axis = spec.axis;
          dir = spec.dir;
          layers = spec.highSide ? range(n - depth, n - 1) : range(0, depth - 1);
        }
      }

      let mult = 1;
      let turns: 1 | 2 = 1;
      if (mod === "'" || mod === "3") {
        mult = -1;
      } else if (mod === "2") {
        mult = 2;
        turns = 2;
      } else if (mod === "2'") {
        mult = -2;
        turns = 2;
      }

      const quarterTurns = dir * mult;
      moves.push({
        token: tok,
        axis,
        layers,
        angle: quarterTurns * HALF_PI,
        quarterTurns,
        turns,
      });
    }
  }

  return moves;
}

export function invertMovesNxN(moves: ParsedMoveNxN[]): ParsedMoveNxN[] {
  const out: ParsedMoveNxN[] = [];
  for (let i = moves.length - 1; i >= 0; i--) {
    const mv = moves[i];
    out.push({
      ...mv,
      angle: -mv.angle,
      quarterTurns: -mv.quarterTurns,
    });
  }
  return out;
}

/**
 * Exact discrete 3D-sticker simulator for any NxNxN cube (used by ModernCube2D).
 * Tracks every outer facelet by its 3D integer grid position and unit outward normal,
 * rotating them with exact integer 90° matrices (zero floating-point drift).
 *
 * Face indices match Cube3x3:
 *   0 = U (+Y), 1 = R (+X), 2 = F (+Z), 3 = D (-Y), 4 = L (-X), 5 = B (-Z)
 */
interface Sticker3D {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  color: number;
}

function rot90(a: number, b: number, sign: 1 | -1): [number, number] {
  // Right-handed +90° in (a, b) plane: (a, b) -> (-b, a); -90°: (a, b) -> (b, -a)
  return sign === 1 ? [-b, a] : [b, -a];
}

export function simulateNxNStickers(size: number, moves: ParsedMoveNxN[]): Uint8Array {
  const n = Math.max(2, Math.floor(size));
  // Use doubled centered coordinates (2*i - (n - 1)) so all coordinates are exact integers even for even N!
  const c = (i: number) => 2 * i - (n - 1);
  const stickers: Sticker3D[] = [];

  for (let ix = 0; ix < n; ix++) {
    for (let iy = 0; iy < n; iy++) {
      for (let iz = 0; iz < n; iz++) {
        const x = c(ix);
        const y = c(iy);
        const z = c(iz);
        if (iy === n - 1) stickers.push({ x, y, z, nx: 0, ny: 1, nz: 0, color: 0 }); // U
        if (ix === n - 1) stickers.push({ x, y, z, nx: 1, ny: 0, nz: 0, color: 1 }); // R
        if (iz === n - 1) stickers.push({ x, y, z, nx: 0, ny: 0, nz: 1, color: 2 }); // F
        if (iy === 0) stickers.push({ x, y, z, nx: 0, ny: -1, nz: 0, color: 3 }); // D
        if (ix === 0) stickers.push({ x, y, z, nx: -1, ny: 0, nz: 0, color: 4 }); // L
        if (iz === 0) stickers.push({ x, y, z, nx: 0, ny: 0, nz: -1, color: 5 }); // B
      }
    }
  }

  for (const mv of moves) {
    const layerCoords = new Set(mv.layers.map(c));
    const steps = Math.abs(mv.quarterTurns);
    const sign: 1 | -1 = mv.quarterTurns >= 0 ? 1 : -1;

    for (let s = 0; s < steps; s++) {
      for (const st of stickers) {
        const coord = mv.axis === "x" ? st.x : mv.axis === "y" ? st.y : st.z;
        if (!layerCoords.has(coord)) continue;

        if (mv.axis === "x") {
          // +90° around +X maps +Y -> +Z, +Z -> -Y => rot90(y, z, sign)
          [st.y, st.z] = rot90(st.y, st.z, sign);
          [st.ny, st.nz] = rot90(st.ny, st.nz, sign);
        } else if (mv.axis === "y") {
          // +90° around +Y maps +Z -> +X, +X -> -Z => rot90(z, x, sign)
          [st.z, st.x] = rot90(st.z, st.x, sign);
          [st.nz, st.nx] = rot90(st.nz, st.nx, sign);
        } else {
          // +90° around +Z maps +X -> +Y, +Y -> -X => rot90(x, y, sign)
          [st.x, st.y] = rot90(st.x, st.y, sign);
          [st.nx, st.ny] = rot90(st.nx, st.ny, sign);
        }
      }
    }
  }

  // Project rotated stickers back into 6 * N * N row-major facelet array
  const faceArea = n * n;
  const out = new Uint8Array(6 * faceArea);

  for (const st of stickers) {
    const ix = (st.x + (n - 1)) / 2;
    const iy = (st.y + (n - 1)) / 2;
    const iz = (st.z + (n - 1)) / 2;

    let face = 0;
    let row = 0;
    let col = 0;

    if (st.ny === 1) {
      // U (+Y): row goes B->F (iz 0..n-1), col goes L->R (ix 0..n-1)
      face = 0;
      row = iz;
      col = ix;
    } else if (st.nx === 1) {
      // R (+X): row goes U->D (iy n-1..0), col goes F->B (iz n-1..0)
      face = 1;
      row = n - 1 - iy;
      col = n - 1 - iz;
    } else if (st.nz === 1) {
      // F (+Z): row goes U->D (iy n-1..0), col goes L->R (ix 0..n-1)
      face = 2;
      row = n - 1 - iy;
      col = ix;
    } else if (st.ny === -1) {
      // D (-Y): row goes F->B (iz n-1..0), col goes L->R (ix 0..n-1)
      face = 3;
      row = n - 1 - iz;
      col = ix;
    } else if (st.nx === -1) {
      // L (-X): row goes U->D (iy n-1..0), col goes B->F (iz 0..n-1)
      face = 4;
      row = n - 1 - iy;
      col = iz;
    } else {
      // B (-Z): row goes U->D (iy n-1..0), col goes R->L (ix n-1..0)
      face = 5;
      row = n - 1 - iy;
      col = n - 1 - ix;
    }

    out[face * faceArea + row * n + col] = st.color;
  }

  return out;
}
