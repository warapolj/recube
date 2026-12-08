import { invertAlg } from "./cube3x3";

export type AlgPuzzleId =
  | "3x3x3"
  | "2x2x2"
  | "4x4x4"
  | "5x5x5"
  | "pyraminx"
  | "skewb"
  | "megaminx"
  | "square1";

export const ALG_PUZZLES: Array<{ id: AlgPuzzleId; name: string; iconClass: string }> = [
  { id: "3x3x3", name: "3x3x3", iconClass: "event-333" },
  { id: "2x2x2", name: "2x2x2", iconClass: "event-222" },
  { id: "4x4x4", name: "4x4x4", iconClass: "event-444" },
  { id: "5x5x5", name: "5x5x5", iconClass: "event-555" },
  { id: "pyraminx", name: "Pyraminx", iconClass: "event-pyram" },
  { id: "skewb", name: "Skewb", iconClass: "event-skewb" },
  { id: "megaminx", name: "Megaminx", iconClass: "event-minx" },
  { id: "square1", name: "Square-1", iconClass: "event-sq1" },
];

export type AlgSetId =
  | "2look-oll"
  | "2look-pll"
  | "pll"
  | "oll"
  | "f2l"
  | "adv-f2l"
  | "cls"
  | "coll"
  | "cmll"
  | "wv"
  | "sv"
  | "ell"
  | "zbls"
  | "zbll"
  | "2x2-ortega-oll"
  | "2x2-ortega-pbl"
  | "2x2-cll"
  | "2x2-eg1"
  | "2x2-eg2"
  | "4x4-oll-parity"
  | "4x4-pll-parity"
  | "5x5-l2c"
  | "5x5-l2e"
  | "pyra-l3e"
  | "pyra-l4e"
  | "skewb-sarah"
  | "mega-eo"
  | "mega-co"
  | "mega-ep"
  | "mega-cp"
  | "sq1-cs"
  | "sq1-co"
  | "sq1-eo"
  | "sq1-cp"
  | "sq1-ep"
  | "sq1-parity";

export interface CuratedAlgCase {
  id: string;
  set: AlgSetId;
  group: string;
  name: string;
  algs: string[];
  /** Optional custom setup; if omitted, invertAlg(algs[0]) is used */
  setup?: string;
  /** Recognition mode for 2D/isometric diagram */
  diagramMode: "OLL" | "PLL" | "FULL" | "F2L" | "NONE";
  notes?: string;
  /** Optional link into /algs?tab=recon&category=...&case=... */
  proCategory?: string;
  proCaseName?: string;
  source?: string;
}

export interface AlgSetMeta {
  id: AlgSetId;
  puzzle: AlgPuzzleId;
  name: string;
  shortName: string;
  count: number;
  level: "Beginner" | "Intermediate" | "Advanced" | "Expert";
  description: string;
  diagramMode: "OLL" | "PLL" | "FULL" | "F2L" | "NONE";
  quizSupported: boolean;
}

