/**
 * Pure 3x3x3 WCA move parser & inverter for the custom Three.js Rounded Speedcube.
 * Supports outer faces (U D R L F B), wide moves (u/Uw d/Dw r/Rw l/Lw f/Fw b/Bw),
 * slice moves (M E S), whole-cube rotations (x y z), comments (// ...),
 * and modifiers (' / 2 / 2').
 */

export type Axis3D = "x" | "y" | "z";

export interface ParsedMove3D {
  /** Original normalized token, e.g. "R'", "U2", "r" */
  token: string;
  /** Rotation axis in right-handed Three.js space (+X=R, +Y=U, +Z=F) */
  axis: Axis3D;
  /** Which layer coordinates (-1, 0, 1) along `axis` rotate */
  layers: number[];
  /** Rotation angle in radians (exact multiple of ±π/2) */
  angle: number;
  /** Quarter turns (1 or 2) for pacing animation duration */
  turns: 1 | 2;
}

const HALF_PI = Math.PI / 2;

interface BaseMoveSpec {
  axis: Axis3D;
  layers: number[];
  /** Signed direction multiplier for a single CW turn (+1 or -1) */
  dir: 1 | -1;
}

const BASE_MOVES: Record<string, BaseMoveSpec> = {
  // X-axis (+X = R, -X = L)
  R: { axis: "x", layers: [1], dir: -1 },
  L: { axis: "x", layers: [-1], dir: 1 },
  M: { axis: "x", layers: [0], dir: 1 },
  r: { axis: "x", layers: [0, 1], dir: -1 },
  Rw: { axis: "x", layers: [0, 1], dir: -1 },
  l: { axis: "x", layers: [-1, 0], dir: 1 },
  Lw: { axis: "x", layers: [-1, 0], dir: 1 },
  x: { axis: "x", layers: [-1, 0, 1], dir: -1 },

  // Y-axis (+Y = U, -Y = D)
  U: { axis: "y", layers: [1], dir: -1 },
  D: { axis: "y", layers: [-1], dir: 1 },
  E: { axis: "y", layers: [0], dir: 1 },
  u: { axis: "y", layers: [0, 1], dir: -1 },
  Uw: { axis: "y", layers: [0, 1], dir: -1 },
  d: { axis: "y", layers: [-1, 0], dir: 1 },
  Dw: { axis: "y", layers: [-1, 0], dir: 1 },
  y: { axis: "y", layers: [-1, 0, 1], dir: -1 },

  // Z-axis (+Z = F, -Z = B)
  F: { axis: "z", layers: [1], dir: -1 },
  B: { axis: "z", layers: [-1], dir: 1 },
  S: { axis: "z", layers: [0], dir: -1 },
  f: { axis: "z", layers: [0, 1], dir: -1 },
  Fw: { axis: "z", layers: [0, 1], dir: -1 },
  b: { axis: "z", layers: [-1, 0], dir: 1 },
  Bw: { axis: "z", layers: [-1, 0], dir: 1 },
  z: { axis: "z", layers: [-1, 0, 1], dir: -1 },
};

const MOVE_REGEX = /^([UDRLFB]w?|[udrlfbMESxyz])(2'|2|'|3)?$/;

/** Parse a 3x3 algorithm/reconstruction string (may include // comments & parentheses). */
export function parseMoves3x3(input: string | undefined | null): ParsedMove3D[] {
  if (!input) return [];
  const moves: ParsedMove3D[] = [];
  const lines = input.split(/\r?\n/);

  for (const rawLine of lines) {
    // Strip // comments
    const withoutComment = rawLine.replace(/\/\/.*$/, "");
    // Strip grouping punctuation ( ) [ ] ,
    const cleaned = withoutComment.replace(/[()[\],]/g, " ").replace(/[’‘`]/g, "'");
    const tokens = cleaned.trim().split(/\s+/).filter(Boolean);

    for (const tok of tokens) {
      const m = MOVE_REGEX.exec(tok);
      if (!m) continue;
      const [, base, mod = ""] = m;
      const spec = BASE_MOVES[base];
      if (!spec) continue;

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

      moves.push({
        token: `${base}${mod}`,
        axis: spec.axis,
        layers: spec.layers,
        angle: spec.dir * mult * HALF_PI,
        turns,
      });
    }
  }

  return moves;
}

/** Return the exact inverse move sequence (reversed order, negated angles). */
export function invertMoves3x3(moves: ParsedMove3D[]): ParsedMove3D[] {
  const out: ParsedMove3D[] = [];
  for (let i = moves.length - 1; i >= 0; i--) {
    const mv = moves[i];
    out.push({
      ...mv,
      angle: -mv.angle,
    });
  }
  return out;
}
