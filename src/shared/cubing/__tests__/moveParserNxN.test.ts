import { describe, expect, it } from "vitest";
import { Cube3x3 } from "../cube3x3";
import {
  invertMovesNxN,
  parseMovesNxN,
  puzzleToCubeSize,
  simulateNxNStickers,
} from "../moveParserNxN";

describe("moveParserNxN & simulateNxNStickers", () => {
  it("maps WCA cubic puzzles to sizes and non-cubic puzzles to null", () => {
    expect(puzzleToCubeSize("2x2x2")).toBe(2);
    expect(puzzleToCubeSize("3x3x3")).toBe(3);
    expect(puzzleToCubeSize("4x4x4")).toBe(4);
    expect(puzzleToCubeSize("5x5x5")).toBe(5);
    expect(puzzleToCubeSize("pyraminx")).toBeNull();
    expect(puzzleToCubeSize("megaminx")).toBeNull();
  });

  it("matches Cube3x3 byte-for-byte across outer, wide, slice, and rotation moves", () => {
    const algs = [
      "R U R' U'",
      "R U R' U' R' F R2 U' R' U' R U R' F'",
      "x' z' r U2 Rw' Lw M' E S2 y2",
      "F R U R' U' F' u d f b",
    ];
    for (const alg of algs) {
      const refCube = new Cube3x3();
      refCube.applyAlg(alg);
      const sim = simulateNxNStickers(3, parseMovesNxN(alg, 3));
      expect(Array.from(sim)).toEqual(Array.from(refCube.stickers));
    }
  });

  it("parses and cleanly inverts 2x2, 4x4 parity, and 5x5 wide/inner-slice algorithms back to solved", () => {
    const cases: Array<[number, string]> = [
      [2, "R U R' U R U2 R'"],
      [4, "2R2 U2 2R2 Uw2 2R2 Uw2"],
      [4, "Rw U2 x Rw U2 Rw U2 Rw' U2 Lw U2 Rw' U2 Rw U2 Rw' U2 Rw'"],
      [5, "U 3Rw U Rw' U' 3R'"],
    ];

    for (const [n, alg] of cases) {
      const moves = parseMovesNxN(alg, n);
      expect(moves.length).toBeGreaterThan(0);
      const solved = simulateNxNStickers(n, []);
      const roundTrip = simulateNxNStickers(n, [...moves, ...invertMovesNxN(moves)]);
      expect(Array.from(roundTrip)).toEqual(Array.from(solved));
    }
  });
});