export const ALG_SETS: AlgSetMeta[] = [
  // 3x3x3
  {
    id: "2look-oll",
    puzzle: "3x3x3",
    name: "2-Look OLL",
    shortName: "2L OLL",
    count: 10,
    level: "Beginner",
    description: "Orient the Last Layer in 2 steps: 3 edge cases + 7 corner (OCLL) cases.",
    diagramMode: "OLL",
    quizSupported: true,
  },
  {
    id: "2look-pll",
    puzzle: "3x3x3",
    name: "2-Look PLL",
    shortName: "2L PLL",
    count: 6,
    level: "Beginner",
    description: "Permute the Last Layer in 2 steps: 2 corner swaps + 4 edge cycles (EPLL).",
    diagramMode: "PLL",
    quizSupported: true,
  },
  {
    id: "pll",
    puzzle: "3x3x3",
    name: "PLL",
    shortName: "PLL",
    count: 21,
    level: "Intermediate",
    description: "All 21 Permutation of the Last Layer cases to finish CFOP in one look.",
    diagramMode: "PLL",
    quizSupported: true,
  },
  {
    id: "oll",
    puzzle: "3x3x3",
    name: "OLL",
    shortName: "OLL",
    count: 57,
    level: "Intermediate",
    description: "All 57 Orientation of the Last Layer cases grouped by top-face shape.",
    diagramMode: "OLL",
    quizSupported: true,
  },
  {
    id: "f2l",
    puzzle: "3x3x3",
    name: "F2L",
    shortName: "F2L",
    count: 41,
    level: "Intermediate",
    description: "All 41 standard First Two Layers cases for the front-right slot.",
    diagramMode: "F2L",
    quizSupported: false,
  },
  {
    id: "adv-f2l",
    puzzle: "3x3x3",
    name: "Advanced F2L",
    shortName: "Adv F2L",
    count: 54,
    level: "Advanced",
    description: "54 rotationless, back-slot, and keyhole F2L tricks for faster lookahead.",
    diagramMode: "F2L",
    quizSupported: false,
  },
  {
    id: "cls",
    puzzle: "3x3x3",
    name: "CLS",
    shortName: "CLS",
    count: 97,
    level: "Expert",
    description: "Corner Last Slot — insert the final F2L corner while orienting all LL corners.",
    diagramMode: "F2L",
    quizSupported: false,
  },
  {
    id: "coll",
    puzzle: "3x3x3",
    name: "COLL",
    shortName: "COLL",
    count: 40,
    level: "Advanced",
    description: "Orient & permute LL corners when edges are oriented, leaving an EPLL or skip.",
    diagramMode: "FULL",
    quizSupported: true,
  },
  {
    id: "cmll",
    puzzle: "3x3x3",
    name: "CMLL",
    shortName: "CMLL",
    count: 42,
    level: "Advanced",
    description: "All 42 Corners of the Last Layer algorithms for Roux (ignoring M-slice).",
    diagramMode: "FULL",
    quizSupported: true,
  },
  {
    id: "wv",
    puzzle: "3x3x3",
    name: "Winter Variation",
    shortName: "WV",
    count: 27,
    level: "Advanced",
    description: "Insert the last F2L pair while orienting all LL corners to skip OLL.",
    diagramMode: "OLL",
    quizSupported: false,
  },
  {
    id: "sv",
    puzzle: "3x3x3",
    name: "Summer Variation",
    shortName: "SV",
    count: 27,
    level: "Advanced",
    description: "Orient LL corners while inserting a split last F2L pair (R U R' trigger).",
    diagramMode: "OLL",
    quizSupported: false,
  },
  {
    id: "ell",
    puzzle: "3x3x3",
    name: "ELL",
    shortName: "ELL",
    count: 25,
    level: "Advanced",
    description: "Orient and permute the 4 Last Layer edges when corners are already solved.",
    diagramMode: "FULL",
    quizSupported: false,
  },
  {
    id: "zbls",
    puzzle: "3x3x3",
    name: "ZBLS",
    shortName: "ZBLS",
    count: 303,
    level: "Expert",
    description: "All 303 Zborowski-Bruchem Last Slot cases across F2L slots 1–41 (orienting LL edges).",
    diagramMode: "F2L",
    quizSupported: false,
  },
  {
    id: "zbll",
    puzzle: "3x3x3",
    name: "ZBLL",
    shortName: "ZBLL",
    count: 472,
    level: "Expert",
    description: "All 472 1-Look Last Layer algorithms (T, U, L, H, Pi, Sune, Antisune) when LL edges are oriented.",
    diagramMode: "FULL",
    quizSupported: false,
  },

  // 2x2x2
  {
    id: "2x2-ortega-oll",
    puzzle: "2x2x2",
    name: "Ortega OLL",
    shortName: "Ortega OLL",
    count: 7,
    level: "Beginner",
    description: "Orient the top face on 2x2x2 after solving the first face (Ortega / Varasano).",
    diagramMode: "NONE",
    quizSupported: false,
  },
  {
    id: "2x2-ortega-pbl",
    puzzle: "2x2x2",
    name: "Ortega PBL",
    shortName: "Ortega PBL",
    count: 6,
    level: "Beginner",
    description: "Permute Both Layers simultaneously to finish 2x2x2.",
    diagramMode: "NONE",
    quizSupported: false,
  },
  {
    id: "2x2-cll",
    puzzle: "2x2x2",
    name: "2x2 CLL",
    shortName: "CLL",
    count: 40,
    level: "Intermediate",
    description: "Solve the entire 2x2 Last Layer in 1 look when the first layer is solved.",
    diagramMode: "NONE",
    quizSupported: false,
  },
  {
    id: "2x2-eg1",
    puzzle: "2x2x2",
    name: "EG-1",
    shortName: "EG-1",
    count: 40,
    level: "Advanced",
    description: "1-Look 2x2 finish when the bottom face has an adjacent corner swap.",
    diagramMode: "NONE",
    quizSupported: false,
  },
  {
    id: "2x2-eg2",
    puzzle: "2x2x2",
    name: "EG-2",
    shortName: "EG-2",
    count: 40,
    level: "Advanced",
    description: "1-Look 2x2 finish when the bottom face has a diagonal corner swap.",
    diagramMode: "NONE",
    quizSupported: false,
  },

  // 4x4x4
  {
    id: "4x4-oll-parity",
    puzzle: "4x4x4",
    name: "4x4 OLL Parity",
    shortName: "OLL Parity",
    count: 3,
    level: "Intermediate",
    description: "Standard 4x4x4 OLL edge-flip parity algorithms.",
    diagramMode: "NONE",
    quizSupported: false,
  },
  {
    id: "4x4-pll-parity",
    puzzle: "4x4x4",
    name: "4x4 PLL Parity",
    shortName: "PLL Parity",
    count: 22,
    level: "Intermediate",
    description: "4x4x4 PLL parity cases including direct parity-PLL combinations.",
    diagramMode: "NONE",
    quizSupported: false,
  },

  // 5x5x5
  {
    id: "5x5-l2c",
    puzzle: "5x5x5",
    name: "5x5 L2C",
    shortName: "5x5 L2C",
    count: 18,
    level: "Intermediate",
    description: "Last 2 Centers algorithms for 5x5x5 reduction.",
    diagramMode: "NONE",
    quizSupported: false,
  },
  {
    id: "5x5-l2e",
    puzzle: "5x5x5",
    name: "5x5 L2E",
    shortName: "5x5 L2E",
    count: 13,
    level: "Intermediate",
    description: "Last 2 Edges (including edge flip parity) for 5x5x5.",
    diagramMode: "NONE",
    quizSupported: false,
  },

  // Pyraminx
  {
    id: "pyra-l3e",
    puzzle: "pyraminx",
    name: "Pyraminx L3E",
    shortName: "L3E",
    count: 5,
    level: "Beginner",
    description: "Last 3 Edges for Layer-by-Layer Pyraminx.",
    diagramMode: "NONE",
    quizSupported: false,
  },
  {
    id: "pyra-l4e",
    puzzle: "pyraminx",
    name: "Pyraminx L4E",
    shortName: "L4E",
    count: 37,
    level: "Intermediate",
    description: "Last 4 Edges (intuitive/algorithmic V-first Pyraminx finish).",
    diagramMode: "NONE",
    quizSupported: false,
  },

  // Skewb
  {
    id: "skewb-sarah",
    puzzle: "skewb",
    name: "Sarah's Advanced",
    shortName: "Sarah Adv",
    count: 131,
    level: "Advanced",
    description: "Full Sarah's Advanced 1-look Skewb algorithms after first face.",
    diagramMode: "NONE",
    quizSupported: false,
  },

  // Megaminx
  {
    id: "mega-eo",
    puzzle: "megaminx",
    name: "Megaminx EO",
    shortName: "Mega EO",
    count: 3,
    level: "Beginner",
    description: "Orient the 5 Last Layer edges on Megaminx.",
    diagramMode: "NONE",
    quizSupported: false,
  },
  {
    id: "mega-co",
    puzzle: "megaminx",
    name: "Megaminx CO",
    shortName: "Mega CO",
    count: 16,
    level: "Intermediate",
    description: "Orient the 5 Last Layer corners on Megaminx.",
    diagramMode: "NONE",
    quizSupported: false,
  },
  {
    id: "mega-ep",
    puzzle: "megaminx",
    name: "Megaminx EP",
    shortName: "Mega EP",
    count: 5,
    level: "Intermediate",
    description: "Permute the 5 Last Layer edges on Megaminx.",
    diagramMode: "NONE",
    quizSupported: false,
  },
  {
    id: "mega-cp",
    puzzle: "megaminx",
    name: "Megaminx CP",
    shortName: "Mega CP",
    count: 15,
    level: "Intermediate",
    description: "Permute the 5 Last Layer corners on Megaminx.",
    diagramMode: "NONE",
    quizSupported: false,
  },

  // Square-1
  {
    id: "sq1-cs",
    puzzle: "square1",
    name: "SQ-1 Cube Shape",
    shortName: "SQ1 CS",
    count: 168,
    level: "Intermediate",
    description: "All Square-1 Cube Shape (CS) cases to return to cube form.",
    diagramMode: "NONE",
    quizSupported: false,
  },
  {
    id: "sq1-co",
    puzzle: "square1",
    name: "SQ-1 CO",
    shortName: "SQ1 CO",
    count: 7,
    level: "Beginner",
    description: "Corner Orientation for Vandenbergh Square-1.",
    diagramMode: "NONE",
    quizSupported: false,
  },
  {
    id: "sq1-eo",
    puzzle: "square1",
    name: "SQ-1 EO",
    shortName: "SQ1 EO",
    count: 7,
    level: "Beginner",
    description: "Edge Orientation for Vandenbergh Square-1.",
    diagramMode: "NONE",
    quizSupported: false,
  },
  {
    id: "sq1-cp",
    puzzle: "square1",
    name: "SQ-1 CP",
    shortName: "SQ1 CP",
    count: 8,
    level: "Intermediate",
    description: "Corner Permutation for Square-1.",
    diagramMode: "NONE",
    quizSupported: false,
  },
  {
    id: "sq1-ep",
    puzzle: "square1",
    name: "SQ-1 EP",
    shortName: "SQ1 EP",
    count: 49,
    level: "Advanced",
    description: "Edge Permutation for Square-1 (non-parity & parity EPs).",
    diagramMode: "NONE",
    quizSupported: false,
  },
  {
    id: "sq1-parity",
    puzzle: "square1",
    name: "SQ-1 Parity",
    shortName: "SQ1 Parity",
    count: 5,
    level: "Intermediate",
    description: "Essential Square-1 adjacent & opposite edge parity algorithms.",
    diagramMode: "NONE",
    quizSupported: false,
  },
];

