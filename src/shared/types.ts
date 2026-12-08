export interface ScrambleRecord {
  id: number;
  event: string;
  scramble_text: string;
  canonical_hash: string;
  competition_id: string | null;
  competition_name: string | null;
  round_name: string | null;
  group_id: string | null;
  is_extra: number;
  scramble_num: number | null;
  source: string;
  created_at: string;
  solve_count?: number;
}

export interface SolveStats {
  total?: { time?: number; split?: string; stm?: number; stps?: number; etm?: number; etps?: number };
  f2l?: { time?: number; split?: string; stm?: number; stps?: number; etm?: number; etps?: number };
  ll?: { time?: number; split?: string; stm?: number; stps?: number; etm?: number; etps?: number };
  cross1?: { time?: number; split?: string; stm?: number; stps?: number; etm?: number; etps?: number };
  ols?: { time?: number; split?: string; stm?: number; stps?: number; etm?: number; etps?: number };
  pll?: { time?: number; split?: string; stm?: number; stps?: number; etm?: number; etps?: number };
}

export interface SolveRecord {
  id: number;
  source: string;
  source_id: string | null;
  source_url: string | null;
  scramble_id: number;
  scramble_text?: string;
  event: string;
  solver_name: string;
  solver_wca_id: string | null;
  solver_avatar?: string | null;
  solver_country?: string | null;
  time_centis: number | null;
  time_display: string;
  is_dnf: number;
  is_plus2: number;
  method: string | null;
  solve_date: string | null;
  competition_id: string | null;
  competition_name: string | null;
  reconstructor: string | null;
  video_url: string | null;
  tags: string; // JSON string
  reconstruction_raw: string;
  stm: number | null;
  etm: number | null;
  tps: number | null;
  stats_json: string | null;
  created_at: string;
  sibling_count?: number;
}

export interface AlgOccurrenceRecord {
  id: number;
  solve_id: number;
  category: string;
  case_name: string;
  raw_alg: string;
  normalized_alg: string;
  pre_auf: string | null;
  post_auf: string | null;
  move_count: number | null;
  solver_name: string;
  solver_wca_id: string | null;
  solver_avatar?: string | null;
  solver_country?: string | null;
  event: string;
  created_at: string;
}

export interface AlgSummaryGroup {
  category: string;
  case_name: string;
  total_uses: number;
  unique_algs: number;
  top_alg: string;
  top_alg_uses: number;
  solvers: string[];
}

export interface AlgVariant {
  normalized_alg: string;
  uses: number;
  move_count: number;
  solvers: Array<{
    solver_name: string;
    solver_wca_id: string | null;
    uses: number;
    sample_solve_id: number;
    sample_time: string;
  }>;
}

export interface ReconstructionStep {
  lineNumber: number;
  moves: string;
  comment: string;
  category: string;
  stm: number;
  etm: number;
  cumulativeMoves: string;
  detectedAlg?: {
    category: string;
    caseName: string;
    normalizedAlg: string;
    preAuf: string;
    postAuf: string;
    moveCount: number;
  };
}

export interface ParsedReconstruction {
  steps: ReconstructionStep[];
  totalStm: number;
  totalEtm: number;
  cleanAlg: string;
  detectedAlgs: Array<{
    category: string;
    caseName: string;
    rawAlg: string;
    normalizedAlg: string;
    preAuf: string;
    postAuf: string;
    moveCount: number;
  }>;
}

export const SUPPORTED_EVENTS = [
  { id: "3x3", label: "3x3", puzzle: "3x3x3", wcaId: "333" },
  { id: "3x3oh", label: "3x3 OH", puzzle: "3x3x3", wcaId: "333oh" },
  { id: "2x2", label: "2x2", puzzle: "2x2x2", wcaId: "222" },
  { id: "4x4", label: "4x4", puzzle: "4x4x4", wcaId: "444" },
  { id: "5x5", label: "5x5", puzzle: "5x5x5", wcaId: "555" },
  { id: "6x6", label: "6x6", puzzle: "6x6x6", wcaId: "666" },
  { id: "7x7", label: "7x7", puzzle: "7x7x7", wcaId: "777" },
  { id: "3x3bld", label: "3x3 BLD", puzzle: "3x3x3", wcaId: "333bf" },
  { id: "sq1", label: "SQ-1", puzzle: "square1", wcaId: "sq1" },
  { id: "pyram", label: "PYRAMINX", puzzle: "pyraminx", wcaId: "pyram" },
  { id: "skewb", label: "SKEWB", puzzle: "skewb", wcaId: "skewb" },
  { id: "megaminx", label: "MEGAMINX", puzzle: "megaminx", wcaId: "minx" },
] as const;

export function formatEventLabel(event: string): string {
  const normalized = event.toLowerCase().trim();
  const match = SUPPORTED_EVENTS.find(
    (e) => e.id === normalized || e.wcaId === normalized || e.label.toLowerCase() === normalized
  );
  if (match) return match.label;
  if (normalized === "oh") return "3x3 OH";
  if (normalized === "bld" || normalized === "3bld") return "3x3 BLD";
  return event.toUpperCase();
}

export function eventToWcaIconClass(event: string): string {
  const normalized = event.toLowerCase().trim();
  const match = SUPPORTED_EVENTS.find(
    (e) => e.id === normalized || e.wcaId === normalized || e.label.toLowerCase() === normalized
  );
  if (match) return `event-${match.wcaId}`;
  if (normalized === "oh") return "event-333oh";
  if (normalized === "bld" || normalized === "3bld") return "event-333bf";
  return "event-333";
}

export function eventToTwistyPuzzle(event: string): string {
  const normalized = event.toLowerCase().trim();
  const match = SUPPORTED_EVENTS.find(
    (e) => e.id === normalized || e.wcaId === normalized || e.label.toLowerCase() === normalized
  );
  return match?.puzzle ?? "3x3x3";
}
