import { describe, expect, it } from "vitest";
import { invertMoves3x3, parseMoves3x3 } from "../moveParser3x3";

describe("moveParser3x3", () => {
  it("parses standard outer, wide, slice, rotation, comments, and grouping", () => {
    const alg = `
      x' z' // inspection
      (R U R' U') r2 Lw' M' E S2 // sexy + slices
    `;
    const moves = parseMoves3x3(alg);
    expect(moves.map((m) => m.token)).toEqual([
      "x'",
      "z'",
      "R",
      "U",
      "R'",
      "U'",
      "r2",
      "Lw'",
      "M'",
      "E",
      "S2",
    ]);

    // Check R vs L vs M signs (M follows L)
    const rMove = moves.find((m) => m.token === "R")!;
    const mPrime = moves.find((m) => m.token === "M'")!;
    expect(rMove.axis).toBe("x");
    expect(rMove.layers).toEqual([1]);
    expect(rMove.angle).toBeCloseTo(-Math.PI / 2);

    expect(mPrime.axis).toBe("x");
    expect(mPrime.layers).toEqual([0]);
    expect(mPrime.angle).toBeCloseTo(-Math.PI / 2); // M is +π/2, so M' is -π/2

    const r2 = moves.find((m) => m.token === "r2")!;
    expect(r2.layers).toEqual([0, 1]);
    expect(r2.turns).toBe(2);
    expect(Math.abs(r2.angle)).toBeCloseTo(Math.PI);
  });

  it("inverts a move sequence in reverse order with negated angles", () => {
    const moves = parseMoves3x3("R U2 F'");
    const inv = invertMoves3x3(moves);
    expect(inv.map((m) => m.token)).toEqual(["F'", "U2", "R"]);
    expect(inv[0].angle).toBeCloseTo(-moves[2].angle);
    expect(inv[1].angle).toBeCloseTo(-moves[1].angle);
    expect(inv[2].angle).toBeCloseTo(-moves[0].angle);
  });
});