// ---------------------------------------------------------------------------
// 2-LOOK OLL (10 cases)
// ---------------------------------------------------------------------------
const TWO_LOOK_OLL: CuratedAlgCase[] = [
  {
    id: "2l-oll-line",
    set: "2look-oll",
    group: "Step 1: Edges (EO)",
    name: "Line (OLL 45)",
    algs: ["F R U R' U' F'"],
    diagramMode: "OLL",
    notes: "Hold the horizontal yellow bar left-to-right.",
    proCategory: "OLL",
    proCaseName: "OLL 45 (T)",
  },
  {
    id: "2l-oll-lshape",
    set: "2look-oll",
    group: "Step 1: Edges (EO)",
    name: "L-Shape (OLL 44)",
    algs: ["f R U R' U' f'", "F U R U' R' F'"],
    diagramMode: "OLL",
    notes: "Hold the L in front-right for wide f, or back-left for F U R U' R' F'.",
    proCategory: "OLL",
    proCaseName: "OLL 44",
  },
  {
    id: "2l-oll-dot",
    set: "2look-oll",
    group: "Step 1: Edges (EO)",
    name: "Dot (OLL 2)",
    algs: ["F R U R' U' F' f R U R' U' f'"],
    diagramMode: "OLL",
    notes: "Combines Line + L-Shape to orient all 4 edges at once.",
    proCategory: "OLL",
    proCaseName: "OLL 2",
  },
  {
    id: "2l-oll-sune",
    set: "2look-oll",
    group: "Step 2: Corners (OCLL)",
    name: "Sune (OLL 27)",
    algs: ["R U R' U R U2 R'"],
    diagramMode: "OLL",
    notes: "1 yellow corner on top (front-left) with yellow facing you on front-right.",
    proCategory: "OLL",
    proCaseName: "OLL 27 (Sune)",
  },
  {
    id: "2l-oll-antisune",
    set: "2look-oll",
    group: "Step 2: Corners (OCLL)",
    name: "Antisune (OLL 26)",
    algs: ["R U2 R' U' R U' R'", "L' U' L U' L' U2 L"],
    diagramMode: "OLL",
    notes: "Inverse of Sune.",
    proCategory: "OLL",
    proCaseName: "OLL 26 (Antisune)",
  },
  {
    id: "2l-oll-h",
    set: "2look-oll",
    group: "Step 2: Corners (OCLL)",
    name: "H / Double Headlights (OLL 21)",
    algs: ["R U2 R' U' R U R' U' R U' R'", "F R U R' U' R U R' U' R U R' U' F'"],
    diagramMode: "OLL",
    notes: "Headlights on both front and back.",
    proCategory: "OLL",
    proCaseName: "OLL 21 (H)",
  },
  {
    id: "2l-oll-pi",
    set: "2look-oll",
    group: "Step 2: Corners (OCLL)",
    name: "Pi / Bruno (OLL 22)",
    algs: ["R U2 R2 U' R2 U' R2 U2 R"],
    diagramMode: "OLL",
    notes: "Headlights on left, two opposite yellows on right.",
    proCategory: "OLL",
    proCaseName: "OLL 22 (Pi)",
  },
  {
    id: "2l-oll-headlights",
    set: "2look-oll",
    group: "Step 2: Corners (OCLL)",
    name: "U / Headlights (OLL 23)",
    algs: ["R2 D' R U2 R' D R U2 R", "R2 D R' U2 R D' R' U2 R'"],
    diagramMode: "OLL",
    notes: "Two yellow corners solved in back, headlights in front.",
    proCategory: "OLL",
    proCaseName: "OLL 23 (Headlights)",
  },
  {
    id: "2l-oll-t",
    set: "2look-oll",
    group: "Step 2: Corners (OCLL)",
    name: "T / Chameleon (OLL 24)",
    algs: ["r U R' U' r' F R F'"],
    diagramMode: "OLL",
    notes: "Two yellow corners solved on right, opposite stickers on left.",
    proCategory: "OLL",
    proCaseName: "OLL 24 (Chameleon)",
  },
  {
    id: "2l-oll-l",
    set: "2look-oll",
    group: "Step 2: Corners (OCLL)",
    name: "L / Bowtie (OLL 25)",
    algs: ["F' r U R' U' r' F R"],
    diagramMode: "OLL",
    notes: "Diagonal yellow corners solved on top.",
    proCategory: "OLL",
    proCaseName: "OLL 25 (Bowtie)",
  },
];

// ---------------------------------------------------------------------------
// 2-LOOK PLL (6 cases)
// ---------------------------------------------------------------------------
const TWO_LOOK_PLL: CuratedAlgCase[] = [
  {
    id: "2l-pll-adj",
    set: "2look-pll",
    group: "Step 1: Corners",
    name: "Adjacent Corners (T Perm)",
    algs: ["R U R' U' R' F R2 U' R' U' R U R' F'", "x R' U R' D2 R U' R' D2 R2 x'"],
    diagramMode: "PLL",
    notes: "Hold headlights on the left, swap the two right corners.",
    proCategory: "PLL",
    proCaseName: "T Perm",
  },
  {
    id: "2l-pll-diag",
    set: "2look-pll",
    group: "Step 1: Corners",
    name: "Diagonal Corners (Y Perm)",
    algs: ["F R U' R' U' R U R' F' R U R' U' R' F R F'"],
    diagramMode: "PLL",
    notes: "No headlights anywhere — swaps diagonal corners.",
    proCategory: "PLL",
    proCaseName: "Y Perm",
  },
  {
    id: "2l-pll-ua",
    set: "2look-pll",
    group: "Step 2: Edges (EPLL)",
    name: "Ua Perm (CCW Edges)",
    algs: ["M2 U M U2 M' U M2", "R U' R U R U R U' R' U' R2"],
    diagramMode: "PLL",
    notes: "Solved bar in back; 3 edges cycle counter-clockwise.",
    proCategory: "PLL",
    proCaseName: "Ua Perm",
  },
  {
    id: "2l-pll-ub",
    set: "2look-pll",
    group: "Step 2: Edges (EPLL)",
    name: "Ub Perm (CW Edges)",
    algs: ["M2 U' M U2 M' U' M2", "R2 U R U R' U' R' U' R' U R'"],
    diagramMode: "PLL",
    notes: "Solved bar in back; 3 edges cycle clockwise.",
    proCategory: "PLL",
    proCaseName: "Ub Perm",
  },
  {
    id: "2l-pll-h",
    set: "2look-pll",
    group: "Step 2: Edges (EPLL)",
    name: "H Perm (Opposite Edges)",
    algs: ["M2 U M2 U2 M2 U M2"],
    diagramMode: "PLL",
    notes: "Swaps front-back and left-right edges.",
    proCategory: "PLL",
    proCaseName: "H Perm",
  },
  {
    id: "2l-pll-z",
    set: "2look-pll",
    group: "Step 2: Edges (EPLL)",
    name: "Z Perm (Adjacent Edges)",
    algs: ["M' U M2 U M2 U M' U2 M2", "M2 U M2 U M' U2 M2 U2 M'"],
    diagramMode: "PLL",
    notes: "Swaps front-right and back-left edge pairs.",
    proCategory: "PLL",
    proCaseName: "Z Perm",
  },
];

