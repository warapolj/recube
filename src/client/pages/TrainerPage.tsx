import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import {
  Bookmark,
  BookmarkCheck,
  Brain,
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  Dumbbell,
  ExternalLink,
  Eye,
  EyeOff,
  Flame,
  Plus,
  RefreshCw,
  Shuffle,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import {
  ALG_PUZZLES,
  ALG_SETS,
  type AlgPuzzleId,
  type AlgSetId,
  type CuratedAlgCase,
  getSetupForCase,
} from "../../shared/cubing/algSets";
import { invertAlg } from "../../shared/cubing/cube3x3";
import { submitCommunityAlg, useAlgSet } from "../hooks/useAlgSet";
import { LastLayerDiagram } from "../components/LastLayerDiagram";
import { TwistyCube } from "../components/TwistyCube";
import { ModernSelect } from "../components/ModernSelect";
import { AlgCaseDrawer } from "../components/AlgCaseDrawer";
import { PageHeader, PillTabs, StatCard } from "../components/ui";
import { CubeLoader } from "../components/CubeLoader";
import {
  computeAo5,
  effectiveTimeMs,
  formatTimeMs,
  type SavedAlgEntry,
  useAlgSheet,
  useTrainerStats,
} from "../hooks/useAlgSheet";

type TrainerTab = "drill" | "quiz" | "sheet";
type TimerState = "idle" | "holding" | "ready" | "running";

const HOLD_DELAY_MS = 250;

export function TrainerPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = (searchParams.get("tab") as TrainerTab) || "drill";
  const urlSet = searchParams.get("set") || "2look-oll";
  const urlCaseId = searchParams.get("case") || "";
  const activeSet: AlgSetId | "sheet" =
    urlSet === "sheet" || ALG_SETS.some((s) => s.id === urlSet)
      ? (urlSet as AlgSetId | "sheet")
      : "2look-oll";
  const activeSetMeta = activeSet === "sheet" ? null : ALG_SETS.find((s) => s.id === activeSet) ?? null;
  const activePuzzle: AlgPuzzleId = activeSetMeta?.puzzle ?? "3x3x3";
  const puzzleSets = useMemo(() => ALG_SETS.filter((s) => s.puzzle === activePuzzle), [activePuzzle]);
  const puzzleInfo = ALG_PUZZLES.find((p) => p.id === activePuzzle) ?? ALG_PUZZLES[0];

  const { entries: sheetEntries, isPinned, togglePin, removeEntry, addCustom, updateAlg, importEntries } =
    useAlgSheet();
  const { solves, addSolve, togglePenalty, deleteSolve, clearSetSolves } = useTrainerStats();

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    next.set(key, value);
    if (key === "set") next.delete("case");
    setSearchParams(next, { replace: true });
  };

  // Convert sheet entries into CuratedAlgCase shape so Trainer can drill them seamlessly
  const sheetCases: CuratedAlgCase[] = useMemo(
    () =>
      sheetEntries.map((e) => ({
        id: e.id,
        set: "oll",
        group: e.category || "My Sheet",
        name: e.name,
        algs: [e.alg],
        diagramMode: e.diagramMode,
        notes: e.notes,
        proCategory: e.proCategory,
        proCaseName: e.proCaseName,
      })),
    [sheetEntries],
  );

  const { cases: loadedSetCases, loading: setLoading } = useAlgSet(activeSet);

  const availableCases: CuratedAlgCase[] = useMemo(() => {
    if (activeSet === "sheet") return sheetCases;
    return loadedSetCases;
  }, [activeSet, sheetCases, loadedSetCases]);

  // Selected case IDs for current set
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectorOpen, setSelectorOpen] = useState(false);
  const [randomAuf, setRandomAuf] = useState(true);
  const [showHint, setShowHint] = useState(true);
  const [show3D, setShow3D] = useState(true);
  const [activeAlgIdx, setActiveAlgIdx] = useState(0);
  const [drawerCase, setDrawerCase] = useState<CuratedAlgCase | null>(null);

  // Reset selected cases to all (or the deep-linked ?case=<id>) when switching set
  useEffect(() => {
    if (availableCases.length === 0) {
      setSelectedIds(new Set());
      return;
    }
    if (urlCaseId) {
      const target = availableCases.find((c) => c.id === urlCaseId || c.name === urlCaseId);
      if (target) {
        setSelectedIds(new Set([target.id]));
        return;
      }
    }
    setSelectedIds(new Set(availableCases.map((c) => c.id)));
  }, [activeSet, availableCases, urlCaseId]);

  const activePool = useMemo(() => {
    const filtered = availableCases.filter((c) => selectedIds.has(c.id));
    return filtered.length > 0 ? filtered : availableCases;
  }, [availableCases, selectedIds]);

  const [currentCase, setCurrentCase] = useState<CuratedAlgCase | null>(null);
  const [currentSetup, setCurrentSetup] = useState("");

  const pickNextCase = useCallback(
    (avoidId?: string) => {
      if (activePool.length === 0) {
        setCurrentCase(null);
        setCurrentSetup("");
        return;
      }
      let pool = activePool;
      if (avoidId && pool.length > 1) {
        pool = pool.filter((c) => c.id !== avoidId);
      }
      const next = pool[Math.floor(Math.random() * pool.length)];
      setCurrentCase(next);
      setCurrentSetup(getSetupForCase(next, randomAuf));
      setActiveAlgIdx(0);
    },
    [activePool, randomAuf],
  );

  useEffect(() => {
    if (urlCaseId && activePool.length === 1 && activePool[0].id === urlCaseId) {
      setCurrentCase(activePool[0]);
      setCurrentSetup(getSetupForCase(activePool[0], randomAuf));
      setActiveAlgIdx(0);
      return;
    }
    pickNextCase();
  }, [activeSet, activePool, randomAuf, urlCaseId]);

  // -------------------------------------------------------------------------
  // TIMER LOGIC (Spacebar + Touch Hold-to-Start)
  // -------------------------------------------------------------------------
  const [timerState, setTimerState] = useState<TimerState>("idle");
  const [elapsedMs, setElapsedMs] = useState(0);
  const timerStateRef = useRef<TimerState>("idle");
  const startTimeRef = useRef<number>(0);
  const holdTimeoutRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  const updateTimerState = (s: TimerState) => {
    timerStateRef.current = s;
    setTimerState(s);
  };

  const stopTimer = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const finalMs = Math.max(10, Math.round(performance.now() - startTimeRef.current));
    setElapsedMs(finalMs);
    updateTimerState("idle");

    if (currentCase) {
      addSolve({
        caseId: currentCase.id,
        caseName: currentCase.name,
        setId: activeSet,
        timeMs: finalMs,
      });
      pickNextCase(currentCase.id);
    }
  }, [currentCase, activeSet, addSolve, pickNextCase]);

  const startTimer = useCallback(() => {
    startTimeRef.current = performance.now();
    setElapsedMs(0);
    updateTimerState("running");

    const tick = () => {
      if (timerStateRef.current !== "running") return;
      setElapsedMs(Math.round(performance.now() - startTimeRef.current));
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const beginHold = useCallback(() => {
    if (timerStateRef.current === "running") {
      stopTimer();
      return;
    }
    if (timerStateRef.current !== "idle") return;
    updateTimerState("holding");
    holdTimeoutRef.current = window.setTimeout(() => {
      if (timerStateRef.current === "holding") {
        updateTimerState("ready");
      }
    }, HOLD_DELAY_MS);
  }, [stopTimer]);

  const releaseHold = useCallback(() => {
    if (holdTimeoutRef.current) {
      clearTimeout(holdTimeoutRef.current);
      holdTimeoutRef.current = null;
    }
    if (timerStateRef.current === "ready") {
      startTimer();
    } else if (timerStateRef.current === "holding") {
      updateTimerState("idle");
    }
  }, [startTimer]);

  useEffect(() => {
    if (tab !== "drill") return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT")) {
        return;
      }
      if (timerStateRef.current === "running") {
        e.preventDefault();
        stopTimer();
        return;
      }
      if (e.code === "Space" && !e.repeat) {
        e.preventDefault();
        beginHold();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        releaseHold();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      if (holdTimeoutRef.current) clearTimeout(holdTimeoutRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [tab, beginHold, releaseHold, stopTimer]);

  // Stats for active set
  const setSolves = useMemo(() => solves.filter((s) => s.setId === activeSet), [solves, activeSet]);
  const validTimes = useMemo(
    () => setSolves.map(effectiveTimeMs).filter((t): t is number => t !== null),
    [setSolves],
  );
  const bestMs = validTimes.length > 0 ? Math.min(...validTimes) : null;
  const meanMs =
    validTimes.length > 0 ? validTimes.reduce((a, b) => a + b, 0) / validTimes.length : null;
  const ao5Ms = useMemo(() => computeAo5(setSolves), [setSolves]);

  // Per-case averages (slowest first so user sees weak cases)
  const perCaseStats = useMemo(() => {
    const map = new Map<string, { name: string; times: number[]; total: number }>();
    for (const s of setSolves) {
      const entry = map.get(s.caseId) ?? { name: s.caseName, times: [], total: 0 };
      entry.total += 1;
      const eff = effectiveTimeMs(s);
      if (eff !== null) entry.times.push(eff);
      map.set(s.caseId, entry);
    }
    return Array.from(map.entries())
      .map(([caseId, data]) => ({
        caseId,
        name: data.name,
        count: data.total,
        mean: data.times.length > 0 ? data.times.reduce((a, b) => a + b, 0) / data.times.length : null,
        best: data.times.length > 0 ? Math.min(...data.times) : null,
      }))
      .sort((a, b) => (b.mean ?? 0) - (a.mean ?? 0));
  }, [setSolves]);

  // Group available cases for visual selector
  const groupedCases = useMemo(() => {
    const groups = new Map<string, CuratedAlgCase[]>();
    for (const c of availableCases) {
      const list = groups.get(c.group) ?? [];
      list.push(c);
      groups.set(c.group, list);
    }
    return Array.from(groups.entries());
  }, [availableCases]);

  const toggleCaseId = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleGroup = (cases: CuratedAlgCase[]) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      const allSelected = cases.every((c) => next.has(c.id));
      for (const c of cases) {
        if (allSelected) next.delete(c.id);
        else next.add(c.id);
      }
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={
          <>
            <Dumbbell className="h-3.5 w-3.5" />
            Speedcubing Training Studio
          </>
        }
        title="Algorithm Trainer & Recognition Quiz"
        subtitle="Drill OLL, PLL, F2L, COLL, CMLL, WV, SV, ELL, ZBLS (303), and ZBLL (472) with randomized scrambles, track per-case times, and manage your personal Alg Sheet."
        action={
          <Link
            to="/learn"
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
          >
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            Cube Notation Guide →
          </Link>
        }
      />

      <div className="border-b border-zinc-800 pb-3">
        <PillTabs<TrainerTab>
          activeId={tab}
          onChange={(nextTab) => setParam("tab", nextTab)}
          items={[
            { id: "drill", label: "Alg Trainer", icon: <Dumbbell className="h-4 w-4" /> },
            { id: "quiz", label: "Recognition Quiz", icon: <Brain className="h-4 w-4" /> },
            {
              id: "sheet",
              label: "My Alg Sheet",
              badge: sheetEntries.length,
              icon: <Bookmark className="h-4 w-4" />,
            },
          ]}
        />
      </div>

      {/* =================================================================== */}
      {/* TAB 1: ALG TRAINER                                                  */}
      {/* =================================================================== */}
      {tab === "drill" && (
        <div className="space-y-5">
          {/* Puzzle Selector */}
          <PillTabs<AlgPuzzleId>
            variant="compact"
            activeId={activePuzzle}
            onChange={(pId) => {
              const first = ALG_SETS.find((s) => s.puzzle === pId);
              if (first) setParam("set", first.id);
            }}
            items={ALG_PUZZLES.map((p) => ({
              id: p.id,
              label: p.name,
              icon: <span className={`cubing-icon ${p.iconClass} text-sm`} aria-hidden="true" />,
            }))}
          />

          {/* Set Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {puzzleSets.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setParam("set", s.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeSet === s.id
                    ? "bg-emerald-500 text-zinc-950"
                    : "bg-zinc-900 text-zinc-300 ring-1 ring-zinc-800 hover:bg-zinc-800"
                }`}
              >
                {s.name}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setParam("set", "sheet")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeSet === "sheet"
                  ? "bg-amber-400 text-zinc-950"
                  : "bg-zinc-900 text-amber-300 ring-1 ring-amber-500/30 hover:bg-zinc-800"
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              My Alg Sheet ({sheetEntries.length})
            </button>
          </div>

          {/* Visual Case Selector Accordion */}
          <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40">
            <button
              type="button"
              onClick={() => setSelectorOpen((o) => !o)}
              className="flex w-full items-center justify-between px-4 py-3 text-left"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-white">Select Cases to Train</span>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-300">
                  {activePool.length} / {availableCases.length} active
                </span>
              </div>
              {selectorOpen ? (
                <ChevronUp className="h-4 w-4 text-zinc-400" />
              ) : (
                <ChevronDown className="h-4 w-4 text-zinc-400" />
              )}
            </button>

            {selectorOpen && (
              <div className="space-y-4 border-t border-zinc-800 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedIds(new Set(availableCases.map((c) => c.id)))}
                      className="rounded-lg bg-zinc-800 px-3 py-1 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
                    >
                      Select All
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedIds(new Set())}
                      className="rounded-lg bg-zinc-900 px-3 py-1 text-xs font-medium text-zinc-400 ring-1 ring-zinc-800 hover:bg-zinc-800"
                    >
                      Clear
                    </button>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-zinc-300">
                    <input
                      type="checkbox"
                      checked={randomAuf}
                      onChange={(e) => setRandomAuf(e.target.checked)}
                      className="rounded border-zinc-700 bg-zinc-900 text-emerald-500"
                    />
                    Random Pre-AUF (U / U&apos; / U2)
                  </label>
                </div>

                <div className="max-h-96 space-y-4 overflow-y-auto pr-1">
                  {groupedCases.map(([group, cases]) => {
                    const allIn = cases.every((c) => selectedIds.has(c.id));
                    return (
                      <div key={group} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                            {group} ({cases.length})
                          </h3>
                          <button
                            type="button"
                            onClick={() => toggleGroup(cases)}
                            className="text-xs text-emerald-400 hover:underline"
                          >
                            {allIn ? "Deselect group" : "Select group"}
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                          {cases.map((c) => {
                            const selected = selectedIds.has(c.id);
                            const pinned = isPinned(c.id);
                            return (
                              <div
                                key={c.id}
                                className={`relative flex items-center gap-2 rounded-xl border p-2 transition ${
                                  selected
                                    ? "border-emerald-500/60 bg-emerald-500/10"
                                    : "border-zinc-800 bg-zinc-950/50 opacity-60 hover:opacity-100"
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => toggleCaseId(c.id)}
                                  className="flex min-w-0 flex-1 items-center gap-2 text-left"
                                >
                                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-zinc-950 p-0.5">
                                    {c.diagramMode !== "NONE" ? (
                                      <LastLayerDiagram
                                        alg={c.algs[0]}
                                        mode={c.diagramMode}
                                        className="h-full w-full"
                                      />
                                    ) : (
                                      <span className={`cubing-icon ${puzzleInfo.iconClass} text-lg text-emerald-400`} />
                                    )}
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <div className="truncate text-xs font-semibold text-white">{c.name}</div>
                                    <div className="truncate font-mono text-[10px] text-zinc-400">
                                      {c.algs[0]}
                                    </div>
                                  </div>
                                </button>
                                <button
                                  type="button"
                                  title={pinned ? "Remove from My Alg Sheet" : "Pin to My Alg Sheet"}
                                  onClick={() =>
                                    togglePin({
                                      id: c.id,
                                      name: c.name,
                                      category: c.set.toUpperCase(),
                                      alg: c.algs[0],
                                      diagramMode: c.diagramMode,
                                      notes: c.notes,
                                      proCategory: c.proCategory,
                                      proCaseName: c.proCaseName,
                                    })
                                  }
                                  className={`shrink-0 rounded p-1 transition ${
                                    pinned ? "text-amber-400" : "text-zinc-600 hover:text-zinc-300"
                                  }`}
                                >
                                  {pinned ? (
                                    <BookmarkCheck className="h-3.5 w-3.5" />
                                  ) : (
                                    <Bookmark className="h-3.5 w-3.5" />
                                  )}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Main Training Stage + Stats */}
          {setLoading ? (
            <CubeLoader label="Loading algorithm set..." />
          ) : availableCases.length === 0 ? (
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-10 text-center">
              <Bookmark className="mx-auto h-8 w-8 text-zinc-600" />
              <h2 className="mt-3 text-base font-semibold text-white">Your Alg Sheet is empty</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Pin algorithms from any curated set, from the Pro Algorithm Library, or add custom algs in My Alg Sheet.
              </p>
              <button
                type="button"
                onClick={() => setParam("tab", "sheet")}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-emerald-400"
              >
                <Plus className="h-4 w-4" />
                Go to My Alg Sheet
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Left/Main: Scramble + Timer */}
              <div className="space-y-4 lg:col-span-8">
                {/* Setup Scramble Box */}
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      Setup Scramble (Hold White Bottom / Yellow Top)
                    </span>
                    <div className="flex items-center gap-2">
                      {currentCase && (
                        <button
                          type="button"
                          onClick={() =>
                            togglePin({
                              id: currentCase.id,
                              name: currentCase.name,
                              category: activeSet.toUpperCase(),
                              alg: currentCase.algs[0],
                              diagramMode: currentCase.diagramMode,
                              notes: currentCase.notes,
                              proCategory: currentCase.proCategory,
                              proCaseName: currentCase.proCaseName,
                            })
                          }
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                            isPinned(currentCase.id)
                              ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
                              : "border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
                          }`}
                        >
                          {isPinned(currentCase.id) ? (
                            <BookmarkCheck className="h-3.5 w-3.5" />
                          ) : (
                            <Bookmark className="h-3.5 w-3.5" />
                          )}
                          {isPinned(currentCase.id) ? "Pinned" : "Pin"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => pickNextCase(currentCase?.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-zinc-300 hover:bg-zinc-800"
                      >
                        <Shuffle className="h-3.5 w-3.5" />
                        Skip
                      </button>
                    </div>
                  </div>

                  <p className="mt-3 select-all font-mono text-xl font-bold tracking-wide text-white sm:text-2xl">
                    {currentSetup}
                  </p>

                  {/* Hint / Alg Reveal Bar */}
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-zinc-800/80 pt-3">
                    <button
                      type="button"
                      onClick={() => setShowHint((v) => !v)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
                    >
                      {showHint ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      {showHint ? "Hide Solution" : "Show Case & Alg"}
                    </button>

                    <button
                      type="button"
                      onClick={() => setShow3D((v) => !v)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800"
                    >
                      {show3D ? "Hide 3D" : "3D Preview"}
                    </button>

                    <div className="ml-auto flex flex-wrap items-center gap-3">
                      {currentCase && (
                        <button
                          type="button"
                          onClick={() => setDrawerCase(currentCase)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 hover:underline"
                        >
                          All algs for this case ({currentCase.algs.length})
                          <ExternalLink className="h-3 w-3" />
                        </button>
                      )}
                      {currentCase?.proCategory && currentCase?.proCaseName && (
                        <Link
                          to={`/algs?tab=recon&category=${encodeURIComponent(currentCase.proCategory)}&case=${encodeURIComponent(currentCase.proCaseName)}`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 hover:underline"
                        >
                          Pro recon usage
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      )}
                    </div>
                  </div>

                  {showHint && currentCase && (
                    <div className="mt-3 space-y-3 rounded-xl border border-zinc-800 bg-zinc-950/80 p-3.5">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 p-1">
                          {currentCase.diagramMode !== "NONE" ? (
                            <LastLayerDiagram
                              alg={currentCase.algs[activeAlgIdx] ?? currentCase.algs[0]}
                              mode={currentCase.diagramMode}
                              className="h-full w-full"
                            />
                          ) : (
                            <span className={`cubing-icon ${puzzleInfo.iconClass} text-3xl text-emerald-400`} />
                          )}
                        </div>
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-white">{currentCase.name}</span>
                            <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400">
                              {currentCase.group}
                            </span>
                          </div>
                          <div className="space-y-1">
                            {currentCase.algs.map((a, idx) => {
                              const isActive = idx === activeAlgIdx;
                              return (
                                <button
                                  key={a}
                                  type="button"
                                  onClick={() => setActiveAlgIdx(idx)}
                                  className={`block w-full rounded-lg px-2 py-1 text-left font-mono text-sm transition ${
                                    isActive
                                      ? "bg-emerald-500/15 font-bold text-emerald-400 ring-1 ring-emerald-500/30"
                                      : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
                                  }`}
                                >
                                  {idx > 0 ? `Alt ${idx}: ` : ""}
                                  {a}
                                </button>
                              );
                            })}
                          </div>
                          {currentCase.notes && (
                            <p className="text-xs text-zinc-400">{currentCase.notes}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {show3D && currentCase && (
                    <div className="mt-3 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
                      <TwistyCube
                        key={`${currentCase.id}-${activeAlgIdx}-${currentSetup}`}
                        puzzle={activeSetMeta?.puzzle ?? "3x3x3"}
                        alg={currentCase.algs[activeAlgIdx] ?? currentCase.algs[0]}
                        setupAnchor="end"
                        tempoScale={1.3}
                        className="h-80 w-full"
                      />
                    </div>
                  )}
                </div>

                {/* Big Interactive Timer Pad */}
                <div
                  role="button"
                  tabIndex={0}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    beginHold();
                  }}
                  onPointerUp={(e) => {
                    e.preventDefault();
                    releaseHold();
                  }}
                  onPointerCancel={() => releaseHold()}
                  className={`flex min-h-56 cursor-pointer select-none flex-col items-center justify-center rounded-2xl border-2 transition ${
                    timerState === "running"
                      ? "border-emerald-400 bg-emerald-950/30"
                      : timerState === "ready"
                        ? "border-emerald-400 bg-emerald-500/15"
                        : timerState === "holding"
                          ? "border-amber-400 bg-amber-500/10"
                          : "border-zinc-800 bg-zinc-900/40 hover:border-zinc-700"
                  }`}
                >
                  <div
                    className={`font-mono text-6xl font-bold tabular-nums tracking-tight sm:text-7xl ${
                      timerState === "ready"
                        ? "text-emerald-400"
                        : timerState === "holding"
                          ? "text-amber-400"
                          : "text-white"
                    }`}
                  >
                    {formatTimeMs(elapsedMs)}
                  </div>
                  <p className="mt-3 text-xs font-medium text-zinc-400">
                    {timerState === "running"
                      ? "Press ANY key or tap to stop"
                      : timerState === "ready"
                        ? "Release to start!"
                        : timerState === "holding"
                          ? "Keep holding..."
                          : "Hold SPACEBAR or press & hold here to start"}
                  </p>
                </div>
              </div>

              {/* Right: Session Stats & History */}
              <div className="space-y-4 lg:col-span-4">
                <div className="grid grid-cols-2 gap-2.5">
                  <StatCard label="Solves" value={setSolves.length} />
                  <StatCard label="Best" value={bestMs !== null ? formatTimeMs(bestMs) : "—"} />
                  <StatCard label="Mean" value={meanMs !== null ? formatTimeMs(meanMs) : "—"} />
                  <StatCard label="Ao5" value={ao5Ms !== null ? formatTimeMs(ao5Ms) : "—"} />
                </div>

                {/* Recent Solves */}
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      Recent Solves
                    </h3>
                    {setSolves.length > 0 && (
                      <button
                        type="button"
                        onClick={() => clearSetSolves(activeSet)}
                        className="text-xs text-zinc-500 hover:text-red-400"
                      >
                        Clear set
                      </button>
                    )}
                  </div>

                  {setSolves.length === 0 ? (
                    <p className="py-6 text-center text-xs text-zinc-500">
                      No solves recorded yet for this set.
                    </p>
                  ) : (
                    <ul className="mt-3 max-h-60 space-y-1.5 overflow-y-auto pr-1">
                      {setSolves.slice(0, 20).map((s) => (
                        <li
                          key={s.id}
                          className="flex items-center justify-between gap-2 rounded-lg bg-zinc-950/70 px-2.5 py-1.5 text-xs"
                        >
                          <div className="min-w-0">
                            <span className="font-mono font-bold text-emerald-400">
                              {formatTimeMs(effectiveTimeMs(s))}
                              {s.penalty === "+2" ? "+" : ""}
                            </span>
                            <span className="ml-2 truncate text-zinc-400">{s.caseName}</span>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => togglePenalty(s.id, "+2")}
                              className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                s.penalty === "+2"
                                  ? "bg-amber-500/20 text-amber-300"
                                  : "text-zinc-500 hover:bg-zinc-800"
                              }`}
                            >
                              +2
                            </button>
                            <button
                              type="button"
                              onClick={() => togglePenalty(s.id, "DNF")}
                              className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                s.penalty === "DNF"
                                  ? "bg-red-500/20 text-red-300"
                                  : "text-zinc-500 hover:bg-zinc-800"
                              }`}
                            >
                              DNF
                            </button>
                            <button
                              type="button"
                              aria-label="Delete solve"
                              onClick={() => deleteSolve(s.id)}
                              className="rounded p-0.5 text-zinc-500 hover:text-red-400"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Slowest Cases Breakdown */}
                {perCaseStats.length > 0 && (
                  <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      Case Averages (Slowest First)
                    </h3>
                    <ul className="mt-2.5 max-h-48 space-y-1.5 overflow-y-auto pr-1 text-xs">
                      {perCaseStats.map((row) => (
                        <li key={row.caseId} className="flex items-center justify-between gap-2">
                          <span className="truncate text-zinc-300">
                            {row.name} <span className="text-zinc-500">({row.count})</span>
                          </span>
                          <span className="shrink-0 font-mono text-zinc-200">
                            {formatTimeMs(row.mean)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: RECOGNITION QUIZ                                             */}
      {/* =================================================================== */}
      {tab === "quiz" && <RecognitionQuiz />}

      {/* =================================================================== */}
      {/* TAB 3: MY ALG SHEET                                                 */}
      {/* =================================================================== */}
      {tab === "sheet" && (
        <MyAlgSheetTab
          entries={sheetEntries}
          onRemove={removeEntry}
          onUpdate={updateAlg}
          onAddCustom={addCustom}
          onImport={importEntries}
          onTrainSheet={() => {
            const next = new URLSearchParams(searchParams);
            next.set("tab", "drill");
            next.set("set", "sheet");
            setSearchParams(next, { replace: true });
          }}
        />
      )}
      {/* Slide-over drawer for inspecting all algorithms of the active Trainer case without leaving Trainer */}
      <AlgCaseDrawer
        algCase={drawerCase}
        setMeta={activeSetMeta}
        showTrainButton={false}
        onClose={() => setDrawerCase(null)}
        onSelectAlg={(idx) => setActiveAlgIdx(idx)}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// RECOGNITION QUIZ COMPONENT
// ---------------------------------------------------------------------------
function RecognitionQuiz() {
  const quizSets = ALG_SETS.filter((s) => s.quizSupported);
  const [quizSet, setQuizSet] = useState<AlgSetId>("pll");
  const { cases: pool } = useAlgSet(quizSet);

  const [question, setQuestion] = useState<{
    target: CuratedAlgCase;
    rotatedAlg: string;
    choices: CuratedAlgCase[];
    startedAt: number;
  } | null>(null);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [totalReactionMs, setTotalReactionMs] = useState(0);

  const nextQuestion = useCallback(
    (avoidId?: string) => {
      if (pool.length < 4) return;
      const candidates = avoidId ? pool.filter((c) => c.id !== avoidId) : pool;
      const target = candidates[Math.floor(Math.random() * candidates.length)];

      // Pick 3 unique distractors
      const distractors: CuratedAlgCase[] = [];
      const others = pool.filter((c) => c.id !== target.id);
      while (distractors.length < 3 && others.length > 0) {
        const idx = Math.floor(Math.random() * others.length);
        distractors.push(others.splice(idx, 1)[0]);
      }

      const choices = [target, ...distractors].sort(() => Math.random() - 0.5);
      // Add random U rotation to the diagram alg so user practices multi-angle recognition!
      const aufs = ["", "U", "U'", "U2"];
      const pre = aufs[Math.floor(Math.random() * aufs.length)];
      const rotatedAlg = pre ? `${pre} ${target.algs[0]}` : target.algs[0];

      setPickedId(null);
      setQuestion({ target, rotatedAlg, choices, startedAt: performance.now() });
    },
    [pool],
  );

  useEffect(() => {
    nextQuestion();
  }, [quizSet, nextQuestion]);

  const handleAnswer = useCallback(
    (choice: CuratedAlgCase) => {
      if (!question || pickedId) return;
      const reaction = Math.round(performance.now() - question.startedAt);
      setPickedId(choice.id);
      setTotalCount((n) => n + 1);
      setTotalReactionMs((ms) => ms + reaction);

      if (choice.id === question.target.id) {
        setCorrectCount((n) => n + 1);
        setStreak((s) => {
          const next = s + 1;
          setBestStreak((b) => Math.max(b, next));
          return next;
        });
      } else {
        setStreak(0);
      }
    },
    [question, pickedId],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!question) return;
      if (pickedId && (e.code === "Space" || e.code === "Enter")) {
        e.preventDefault();
        nextQuestion(question.target.id);
        return;
      }
      const num = Number(e.key);
      if (!pickedId && num >= 1 && num <= 4 && question.choices[num - 1]) {
        e.preventDefault();
        handleAnswer(question.choices[num - 1]);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [question, pickedId, handleAnswer, nextQuestion]);

  const accuracy = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
  const avgMs = totalCount > 0 ? Math.round(totalReactionMs / totalCount) : 0;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Quiz Set Selector */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {quizSets.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setQuizSet(s.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              quizSet === s.id
                ? "bg-emerald-500 text-zinc-950"
                : "bg-zinc-900 text-zinc-300 ring-1 ring-zinc-800 hover:bg-zinc-800"
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>

      {/* Scoreboard */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-3 text-center">
          <div className="text-[11px] uppercase tracking-wider text-zinc-500">Accuracy</div>
          <div className="mt-0.5 font-mono text-lg font-bold text-white">
            {totalCount > 0 ? `${accuracy}%` : "—"}
          </div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-3 text-center">
          <div className="text-[11px] uppercase tracking-wider text-zinc-500">Streak</div>
          <div className="mt-0.5 inline-flex items-center gap-1 font-mono text-lg font-bold text-amber-400">
            <Flame className="h-4 w-4" />
            {streak} <span className="text-xs text-zinc-500">/ {bestStreak}</span>
          </div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-3 text-center">
          <div className="text-[11px] uppercase tracking-wider text-zinc-500">Avg Speed</div>
          <div className="mt-0.5 font-mono text-lg font-bold text-emerald-400">
            {avgMs > 0 ? `${(avgMs / 1000).toFixed(2)}s` : "—"}
          </div>
        </div>
      </div>

      {/* Question Card */}
      {question && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 text-center">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            Which case is this? (Random U-angle)
          </p>

          <div className="mx-auto my-5 h-44 w-44 rounded-2xl border border-zinc-800 bg-zinc-950 p-3">
            <LastLayerDiagram
              alg={question.rotatedAlg}
              mode={question.target.diagramMode === "OLL" ? "OLL" : "PLL"}
              className="h-full w-full"
            />
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {question.choices.map((c, idx) => {
              const isCorrect = c.id === question.target.id;
              const isPicked = pickedId === c.id;
              let style =
                "border-zinc-800 bg-zinc-950/70 text-zinc-100 hover:border-zinc-600 hover:bg-zinc-900";
              if (pickedId) {
                if (isCorrect) style = "border-emerald-500 bg-emerald-500/15 text-emerald-300";
                else if (isPicked) style = "border-red-500 bg-red-500/15 text-red-300";
                else style = "border-zinc-800/60 bg-zinc-950/40 text-zinc-500";
              }
              return (
                <button
                  key={c.id}
                  type="button"
                  disabled={Boolean(pickedId)}
                  onClick={() => handleAnswer(c)}
                  className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${style}`}
                >
                  <span>{c.name}</span>
                  <kbd className="rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500">
                    {idx + 1}
                  </kbd>
                </button>
              );
            })}
          </div>

          {pickedId && (
            <div className="mt-5 space-y-3 border-t border-zinc-800 pt-4">
              <div className="text-xs text-zinc-400">
                Standard alg:{" "}
                <code className="font-mono font-bold text-emerald-400">{question.target.algs[0]}</code>
              </div>
              <button
                type="button"
                onClick={() => nextQuestion(question.target.id)}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-emerald-400"
              >
                <RefreshCw className="h-4 w-4" />
                Next Case (Space / Enter)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// MY ALG SHEET COMPONENT
// ---------------------------------------------------------------------------
function MyAlgSheetTab({
  entries,
  onRemove,
  onUpdate,
  onAddCustom,
  onImport,
  onTrainSheet,
}: {
  entries: SavedAlgEntry[];
  onRemove: (id: string) => void;
  onUpdate: (id: string, alg: string, notes?: string) => void;
  onAddCustom: (entry: Omit<SavedAlgEntry, "id" | "addedAt">) => void;
  onImport: (incoming: SavedAlgEntry[]) => void;
  onTrainSheet: () => void;
}) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("pll");
  const [alg, setAlg] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editAlg, setEditAlg] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !alg.trim()) return;
    setSaving(true);
    setSaveError(null);
    try {
      const saved = await submitCommunityAlg({
        set_id: category.toLowerCase(),
        case_name: name.trim(),
        alg: alg.trim(),
        notes: notes.trim() || undefined,
      });
      // Also pin to My Alg Sheet so user can drill it right away
      onAddCustom({
        name: saved.case_name,
        category: saved.set_id.toUpperCase(),
        alg: saved.alg,
        diagramMode: saved.diagram_mode,
        notes: saved.notes ?? undefined,
      });
      setName("");
      setAlg("");
      setNotes("");
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Failed to save algorithm to database");
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(entries, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "recube-alg-sheet.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    file.text().then((txt) => {
      try {
        const parsed = JSON.parse(txt);
        if (Array.isArray(parsed)) onImport(parsed as SavedAlgEntry[]);
      } catch {
        // ignore invalid json
      }
    });
    e.target.value = "";
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4">
        <div>
          <h2 className="text-base font-semibold text-white">Personal Algorithm Sheet</h2>
          <p className="text-xs text-zinc-400">
            Stored locally in your browser. Pin your favorite pro algs from{" "}
            <Link to="/algs" className="text-emerald-400 underline">
              Algorithms
            </Link>{" "}
            or add your own custom cases below.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {entries.length > 0 && (
            <button
              type="button"
              onClick={onTrainSheet}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-400"
            >
              <Dumbbell className="h-3.5 w-3.5" />
              Train My Sheet ({entries.length})
            </button>
          )}
          <button
            type="button"
            onClick={handleExport}
            disabled={entries.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
          >
            <Upload className="h-3.5 w-3.5" />
            Import JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>
      </div>

      {/* Add Public Algorithm Form (saves to D1 database for everyone + pins to sheet) */}
      <form
        onSubmit={handleAdd}
        className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900/30 p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
          <span>
            Add a new algorithm — saved <strong className="text-emerald-300">publicly to the database</strong> so everyone can see and practice it (also pinned to your sheet).
          </span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Case name (e.g. Jb Perm)"
            className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 sm:col-span-3"
            required
          />
          <ModernSelect
            value={category}
            onChange={setCategory}
            ariaLabel="Algorithm set"
            className="sm:col-span-2"
            options={ALG_SETS.map((s) => ({ value: s.id, label: s.shortName }))}
          />
          <input
            type="text"
            value={alg}
            onChange={(e) => setAlg(e.target.value)}
            placeholder="Algorithm (e.g. R U R' F' R U R' U' R' F R2 U' R')"
            className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-sm text-zinc-100 sm:col-span-5"
            required
          />
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 disabled:opacity-50 sm:col-span-2"
          >
            <Plus className="h-4 w-4" />
            {saving ? "Saving..." : "Add Public"}
          </button>
        </div>
        {saveError && <p className="text-xs text-red-400">{saveError}</p>}
      </form>

      {/* Saved Entries List */}
      {entries.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-10 text-center text-sm text-zinc-400">
          No pinned algorithms yet. Click the bookmark icon on any case in the Trainer or Pro Algorithm Library to save it here.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {entries.map((entry) => {
            const isEditing = editingId === entry.id;
            return (
              <div
                key={entry.id}
                className="flex gap-3.5 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4"
              >
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 p-1">
                  {entry.diagramMode !== "NONE" ? (
                    <LastLayerDiagram
                      alg={entry.alg}
                      mode={entry.diagramMode}
                      className="h-full w-full"
                    />
                  ) : (
                    <span className="font-mono text-xs font-bold text-emerald-400">{entry.category}</span>
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                        {entry.category}
                      </span>
                      <span className="truncate font-semibold text-white">{entry.name}</span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {!isEditing && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(entry.id);
                            setEditAlg(entry.alg);
                            setEditNotes(entry.notes ?? "");
                          }}
                          className="rounded px-2 py-0.5 text-xs text-zinc-400 hover:bg-zinc-800 hover:text-white"
                        >
                          Edit
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onRemove(entry.id)}
                        aria-label="Remove from sheet"
                        className="rounded p-1 text-zinc-500 hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="space-y-2 pt-1">
                      <input
                        type="text"
                        value={editAlg}
                        onChange={(e) => setEditAlg(e.target.value)}
                        className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 font-mono text-xs text-zinc-100"
                      />
                      <input
                        type="text"
                        value={editNotes}
                        onChange={(e) => setEditNotes(e.target.value)}
                        placeholder="Optional note / fingertrick..."
                        className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-100"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (editAlg.trim()) onUpdate(entry.id, editAlg.trim(), editNotes.trim() || undefined);
                            setEditingId(null);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1 text-xs font-semibold text-zinc-950"
                        >
                          <Check className="h-3 w-3" />
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-lg bg-zinc-800 px-2.5 py-1 text-xs text-zinc-300"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <code className="block break-words font-mono text-xs font-semibold text-emerald-400">
                        {entry.alg}
                      </code>
                      <div className="text-[11px] text-zinc-500">
                        Setup: <span className="font-mono">{invertAlg(entry.alg)}</span>
                      </div>
                      {entry.notes && <p className="text-xs text-zinc-400">{entry.notes}</p>}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
