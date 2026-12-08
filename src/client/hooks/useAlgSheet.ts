import { useCallback, useEffect, useState } from "react";

export interface SavedAlgEntry {
  id: string;
  name: string;
  category: string;
  alg: string;
  diagramMode: "OLL" | "PLL" | "FULL" | "F2L" | "NONE";
  notes?: string;
  proCategory?: string;
  proCaseName?: string;
  addedAt: number;
}

export interface TrainerSolveRecord {
  id: string;
  caseId: string;
  caseName: string;
  setId: string;
  timeMs: number;
  penalty?: "+2" | "DNF";
  timestamp: number;
}

const SHEET_KEY = "recube:alg_sheet_v1";
const STATS_KEY = "recube:trainer_stats_v1";
const MAX_SOLVES = 1000;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("recube-storage", { detail: { key } }));
  } catch {
    // ignore storage quota errors
  }
}

export function useAlgSheet() {
  const [entries, setEntries] = useState<SavedAlgEntry[]>(() => readJson<SavedAlgEntry[]>(SHEET_KEY, []));

  useEffect(() => {
    const sync = (e: Event) => {
      const detail = (e as CustomEvent<{ key?: string }>).detail;
      if (!detail?.key || detail.key === SHEET_KEY) {
        setEntries(readJson<SavedAlgEntry[]>(SHEET_KEY, []));
      }
    };
    window.addEventListener("recube-storage", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("recube-storage", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const isPinned = useCallback(
    (id: string) => entries.some((e) => e.id === id),
    [entries],
  );

  const togglePin = useCallback((entry: Omit<SavedAlgEntry, "addedAt">) => {
    const current = readJson<SavedAlgEntry[]>(SHEET_KEY, []);
    const exists = current.some((e) => e.id === entry.id);
    const next = exists
      ? current.filter((e) => e.id !== entry.id)
      : [{ ...entry, addedAt: Date.now() }, ...current];
    writeJson(SHEET_KEY, next);
    setEntries(next);
    return !exists;
  }, []);

  const updateAlg = useCallback((id: string, alg: string, notes?: string) => {
    const current = readJson<SavedAlgEntry[]>(SHEET_KEY, []);
    const next = current.map((e) => (e.id === id ? { ...e, alg, notes } : e));
    writeJson(SHEET_KEY, next);
    setEntries(next);
  }, []);

  const removeEntry = useCallback((id: string) => {
    const current = readJson<SavedAlgEntry[]>(SHEET_KEY, []);
    const next = current.filter((e) => e.id !== id);
    writeJson(SHEET_KEY, next);
    setEntries(next);
  }, []);

  const addCustom = useCallback((entry: Omit<SavedAlgEntry, "id" | "addedAt">) => {
    const current = readJson<SavedAlgEntry[]>(SHEET_KEY, []);
    const item: SavedAlgEntry = {
      ...entry,
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      addedAt: Date.now(),
    };
    const next = [item, ...current];
    writeJson(SHEET_KEY, next);
    setEntries(next);
    return item;
  }, []);

  const importEntries = useCallback((incoming: SavedAlgEntry[]) => {
    const current = readJson<SavedAlgEntry[]>(SHEET_KEY, []);
    const map = new Map<string, SavedAlgEntry>();
    for (const e of current) map.set(e.id, e);
    for (const e of incoming) {
      if (e && typeof e.id === "string" && typeof e.alg === "string" && typeof e.name === "string") {
        map.set(e.id, e);
      }
    }
    const next = Array.from(map.values()).sort((a, b) => (b.addedAt ?? 0) - (a.addedAt ?? 0));
    writeJson(SHEET_KEY, next);
    setEntries(next);
  }, []);

  return { entries, isPinned, togglePin, updateAlg, removeEntry, addCustom, importEntries };
}

export function effectiveTimeMs(r: TrainerSolveRecord): number | null {
  if (r.penalty === "DNF") return null;
  return r.timeMs + (r.penalty === "+2" ? 2000 : 0);
}

export function formatTimeMs(ms: number | null): string {
  if (ms === null || !Number.isFinite(ms)) return "DNF";
  const sec = ms / 1000;
  if (sec < 60) return sec.toFixed(2);
  const m = Math.floor(sec / 60);
  const rem = (sec - m * 60).toFixed(2).padStart(5, "0");
  return `${m}:${rem}`;
}

export function computeAo5(records: TrainerSolveRecord[]): number | null {
  if (records.length < 5) return null;
  const last5 = records.slice(0, 5).map(effectiveTimeMs);
  const dnfs = last5.filter((v) => v === null).length;
  if (dnfs >= 2) return null;
  const sorted = last5
    .map((v) => (v === null ? Infinity : v))
    .sort((a, b) => a - b);
  const middle3 = sorted.slice(1, 4);
  return middle3.reduce((s, v) => s + v, 0) / 3;
}

export function useTrainerStats() {
  const [solves, setSolves] = useState<TrainerSolveRecord[]>(() =>
    readJson<TrainerSolveRecord[]>(STATS_KEY, []),
  );

  const addSolve = useCallback((record: Omit<TrainerSolveRecord, "id" | "timestamp">) => {
    const current = readJson<TrainerSolveRecord[]>(STATS_KEY, []);
    const item: TrainerSolveRecord = {
      ...record,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: Date.now(),
    };
    const next = [item, ...current].slice(0, MAX_SOLVES);
    writeJson(STATS_KEY, next);
    setSolves(next);
    return item;
  }, []);

  const togglePenalty = useCallback((id: string, penalty: "+2" | "DNF") => {
    const current = readJson<TrainerSolveRecord[]>(STATS_KEY, []);
    const next = current.map((r) =>
      r.id === id ? { ...r, penalty: r.penalty === penalty ? undefined : penalty } : r,
    );
    writeJson(STATS_KEY, next);
    setSolves(next);
  }, []);

  const deleteSolve = useCallback((id: string) => {
    const current = readJson<TrainerSolveRecord[]>(STATS_KEY, []);
    const next = current.filter((r) => r.id !== id);
    writeJson(STATS_KEY, next);
    setSolves(next);
  }, []);

  const clearSetSolves = useCallback((setId?: string) => {
    if (!setId) {
      writeJson(STATS_KEY, []);
      setSolves([]);
      return;
    }
    const current = readJson<TrainerSolveRecord[]>(STATS_KEY, []);
    const next = current.filter((r) => r.setId !== setId);
    writeJson(STATS_KEY, next);
    setSolves(next);
  }, []);

  return { solves, addSolve, togglePenalty, deleteSolve, clearSetSolves };
}