// ---------------------------------------------------------------------------
// FULL PLL (21 cases)
// ---------------------------------------------------------------------------
const FULL_PLL: CuratedAlgCase[] = [
  // Edges Only (EPLL)
  {
    id: "pll-ua",
    set: "pll",
    group: "Edges Only (EPLL)",
    name: "Ua Perm",
    algs: ["M2 U M U2 M' U M2", "R U' R U R U R U' R' U' R2", "R2 U' S' U2 S U' R2"],
    diagramMode: "PLL",
    proCategory: "PLL",
    proCaseName: "Ua Perm",
  },
  {
    id: "pll-ub",
    set: "pll",
    group: "Edges Only (EPLL)",
    name: "Ub Perm",
    algs: ["M2 U' M U2 M' U' M2", "R2 U R U R' U' R' U' R' U R'", "R2 U S' U2 S U R2"],
    diagramMode: "PLL",
    proCategory: "PLL",
    proCaseName: "Ub Perm",
  },
  {
    id: "pll-h",
    set: "pll",
    group: "Edges Only (EPLL)",
    name: "H Perm",
    algs: ["M2 U M2 U2 M2 U M2", "M2 U' M2 U2 M2 U' M2"],
    diagramMode: "PLL",
    proCategory: "PLL",
    proCaseName: "H Perm",
  },
  {
    id: "pll-z",
    set: "pll",
    group: "Edges Only (EPLL)",
    name: "Z Perm",
    algs: ["M' U M2 U M2 U M' U2 M2", "M2 U M2 U M' U2 M2 U2 M'", "M2 U' M2 U' M' U2 M2 U2 M'"],
    diagramMode: "PLL",
    proCategory: "PLL",
    proCaseName: "Z Perm",
  },
  // Adjacent Corner Swap
  {
    id: "pll-aa",
    set: "pll",
    group: "Adjacent Corner Swap",
    name: "Aa Perm",
    algs: ["x R' U R' D2 R U' R' D2 R2 x'", "x L2 D2 L' U' L D2 L' U L' x'"],
    diagramMode: "PLL",
    proCategory: "PLL",
    proCaseName: "Aa Perm",
  },
  {
    id: "pll-ab",
    set: "pll",
    group: "Adjacent Corner Swap",
    name: "Ab Perm",
    algs: ["x R2 D2 R U R' D2 R U' R x'", "x' R U' R D2 R' U R D2 R2 x"],
    diagramMode: "PLL",
    proCategory: "PLL",
    proCaseName: "Ab Perm",
  },
  {
    id: "pll-t",
    set: "pll",
    group: "Adjacent Corner Swap",
    name: "T Perm",
    algs: ["R U R' U' R' F R2 U' R' U' R U R' F'"],
    diagramMode: "PLL",
    proCategory: "PLL",
    proCaseName: "T Perm",
  },
  {
    id: "pll-jb",
    set: "pll",
    group: "Adjacent Corner Swap",
    name: "Jb Perm",
    algs: ["R U R' F' R U R' U' R' F R2 U' R'"],
    diagramMode: "PLL",
    proCategory: "PLL",
    proCaseName: "Jb Perm",
  },
  {
    id: "pll-ja",
    set: "pll",
    group: "Adjacent Corner Swap",
    name: "Ja Perm",
    algs: ["x R2 F R F' R U2 r' U r U2 x'", "L' U' L F L' U' L U L F' L2 U L"],
    diagramMode: "PLL",
    proCategory: "PLL",
    proCaseName: "Ja Perm",
  },
  {
    id: "pll-f",
    set: "pll",
    group: "Adjacent Corner Swap",
    name: "F Perm",
    algs: ["R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R"],
    diagramMode: "PLL",
    proCategory: "PLL",
    proCaseName: "F Perm",
  },
  {
    id: "pll-ra",
    set: "pll",
    group: "Adjacent Corner Swap",
    name: "Ra Perm",
    algs: ["R U' R' U' R U R D R' U' R D' R' U2 R'", "R U R' F' R U2 R' U2 R' F R U R U2 R'"],
    diagramMode: "PLL",
    proCategory: "PLL",
    proCaseName: "Ra Perm",
  },
  {
    id: "pll-rb",
    set: "pll",
    group: "Adjacent Corner Swap",
    name: "Rb Perm",
    algs: ["R' U2 R U2 R' F R U R' U' R' F' R2", "R2 F R U R U' R' F' R U2 R' U2 R"],
    diagramMode: "PLL",
    proCategory: "PLL",
    proCaseName: "Rb Perm",
  },
  // Diagonal Corner Swap
  {
    id: "pll-e",
    set: "pll",
    group: "Diagonal Corner Swap",
    name: "E Perm",
    algs: ["x' R U' R' D R U R' D' R U R' D R U' R' D' x"],
    diagramMode: "PLL",
    proCategory: "PLL",
    proCaseName: "E Perm",
  },
  {
    id: "pll-y",
    set: "pll",
    group: "Diagonal Corner Swap",
    name: "Y Perm",
    algs: ["F R U' R' U' R U R' F' R U R' U' R' F R F'"],
    diagramMode: "PLL",
    proCategory: "PLL",
    proCaseName: "Y Perm",
  },
  {
    id: "pll-v",
    set: "pll",
    group: "Diagonal Corner Swap",
    name: "V Perm",
    algs: ["R' U R' U' y R' F' R2 U' R' U R' F R F", "R' U R' U' R D' R' D R' U D' R2 U' R2 D R2"],
    diagramMode: "PLL",
    proCategory: "PLL",
    proCaseName: "V Perm",
  },
  {
    id: "pll-na",
    set: "pll",
    group: "Diagonal Corner Swap",
    name: "Na Perm",
    algs: ["R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'", "F' R U R' U' R' F R2 F U' R' U' R U F' R'"],
    diagramMode: "PLL",
    proCategory: "PLL",
    proCaseName: "Na Perm",
  },
  {
    id: "pll-nb",
    set: "pll",
    group: "Diagonal Corner Swap",
    name: "Nb Perm",
    algs: ["R' U R U' R' F' U' F R U R' F R' F' R U' R", "r' D' F r U' r' F' D r2 U r' U' r' F r F'"],
    diagramMode: "PLL",
    proCategory: "PLL",
    proCaseName: "Nb Perm",
  },
  // G Perms
  {
    id: "pll-ga",
    set: "pll",
    group: "G Perms",
    name: "Ga Perm",
    algs: ["R2 U R' U R' U' R U' R2 D U' R' U R D'", "R2 u R' U R' U' R u' R2 y' R' U R"],
    diagramMode: "PLL",
    proCategory: "PLL",
    proCaseName: "Ga Perm",
  },
  {
    id: "pll-gb",
    set: "pll",
    group: "G Perms",
    name: "Gb Perm",
    algs: ["R' U' R U D' R2 U R' U R U' R U' R2 D", "F' U' F R2 u R' U R U' R u' R2"],
    diagramMode: "PLL",
    proCategory: "PLL",
    proCaseName: "Gb Perm",
  },
  {
    id: "pll-gc",
    set: "pll",
    group: "G Perms",
    name: "Gc Perm",
    algs: ["R2 U' R U' R U R' U R2 D' U R U' R' D", "R2 F2 R U2 R U2 R' F R U R' U' R' F R2"],
    diagramMode: "PLL",
    proCategory: "PLL",
    proCaseName: "Gc Perm",
  },
  {
    id: "pll-gd",
    set: "pll",
    group: "G Perms",
    name: "Gd Perm",
    algs: ["R U R' U' D R2 U' R U' R' U R' U R2 D'", "R U R' y' R2 u' R U' R' U R' u R2"],
    diagramMode: "PLL",
    proCategory: "PLL",
    proCaseName: "Gd Perm",
  },
];

