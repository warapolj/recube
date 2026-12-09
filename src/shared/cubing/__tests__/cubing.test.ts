import { describe, expect, it } from "vitest";
import { Cube3x3, invertAlg } from "../cube3x3";
import { identifyOllCase, identifyPllCase } from "../recognizer";
import { normalizeReconAlg, parseReconstruction } from "../parser";
import { ALL_CURATED_CASES } from "../algSets";

describe("Cube3x3 & invertAlg", () => {
  it("restores solved state when applying alg followed by its inverse", () => {
    const solved = new Cube3x3().stickers.join(",");
    const algs = [
      "R U R' U'",
      "R U R' U' R' F R2 U' R' U' R U R' F'",
      "M2 U M U2 M' U M2",
      "r U R' U' r' F R F'",
      "x R' U R' D2 R U' R' D2 R2 x'",
    ];

    for (const alg of algs) {
      const cube = new Cube3x3();
      cube.applyAlg(alg);
      cube.applyAlg(invertAlg(alg));
      expect(cube.stickers.join(",")).toBe(solved);
    }
  });
});

describe("OLL & PLL Recognizer", () => {
  it("recognizes all 21 PLLs regardless of pre/post AUF", () => {
    const pllCases = ALL_CURATED_CASES.filter((c) => c.set === "pll");
    expect(pllCases).toHaveLength(21);
    for (const c of pllCases) {
      for (const alg of c.algs) {
        expect(identifyPllCase(alg)).toBe(c.proCaseName);
        expect(identifyPllCase(`U ${alg} U'`)).toBe(c.proCaseName);
      }
    }
  });

  it("recognizes all 57 OLLs accurately", () => {
    const ollCases = ALL_CURATED_CASES.filter((c) => c.set === "oll");
    expect(ollCases).toHaveLength(57);
    for (const c of ollCases) {
      for (const alg of c.algs) {
        expect(identifyOllCase(alg)).toBe(c.proCaseName);
      }
    }
  });
});

describe("Reconstruction Parser", () => {
  it("parses steps, move counts, and extracts OLL/PLL algs", () => {
    const recon = `
      z2 // inspection
      D R' F D // cross
      U R U' R' // 1st pair
      R U R' U R U2 R' // OLL
      U R U R' U' R' F R2 U' R' U' R U R' F' U' // PLL
    `;
    const parsed = parseReconstruction(recon, "3x3");
    expect(parsed.totalStm).toBeGreaterThan(20);
    expect(parsed.detectedAlgs.some((a) => a.category === "OLL" && a.caseName === "OLL 27 (Sune)")).toBe(true);
    expect(parsed.detectedAlgs.some((a) => a.category === "PLL" && a.caseName === "T Perm")).toBe(true);
  });

  it("normalizes consecutive same-direction quarter turns (U U -> U2, U2' -> U2) while preserving opposite lockups (U U' U)", () => {
    expect(normalizeReconAlg("R U R' U R U U R'")).toBe("R U R' U R U2 R'");
    expect(normalizeReconAlg("R U R' U R U' U' R'")).toBe("R U R' U R U2 R'");
    expect(normalizeReconAlg("R U R' U R U2' R'")).toBe("R U R' U R U2 R'");
    expect(normalizeReconAlg("R U R' F' R U R' U' R' F R R U' R'")).toBe(
      "R U R' F' R U R' U' R' F R2 U' R'",
    );
    // Preserve opposite-direction lockups untouched
    expect(normalizeReconAlg("R U U' U R' U' R' F R2 U' R'")).toBe(
      "R U U' U R' U' R' F R2 U' R'",
    );
  });
});