// ---------------------------------------------------------------------------
// FULL OLL (57 cases)
// ---------------------------------------------------------------------------
const FULL_OLL_RAW: Array<[number, string, string, string, string[]]> = [
  // [num, group, displayName, proCaseName, algs]
  [21, "Cross (OCLL)", "OLL 21 (H)", "OLL 21 (H)", ["R U2 R' U' R U R' U' R U' R'", "F R U R' U' R U R' U' R U R' U' F'"]],
  [22, "Cross (OCLL)", "OLL 22 (Pi)", "OLL 22 (Pi)", ["R U2 R2 U' R2 U' R2 U2 R"]],
  [23, "Cross (OCLL)", "OLL 23 (Headlights)", "OLL 23 (Headlights)", ["R2 D' R U2 R' D R U2 R", "R2 D R' U2 R D' R' U2 R'"]],
  [24, "Cross (OCLL)", "OLL 24 (Chameleon)", "OLL 24 (Chameleon)", ["r U R' U' r' F R F'"]],
  [25, "Cross (OCLL)", "OLL 25 (Bowtie)", "OLL 25 (Bowtie)", ["F' r U R' U' r' F R"]],
  [26, "Cross (OCLL)", "OLL 26 (Antisune)", "OLL 26 (Antisune)", ["R U2 R' U' R U' R'", "L' U' L U' L' U2 L"]],
  [27, "Cross (OCLL)", "OLL 27 (Sune)", "OLL 27 (Sune)", ["R U R' U R U2 R'"]],

  [1, "Dot", "OLL 1", "OLL 1", ["R U2 R2 F R F' U2 R' F R F'"]],
  [2, "Dot", "OLL 2", "OLL 2", ["F R U R' U' F' f R U R' U' f'", "r U r' U2 r U2 R' U2 R U' r'"]],
  [3, "Dot", "OLL 3", "OLL 3", ["f R U R' U' f' U' F R U R' U' F'", "r' R2 U R' U r U2 r' U M'"]],
  [4, "Dot", "OLL 4", "OLL 4", ["f R U R' U' f' U F R U R' U' F'", "M U' r U2 r' U' R U' R2 r"]],
  [17, "Dot", "OLL 17", "OLL 17", ["R U R' U R' F R F' U2 R' F R F'", "F R' F' R2 r' U R U' R' U' M'"]],
  [18, "Dot", "OLL 18", "OLL 18", ["r U R' U R U2 r2 U' R U' R' U2 r", "R U2 R2 F R F' U2 M' U R U' r'"]],
  [19, "Dot", "OLL 19", "OLL 19", ["r' R U R U R' U' M' R' F R F'", "S' R U R' S U' R' F R F'"]],
  [20, "Dot", "OLL 20", "OLL 20", ["r U R' U' M2 U R U' R' U' M'", "M U R U R' U' M2 U R U' r'"]],

  [33, "T Shapes", "OLL 33 (Key)", "OLL 33", ["R U R' U' R' F R F'"]],
  [45, "T Shapes", "OLL 45 (T)", "OLL 45 (T)", ["F R U R' U' F'"]],

  [5, "Square", "OLL 5", "OLL 5", ["r' U2 R U R' U r"]],
  [6, "Square", "OLL 6", "OLL 6", ["r U2 R' U' R U' r'"]],

  [34, "C Shapes", "OLL 34", "OLL 34", ["R U R2 U' R' F R U R U' F'"]],
  [46, "C Shapes", "OLL 46", "OLL 46", ["R' U' R' F R F' U R"]],

  [36, "W Shapes", "OLL 36", "OLL 36", ["L' U' L U' L' U L U L F' L' F", "R' U' R U' R' U R U l U' R' U x"]],
  [38, "W Shapes", "OLL 38", "OLL 38", ["R U R' U R U' R' U' R' F R F'"]],

  [28, "All Corners", "OLL 28", "OLL 28", ["r U R' U' r' R U R U' R'", "M' U M U2 M' U M"]],
  [57, "All Corners", "OLL 57 (H-Edges)", "OLL 57", ["R U R' U' M' U R U' r'"]],

  [31, "P Shapes", "OLL 31", "OLL 31", ["R' U' F U R U' R' F' R"]],
  [32, "P Shapes", "OLL 32", "OLL 32", ["S R U R' U' R' F R f'", "L U F' U' L' U L F L'"]],
  [43, "P Shapes", "OLL 43", "OLL 43", ["F' U' L' U L F", "R' U' F' U F R"]],
  [44, "P Shapes", "OLL 44", "OLL 44", ["F U R U' R' F'", "f R U R' U' f'"]],

  [51, "I (Line) Shapes", "OLL 51", "OLL 51", ["f R U R' U' R U R' U' f'"]],
  [52, "I (Line) Shapes", "OLL 52", "OLL 52", ["R U R' U R U' B U' B' R'", "R' F' U' F U' R U R' U R"]],
  [55, "I (Line) Shapes", "OLL 55", "OLL 55", ["R' F R U R U' R2 F' R2 U' R' U R U R'", "r U2 R2 F R F' U2 r' F R F'"]],
  [56, "I (Line) Shapes", "OLL 56", "OLL 56", ["r U r' U R U' R' U R U' R' r U' r'"]],

  [9, "Fish Shapes", "OLL 9", "OLL 9", ["R U R' U' R' F R2 U R' U' F'"]],
  [10, "Fish Shapes", "OLL 10", "OLL 10", ["R U R' U R' F R F' R U2 R'"]],
  [35, "Fish Shapes", "OLL 35", "OLL 35", ["R U2 R2 F R F' R U2 R'"]],
  [37, "Fish Shapes", "OLL 37", "OLL 37", ["F R' F' R U R U' R'", "F R U' R' U' R U R' F'"]],

  [13, "Knight Move", "OLL 13", "OLL 13", ["F U R U' R2 F' R U R U' R'", "r U' r' U' r U r' F' U F"]],
  [14, "Knight Move", "OLL 14", "OLL 14", ["R' F R U R' F' R F U' F'"]],
  [15, "Knight Move", "OLL 15", "OLL 15", ["r' U' r R' U' R U r' U r"]],
  [16, "Knight Move", "OLL 16", "OLL 16", ["r U r' R U R' U' r U' r'"]],

  [29, "Awkward", "OLL 29", "OLL 29", ["R U R' U' R U' R' F' U' F R U R'", "r2 D' r U r' D r2 U' r' U' r"]],
  [30, "Awkward", "OLL 30", "OLL 30", ["F R' F R2 U' R' U' R U R' F2", "f R U R2 U' R' U R2 U' R' f'"]],
  [41, "Awkward", "OLL 41", "OLL 41", ["R U R' U R U2 R' F R U R' U' F'"]],
  [42, "Awkward", "OLL 42", "OLL 42", ["R' U' R U' R' U2 R F R U R' U' F'"]],

  [7, "Lightning", "OLL 7", "OLL 7", ["r U R' U R U2 r'"]],
  [8, "Lightning", "OLL 8", "OLL 8", ["r' U' R U' R' U2 r"]],
  [11, "Lightning", "OLL 11", "OLL 11", ["r U R' U R' F R F' R U2 r'"]],
  [12, "Lightning", "OLL 12", "OLL 12", ["M' R' U' R U' R' U2 R U' R r'", "F R U R' U' F' U F R U R' U' F'"]],
  [39, "Lightning", "OLL 39", "OLL 39", ["L F' L' U' L U F U' L'", "f' r U r' U' r' F r S"]],
  [40, "Lightning", "OLL 40", "OLL 40", ["R' F R U R' U' F' U R"]],

  [47, "L Shapes", "OLL 47", "OLL 47", ["F' L' U' L U L' U' L U F", "R' U' R' F R F' R' F R F' U R"]],
  [48, "L Shapes", "OLL 48", "OLL 48", ["F R U R' U' R U R' U' F'"]],
  [49, "L Shapes", "OLL 49", "OLL 49", ["r U' r2 U r2 U r2 U' r"]],
  [50, "L Shapes", "OLL 50", "OLL 50", ["r' U r2 U' r2 U' r2 U r'"]],
  [53, "L Shapes", "OLL 53", "OLL 53", ["r' U' R U' R' U R U' R' U2 r", "l' U2 L U L' U' L U L' U l"]],
  [54, "L Shapes", "OLL 54", "OLL 54", ["r U R' U R U' R' U R U2 r'"]],
];

const FULL_OLL: CuratedAlgCase[] = FULL_OLL_RAW.map(([num, group, name, proCaseName, algs]) => ({
  id: `oll-${num}`,
  set: "oll",
  group,
  name,
  algs,
  diagramMode: "OLL",
  proCategory: "OLL",
  proCaseName,
}));

// ---------------------------------------------------------------------------
// F2L (41 Standard Cases — Front-Right Slot)
// ---------------------------------------------------------------------------
const F2L_RAW: Array<[number, string, string[]]> = [
  // Basic Inserts (1-4)
  [1, "Basic Inserts", ["U R U' R'", "R' F R F'"]],
  [2, "Basic Inserts", ["y' U' R' U R", "F R' F' R"]],
  [3, "Basic Inserts", ["y' R' U' R", "F' U' F"]],
  [4, "Basic Inserts", ["R U R'"]],
  // Corner & Edge in U — Separated (5-10)
  [5, "Separated in U", ["U' R U R' U2 R U' R'"]],
  [6, "Separated in U", ["U' r U' R' U R U r'", "y' U R' U' R U2 R' U R"]],
  [7, "Separated in U", ["U' R U2 R' U2 R U' R'"]],
  [8, "Separated in U", ["y' U R' U2 R U2 R' U R", "r' U2 R2 U R2 U r"]],
  [9, "Separated in U", ["U' R U' R' U y' R' U' R", "F R U R' U' F' R U' R'"]],
  [10, "Separated in U", ["U' R U R' U R U R'"]],
  // Corner & Edge in U — Connected (11-16)
  [11, "Connected in U", ["U' R U2 R' U y' R' U' R", "y' R U2 R2 U' R2 U' R'"]],
  [12, "Connected in U", ["R U' R' U R U' R' U2 R U' R'", "R' U2 R2 U R2 U R"]],
  [13, "Connected in U", ["y' U R' U R U' R' U' R", "U' R U' R' U R U R'"]],
  [14, "Connected in U", ["U' R U' R' U R U R'"]],
  [15, "Connected in U", ["R U R' U2 R U' R' U R U' R'", "M U L F' L' U' M'"]],
  [16, "Connected in U", ["R U' R' U2 y' R' U' R", "U R U' R' U' F' U F"]],
  // White Facing Up (17-24)
  [17, "White Facing Up", ["R U2 R' U' R U R'"]],
  [18, "White Facing Up", ["y' R' U2 R U R' U' R", "R' F R F' R U' R' U R U' R'"]],
  [19, "White Facing Up", ["U R U2 R' U R U' R'"]],
  [20, "White Facing Up", ["y' U' R' U2 R U' R' U R"]],
  [21, "White Facing Up", ["U2 R U R' U R U' R'", "R U' R' U2 R U R'"]],
  [22, "White Facing Up", ["r U' r' U2 r U r'", "y' U2 R' U' R U' R' U R"]],
  [23, "White Facing Up", ["U R U' R' U' R U' R' U R U' R'", "R U R' U2 R U R' U' R U R'"]],
  [24, "White Facing Up", ["F U R U' R' F' R U' R'", "U' R U R2 F R F' R U' R'"]],
  // Corner in Slot, Edge in U (25-30)
  [25, "Corner in Slot", ["U' R' F R F' R U R'", "R U' R' U y' R' U R"]],
  [26, "Corner in Slot", ["U R U' R' U' F' U F", "U R U' R' y' U' R' U R"]],
  [27, "Corner in Slot", ["R U' R' U R U' R'"]],
  [28, "Corner in Slot", ["R U R' U' F R' F' R", "y' R' U R U' R' U R"]],
  [29, "Corner in Slot", ["R' F R F' R' F R F'", "y' R' U' R U R' U' R"]],
  [30, "Corner in Slot", ["R U R' U' R U R'"]],
  // Edge in Slot, Corner in U (31-36)
  [31, "Edge in Slot", ["U' R' F R F' R U' R'", "R U' R' U y' R' U R"]],
  [32, "Edge in Slot", ["R U R' U' R U R' U' R U R'", "U R U' R' U R U' R' U R U' R'"]],
  [33, "Edge in Slot", ["U' R U' R' U2 R U' R'"]],
  [34, "Edge in Slot", ["U R U R' U2 R U R'", "U' R U2 R' U R U R'"]],
  [35, "Edge in Slot", ["U' R U R' U y' R' U' R", "U2 R U' R' U' F' U' F"]],
  [36, "Edge in Slot", ["U2 R' F R F' U2 R U R'", "U F' U' F U' R U R'"]],
  // Both in Slot (37-41)
  [37, "Both in Slot", ["R U' R' U y' R' U2 R U2 R' U R", "R2 U2 F R2 F' U2 R' U R'"]],
  [38, "Both in Slot", ["R U' R' U' R U R' U2 R U' R'"]],
  [39, "Both in Slot", ["R U' R' U R U2 R' U R U' R'"]],
  [40, "Both in Slot", ["R U' R' F' U' F U' R U R'", "r U' r' U2 r U r' R U R'"]],
  [41, "Both in Slot", ["R U R' U' R U' R' U2 y' R' U' R", "R U' R' U' R U' R' U y' R' U' R"]],
];

const F2L_CASES: CuratedAlgCase[] = F2L_RAW.map(([num, group, algs]) => ({
  id: `f2l-${num}`,
  set: "f2l",
  group,
  name: `F2L ${num}`,
  algs,
  diagramMode: "F2L",
}));

// ---------------------------------------------------------------------------
// COLL (Curated Standard CFOP/ZZ Sets: H, Pi, T, U, L)
// ---------------------------------------------------------------------------
const COLL_CASES: CuratedAlgCase[] = [
  // H Set (4 cases)
  {
    id: "coll-h1",
    set: "coll",
    group: "H Set",
    name: "COLL H1",
    algs: ["R U R' U R U' R' U R U2 R'"],
    diagramMode: "FULL",
    proCategory: "COLL",
  },
  {
    id: "coll-h2",
    set: "coll",
    group: "H Set",
    name: "COLL H2",
    algs: ["F R U' R' U R U2 R' U' R U R' U' F'"],
    diagramMode: "FULL",
    proCategory: "COLL",
  },
  {
    id: "coll-h3",
    set: "coll",
    group: "H Set",
    name: "COLL H3",
    algs: ["R U R' U R U L' U R' U' L"],
    diagramMode: "FULL",
    proCategory: "COLL",
  },
  {
    id: "coll-h4",
    set: "coll",
    group: "H Set",
    name: "COLL H4",
    algs: ["F R U R' U' R U R' U' R U R' U' F'"],
    diagramMode: "FULL",
    proCategory: "COLL",
  },
  // Pi Set (6 cases)
  {
    id: "coll-pi1",
    set: "coll",
    group: "Pi Set",
    name: "COLL Pi1",
    algs: ["R U2 R2 U' R2 U' R2 U2 R"],
    diagramMode: "FULL",
    proCategory: "COLL",
  },
  {
    id: "coll-pi2",
    set: "coll",
    group: "Pi Set",
    name: "COLL Pi2",
    algs: ["F U R U' R' U R U' R2 F' R U R U' R'"],
    diagramMode: "FULL",
    proCategory: "COLL",
  },
  {
    id: "coll-pi3",
    set: "coll",
    group: "Pi Set",
    name: "COLL Pi3",
    algs: ["R' U' F' R U R' U' R' F R2 U2 R' U2 R"],
    diagramMode: "FULL",
    proCategory: "COLL",
  },
  {
    id: "coll-pi4",
    set: "coll",
    group: "Pi Set",
    name: "COLL Pi4",
    algs: ["R U R' U' R' F R2 U R' U' R U R' U' F'"],
    diagramMode: "FULL",
    proCategory: "COLL",
  },
  {
    id: "coll-pi5",
    set: "coll",
    group: "Pi Set",
    name: "COLL Pi5",
    algs: ["R U' L' U R' U L U L' U L"],
    diagramMode: "FULL",
    proCategory: "COLL",
  },
  {
    id: "coll-pi6",
    set: "coll",
    group: "Pi Set",
    name: "COLL Pi6",
    algs: ["R' U2 R U R' U R2 U2 R' U' R U' R'"],
    diagramMode: "FULL",
    proCategory: "COLL",
  },
  // T Set (6 cases)
  {
    id: "coll-t1",
    set: "coll",
    group: "T Set",
    name: "COLL T1",
    algs: ["R U2 R' U' R U' R2 U2 R U R' U R"],
    diagramMode: "FULL",
    proCategory: "COLL",
  },
  {
    id: "coll-t2",
    set: "coll",
    group: "T Set",
    name: "COLL T2",
    algs: ["R' U R U2 R' L' U R U' L"],
    diagramMode: "FULL",
    proCategory: "COLL",
  },
  {
    id: "coll-t3",
    set: "coll",
    group: "T Set",
    name: "COLL T3",
    algs: ["R' F' r U R U' r' F"],
    diagramMode: "FULL",
    proCategory: "COLL",
  },
  {
    id: "coll-t4",
    set: "coll",
    group: "T Set",
    name: "COLL T4",
    algs: ["F R U R' U' R U' R' U' R U R' F'"],
    diagramMode: "FULL",
    proCategory: "COLL",
  },
  {
    id: "coll-t5",
    set: "coll",
    group: "T Set",
    name: "COLL T5",
    algs: ["r U R' U' r' F R F'"],
    diagramMode: "FULL",
    proCategory: "COLL",
  },
  {
    id: "coll-t6",
    set: "coll",
    group: "T Set",
    name: "COLL T6",
    algs: ["R' U R2 D r' U2 r D' R2 U' R"],
    diagramMode: "FULL",
    proCategory: "COLL",
  },
  // U Set (6 cases)
  {
    id: "coll-u1",
    set: "coll",
    group: "U Set",
    name: "COLL U1",
    algs: ["R U R' U R U2 R2 U' R U' R' U2 R"],
    diagramMode: "FULL",
    proCategory: "COLL",
  },
  {
    id: "coll-u2",
    set: "coll",
    group: "U Set",
    name: "COLL U2",
    algs: ["R' U' R U' R' U2 R2 U R' U R U2 R'"],
    diagramMode: "FULL",
    proCategory: "COLL",
  },
  {
    id: "coll-u3",
    set: "coll",
    group: "U Set",
    name: "COLL U3",
    algs: ["R2 D R' U2 R D' R' U2 R'"],
    diagramMode: "FULL",
    proCategory: "COLL",
  },
  {
    id: "coll-u4",
    set: "coll",
    group: "U Set",
    name: "COLL U4",
    algs: ["F R U' R' U R U R' U R U' R' F'"],
    diagramMode: "FULL",
    proCategory: "COLL",
  },
  {
    id: "coll-u5",
    set: "coll",
    group: "U Set",
    name: "COLL U5",
    algs: ["R2 D' R U2 R' D R U2 R"],
    diagramMode: "FULL",
    proCategory: "COLL",
  },
  {
    id: "coll-u6",
    set: "coll",
    group: "U Set",
    name: "COLL U6",
    algs: ["R2 D' R U R' D R U R U' R' U' R"],
    diagramMode: "FULL",
    proCategory: "COLL",
  },
  // L Set (6 cases)
  {
    id: "coll-l1",
    set: "coll",
    group: "L Set",
    name: "COLL L1",
    algs: ["R U2 R' U' R U R' U' R U R' U' R U' R'"],
    diagramMode: "FULL",
    proCategory: "COLL",
  },
  {
    id: "coll-l2",
    set: "coll",
    group: "L Set",
    name: "COLL L2",
    algs: ["R' U2 R' D' R U2 R' D R2"],
    diagramMode: "FULL",
    proCategory: "COLL",
  },
  {
    id: "coll-l3",
    set: "coll",
    group: "L Set",
    name: "COLL L3",
    algs: ["R U2 R D R' U2 R D' R2"],
    diagramMode: "FULL",
    proCategory: "COLL",
  },
  {
    id: "coll-l4",
    set: "coll",
    group: "L Set",
    name: "COLL L4",
    algs: ["F R' F' r U R U' r'"],
    diagramMode: "FULL",
    proCategory: "COLL",
  },
  {
    id: "coll-l5",
    set: "coll",
    group: "L Set",
    name: "COLL L5",
    algs: ["F' r U R' U' r' F R"],
    diagramMode: "FULL",
    proCategory: "COLL",
  },
  {
    id: "coll-l6",
    set: "coll",
    group: "L Set",
    name: "COLL L6",
    algs: ["r U2 R2 F R F' R U2 r'"],
    diagramMode: "FULL",
    proCategory: "COLL",
  },
];

// ---------------------------------------------------------------------------
// ZBLS / VHLS (Curated High-Utility Edge-Control Last Slot Cases)
// Inspired by speedcubingtips.eu ZBLS / standard VHLS
// ---------------------------------------------------------------------------
const ZBLS_CASES: CuratedAlgCase[] = [
  // Pair Ready (R U' R' type)
  {
    id: "zbls-pair-0",
    set: "zbls",
    group: "Connected Pair (R U' R')",
    name: "ZBLS Pair — 4 Edges Oriented",
    algs: ["U R U' R'"],
    diagramMode: "F2L",
    notes: "All 4 LL edges already oriented — simple insert.",
  },
  {
    id: "zbls-pair-sledge",
    set: "zbls",
    group: "Connected Pair (R U' R')",
    name: "ZBLS Pair — Sledgehammer (Flip UF+UR)",
    algs: ["R' F R F'"],
    diagramMode: "F2L",
    notes: "Classic sledgehammer — flips UF and UR edges while inserting.",
  },
  {
    id: "zbls-pair-flip-ul-ub",
    set: "zbls",
    group: "Connected Pair (R U' R')",
    name: "ZBLS Pair — Flip UL+UB",
    algs: ["U' F' U' F U R U' R'", "U2 R' F R F' U R U' R'"],
    diagramMode: "F2L",
    notes: "Orients back/left edges before inserting.",
  },
  {
    id: "zbls-pair-flip-uf-ub",
    set: "zbls",
    group: "Connected Pair (R U' R')",
    name: "ZBLS Pair — Opposite Edges (UF+UB)",
    algs: ["R U' R' U' F' U F", "U' R U R2 F R F'"],
    diagramMode: "F2L",
    notes: "Solves opposite unoriented edges.",
  },
  {
    id: "zbls-pair-flip-all",
    set: "zbls",
    group: "Connected Pair (R U' R')",
    name: "ZBLS Pair — 0 Edges Oriented (Dot Avoid)",
    algs: ["R U' R' d R' U' R U' R' U' R", "U R U' R' U' R' F R F' U R U' R'"],
    diagramMode: "F2L",
    notes: "Avoids Dot OLL completely by orienting all 4 edges.",
  },
  // Split Pair (R U R' type)
  {
    id: "zbls-split-0",
    set: "zbls",
    group: "Split Pair (R U R')",
    name: "ZBLS Split — 4 Edges Oriented",
    algs: ["R U R'"],
    diagramMode: "F2L",
    notes: "All edges oriented — standard insert.",
  },
  {
    id: "zbls-split-hedge",
    set: "zbls",
    group: "Split Pair (R U R')",
    name: "ZBLS Split — Flip UF+UR (Wide)",
    algs: ["r U R' U' M", "U' F' U F"],
    diagramMode: "F2L",
    notes: "Fast M-slice edge control insert!",
  },
  {
    id: "zbls-split-back",
    set: "zbls",
    group: "Split Pair (R U R')",
    name: "ZBLS Split — Flip UL+UB",
    algs: ["U R U' R' U' F' U F"],
    diagramMode: "F2L",
  },
  {
    id: "zbls-split-opp",
    set: "zbls",
    group: "Split Pair (R U R')",
    name: "ZBLS Split — Opposite Edges",
    algs: ["U' F' U2 F U' R U R'", "R U2 R' U' F' U F"],
    diagramMode: "F2L",
  },
  {
    id: "zbls-split-dot",
    set: "zbls",
    group: "Split Pair (R U R')",
    name: "ZBLS Split — 0 Edges Oriented",
    algs: ["R U' R' U2 F' U' F", "r U' r' U2 r U r' R U R'"],
    diagramMode: "F2L",
    notes: "Turns a 0-edge (Dot) case into a full yellow cross!",
  },
  // Hedge / Back-Slot Pair
  {
    id: "zbls-hedge-1",
    set: "zbls",
    group: "Hedgeslammer / F-Insert",
    name: "ZBLS — Hedgeslammer (F R' F' R)",
    algs: ["F R' F' R"],
    diagramMode: "F2L",
    notes: "Inverse of sledgehammer — great for orienting 2 edges.",
  },
  {
    id: "zbls-corner-slot-1",
    set: "zbls",
    group: "Corner / Edge in Slot",
    name: "ZBLS — Corner in Slot EO",
    algs: ["U' R' F R F' R U R'"],
    diagramMode: "F2L",
  },
  {
    id: "zbls-edge-slot-1",
    set: "zbls",
    group: "Corner / Edge in Slot",
    name: "ZBLS — Edge in Slot EO",
    algs: ["R U' R' U' F' U F"],
    diagramMode: "F2L",
  },
];

// ---------------------------------------------------------------------------
// ZBLL (Curated Core High-Frequency 1-Look LL Cases)
// ---------------------------------------------------------------------------
const ZBLL_CASES: CuratedAlgCase[] = [
  // T ZBLL
  {
    id: "zbll-t-1",
    set: "zbll",
    group: "T ZBLL",
    name: "ZBLL T — Solved Corners + Opp Edges",
    algs: ["R U R' U R U2 R' L' U' L U' L' U2 L"],
    diagramMode: "FULL",
    notes: "Sune + Left Sune!",
    proCategory: "ZBLL",
  },
  {
    id: "zbll-t-2",
    set: "zbll",
    group: "T ZBLL",
    name: "ZBLL T — 2-Gen Sune Combo",
    algs: ["R U2 R' U' R U' R2 U2 R U R' U R"],
    diagramMode: "FULL",
    notes: "Pure 2-gen <R, U> ZBLL!",
    proCategory: "ZBLL",
  },
  {
    id: "zbll-t-3",
    set: "zbll",
    group: "T ZBLL",
    name: "ZBLL T — Inverse 2-Gen",
    algs: ["R' U' R U' R' U2 R2 U R' U R U2 R'"],
    diagramMode: "FULL",
    proCategory: "ZBLL",
  },
  {
    id: "zbll-t-4",
    set: "zbll",
    group: "T ZBLL",
    name: "ZBLL T — Chameleon",
    algs: ["r U R' U' r' F R F'"],
    diagramMode: "FULL",
    notes: "Direct 8-move 1LLL when edges match!",
    proCategory: "ZBLL",
  },
  // U ZBLL
  {
    id: "zbll-u-1",
    set: "zbll",
    group: "U ZBLL",
    name: "ZBLL U — 2-Gen Niklas-Sune",
    algs: ["R U R' U R U2 R2 U' R U' R' U2 R"],
    diagramMode: "FULL",
    proCategory: "ZBLL",
  },
  {
    id: "zbll-u-2",
    set: "zbll",
    group: "U ZBLL",
    name: "ZBLL U — Headlights Commutator",
    algs: ["R2 D' R U2 R' D R U2 R"],
    diagramMode: "FULL",
    proCategory: "ZBLL",
  },
  {
    id: "zbll-u-3",
    set: "zbll",
    group: "U ZBLL",
    name: "ZBLL U — Mirror Commutator",
    algs: ["R2 D R' U2 R D' R' U2 R'"],
    diagramMode: "FULL",
    proCategory: "ZBLL",
  },
  {
    id: "zbll-u-4",
    set: "zbll",
    group: "U ZBLL",
    name: "ZBLL U — F-Sexy-Reverse",
    algs: ["F R U' R' U R U R' U R U' R' F'"],
    diagramMode: "FULL",
    proCategory: "ZBLL",
  },
  // L ZBLL
  {
    id: "zbll-l-1",
    set: "zbll",
    group: "L ZBLL",
    name: "ZBLL L — Bowtie",
    algs: ["F' r U R' U' r' F R"],
    diagramMode: "FULL",
    proCategory: "ZBLL",
  },
  {
    id: "zbll-l-2",
    set: "zbll",
    group: "L ZBLL",
    name: "ZBLL L — Commutator A",
    algs: ["R' U2 R' D' R U2 R' D R2"],
    diagramMode: "FULL",
    proCategory: "ZBLL",
  },
  {
    id: "zbll-l-3",
    set: "zbll",
    group: "L ZBLL",
    name: "ZBLL L — Commutator B",
    algs: ["R U2 R D R' U2 R D' R2"],
    diagramMode: "FULL",
    proCategory: "ZBLL",
  },
  // H ZBLL
  {
    id: "zbll-h-1",
    set: "zbll",
    group: "H ZBLL",
    name: "ZBLL H — 2-Gen Double Sune",
    algs: ["R U R' U R U' R' U R U2 R'"],
    diagramMode: "FULL",
    proCategory: "ZBLL",
  },
  {
    id: "zbll-h-2",
    set: "zbll",
    group: "H ZBLL",
    name: "ZBLL H — Triple Sexy",
    algs: ["F R U R' U' R U R' U' R U R' U' F'"],
    diagramMode: "FULL",
    proCategory: "ZBLL",
  },
  // Pi ZBLL
  {
    id: "zbll-pi-1",
    set: "zbll",
    group: "Pi ZBLL",
    name: "ZBLL Pi — 2-Gen Bruno",
    algs: ["R U2 R2 U' R2 U' R2 U2 R"],
    diagramMode: "FULL",
    proCategory: "ZBLL",
  },
  {
    id: "zbll-pi-2",
    set: "zbll",
    group: "Pi ZBLL",
    name: "ZBLL Pi — 2-Gen Sune-Antisune",
    algs: ["R' U2 R U R' U R2 U2 R' U' R U' R'"],
    diagramMode: "FULL",
    proCategory: "ZBLL",
  },
  // Sune & Antisune ZBLL
  {
    id: "zbll-sune-1",
    set: "zbll",
    group: "Sune / Antisune ZBLL",
    name: "ZBLL Sune — Pure Sune",
    algs: ["R U R' U R U2 R'"],
    diagramMode: "FULL",
    proCategory: "ZBLL",
  },
  {
    id: "zbll-sune-2",
    set: "zbll",
    group: "Sune / Antisune ZBLL",
    name: "ZBLL Sune — Niklas",
    algs: ["R U' L' U R' U' L"],
    diagramMode: "FULL",
    proCategory: "ZBLL",
  },
  {
    id: "zbll-asune-1",
    set: "zbll",
    group: "Sune / Antisune ZBLL",
    name: "ZBLL Antisune — Pure Antisune",
    algs: ["R U2 R' U' R U' R'"],
    diagramMode: "FULL",
    proCategory: "ZBLL",
  },
];

// ---------------------------------------------------------------------------
// CMLL (Roux Corners of Last Layer — Core Cases)
// ---------------------------------------------------------------------------
const CMLL_CASES: CuratedAlgCase[] = [
  {
    id: "cmll-o-adj",
    set: "cmll",
    group: "O (Oriented)",
    name: "CMLL O — Adjacent Swap",
    algs: ["R U R' F' R U R' U' R' F R2 U' R'", "R U R' U' R' F R2 U' R' U' R U R' F'"],
    diagramMode: "FULL",
    proCategory: "CMLL",
  },
  {
    id: "cmll-o-diag",
    set: "cmll",
    group: "O (Oriented)",
    name: "CMLL O — Diagonal Swap",
    algs: ["F R U' R' U' R U R' F' R U R' U' R' F R F'"],
    diagramMode: "FULL",
    proCategory: "CMLL",
  },
  {
    id: "cmll-h1",
    set: "cmll",
    group: "H",
    name: "CMLL H — Columns",
    algs: ["R U2 R' U' R U R' U' R U' R'"],
    diagramMode: "FULL",
    proCategory: "CMLL",
  },
  {
    id: "cmll-h2",
    set: "cmll",
    group: "H",
    name: "CMLL H — Rows",
    algs: ["F R U R' U' R U R' U' R U R' U' F'"],
    diagramMode: "FULL",
    proCategory: "CMLL",
  },
  {
    id: "cmll-h3",
    set: "cmll",
    group: "H",
    name: "CMLL H — Column",
    algs: ["R U2 R2 F R F' U2 R' F R F'"],
    diagramMode: "FULL",
    proCategory: "CMLL",
  },
  {
    id: "cmll-pi1",
    set: "cmll",
    group: "Pi",
    name: "CMLL Pi — Right Bar",
    algs: ["F R U R' U' R U R' U' F'"],
    diagramMode: "FULL",
    proCategory: "CMLL",
  },
  {
    id: "cmll-pi2",
    set: "cmll",
    group: "Pi",
    name: "CMLL Pi — Back Slash",
    algs: ["F R' F' R U2 R U' R' U R U2 R'"],
    diagramMode: "FULL",
    proCategory: "CMLL",
  },
  {
    id: "cmll-pi3",
    set: "cmll",
    group: "Pi",
    name: "CMLL Pi — X Checkerboard",
    algs: ["R' F R U F U' R U R' U' F'"],
    diagramMode: "FULL",
    proCategory: "CMLL",
  },
  {
    id: "cmll-u1",
    set: "cmll",
    group: "U",
    name: "CMLL U — Forward Slash",
    algs: ["R2 D R' U2 R D' R' U2 R'"],
    diagramMode: "FULL",
    proCategory: "CMLL",
  },
  {
    id: "cmll-u2",
    set: "cmll",
    group: "U",
    name: "CMLL U — Back Slash",
    algs: ["R2 D' R U2 R' D R U2 R"],
    diagramMode: "FULL",
    proCategory: "CMLL",
  },
  {
    id: "cmll-u3",
    set: "cmll",
    group: "U",
    name: "CMLL U — Front Row",
    algs: ["F R U R' U' F'"],
    diagramMode: "FULL",
    proCategory: "CMLL",
  },
  {
    id: "cmll-t1",
    set: "cmll",
    group: "T",
    name: "CMLL T — Left Bar",
    algs: ["R U R' U' R' F R F'"],
    diagramMode: "FULL",
    proCategory: "CMLL",
  },
  {
    id: "cmll-t2",
    set: "cmll",
    group: "T",
    name: "CMLL T — Right Bar",
    algs: ["L' U' L U L F' L' F"],
    diagramMode: "FULL",
    proCategory: "CMLL",
  },
  {
    id: "cmll-t3",
    set: "cmll",
    group: "T",
    name: "CMLL T — Rows",
    algs: ["r U R' U' r' F R F'"],
    diagramMode: "FULL",
    proCategory: "CMLL",
  },
  {
    id: "cmll-l1",
    set: "cmll",
    group: "L",
    name: "CMLL L — Best",
    algs: ["F R' F' r U R U' r'"],
    diagramMode: "FULL",
    proCategory: "CMLL",
  },
  {
    id: "cmll-l2",
    set: "cmll",
    group: "L",
    name: "CMLL L — Mirror",
    algs: ["F' r U R' U' r' F R"],
    diagramMode: "FULL",
    proCategory: "CMLL",
  },
  {
    id: "cmll-sune1",
    set: "cmll",
    group: "Sune / Antisune",
    name: "CMLL Sune — Left Bar",
    algs: ["R U R' U R U2 R'"],
    diagramMode: "FULL",
    proCategory: "CMLL",
  },
  {
    id: "cmll-asune1",
    set: "cmll",
    group: "Sune / Antisune",
    name: "CMLL Antisune — Right Bar",
    algs: ["R U2 R' U' R U' R'"],
    diagramMode: "FULL",
    proCategory: "CMLL",
  },
];

export const ALL_CURATED_CASES: CuratedAlgCase[] = [
  ...TWO_LOOK_OLL,
  ...TWO_LOOK_PLL,
  ...FULL_PLL,
  ...FULL_OLL,
  ...F2L_CASES,
  ...COLL_CASES,
  ...ZBLS_CASES,
  ...ZBLL_CASES,
  ...CMLL_CASES,
];

export function getCasesBySet(setId: AlgSetId): CuratedAlgCase[] {
  return ALL_CURATED_CASES.filter((c) => c.set === setId);
}

export function getSetupForCase(c: CuratedAlgCase, randomAuf = false): string {
  const base = c.setup ?? invertAlg(c.algs[0] ?? "");
  if (!randomAuf) return base;
  const aufs = ["", "U", "U'", "U2"];
  const pre = aufs[Math.floor(Math.random() * aufs.length)];
  return pre ? `${base} ${pre}` : base;
}
