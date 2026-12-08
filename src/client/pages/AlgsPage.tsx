import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import {
  Bookmark,
  BookmarkCheck,
  BookMarked,
  Box,
  Dumbbell,
  ExternalLink,
  Filter,
  Layers,
  Plus,
  X,
} from "lucide-react";
import {
  ALG_PUZZLES,
  ALG_SETS,
  type AlgPuzzleId,
  type AlgSetId,
  type CuratedAlgCase,
  getSetupForCase,
} from "../../shared/cubing/algSets";
import { useAlgSet } from "../hooks/useAlgSet";
import { useAlgSheet } from "../hooks/useAlgSheet";
import { LastLayerDiagram } from "../components/LastLayerDiagram";
import { TwistyCube } from "../components/TwistyCube";
import { SolverAvatar } from "../components/SolverAvatar";
import { CubeLoader } from "../components/CubeLoader";
import { ModernSelect } from "../components/ModernSelect";
import { AddAlgorithmModal } from "../components/AddAlgorithmModal";
import { PageHeader, PillTabs, SearchInput } from "../components/ui";

type AlgsTab = "standard" | "recon";

interface AlgListItem {
  category: string;
  case_name: string;
  total_uses: number;
  unique_algs: number;
  top_alg: string;
  top_alg_uses: number;
  preview_alg: string;
  solvers: string[];
}

interface AlgCaseDetail {
  category: string;
  case_name: string;
  preview_alg: string;
  total_uses: number;
  variants: Array<{
    normalized_alg: string;
    uses: number;
    move_count: number;
    solvers: Array<{
      solver_name: string;
      solver_wca_id: string | null;
      solver_avatar?: string | null;
      uses: number;
      solves: Array<{
        id: number;
        time_display: string;
        raw_alg: string;
        competition_name: string | null;
      }>;
    }>;
  }>;
}

const STANDARD_PAGE_SIZE = 60;

export function AlgsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [addModalOpen, setAddModalOpen] = useState(false);

  // If URL has ?category= or ?case= without explicit ?tab=standard, default to "recon"
  const rawTab = searchParams.get("tab");
  const tab: AlgsTab =
    rawTab === "recon" || rawTab === "standard"
      ? rawTab
      : searchParams.get("category") || searchParams.get("case")
        ? "recon"
        : "standard";

  const currentSetParam = searchParams.get("set") || "oll";
  const currentSet: AlgSetId = ALG_SETS.some((s) => s.id === currentSetParam)
    ? (currentSetParam as AlgSetId)
    : "oll";

  const setTab = (nextTab: AlgsTab) => {
    const next = new URLSearchParams();
    next.set("tab", nextTab);
    setSearchParams(next, { replace: true });
  };

  const openReconCase = (cat: string, caseName: string) => {
    const next = new URLSearchParams();
    next.set("tab", "recon");
    next.set("category", cat);
    next.set("case", caseName);
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={
          <>
            <Layers className="h-3.5 w-3.5" />
            1,517+ Multi-Puzzle &amp; Pro Algorithms
          </>
        }
        title="Algorithm Library"
        subtitle="Browse complete algorithm sets across 7 WCA puzzles (3x3, 2x2, 4x4, Pyraminx, Skewb, Megaminx, Square-1) or explore real algorithms used by top cubers in competition reconstructions."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2.5 text-sm font-semibold text-zinc-100 transition hover:bg-zinc-800"
            >
              <Plus className="h-4 w-4 text-emerald-400" />
              Add Algorithm
            </button>
            <Link
              to="/trainer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400"
            >
              <Dumbbell className="h-4 w-4" />
              Practice in Trainer
            </Link>
          </div>
        }
      />

      <AddAlgorithmModal
        key={`${currentSet}-${addModalOpen}`}
        open={addModalOpen}
        defaultSet={currentSet}
        onClose={() => setAddModalOpen(false)}
        onCreated={(created) => {
          const next = new URLSearchParams();
          next.set("tab", "standard");
          next.set("set", created.set_id);
          setSearchParams(next, { replace: true });
        }}
      />

      <div className="border-b border-zinc-800 pb-3">
        <PillTabs<AlgsTab>
          activeId={tab}
          onChange={setTab}
          items={[
            {
              id: "standard",
              label: "Standard Algorithms",
              badge: "1,517",
              icon: <BookMarked className="h-4 w-4" />,
            },
            {
              id: "recon",
              label: "From Recons (Pro Usage)",
              icon: <Box className="h-4 w-4" />,
            },
          ]}
        />
      </div>

      {tab === "standard" ? (
        <StandardAlgsView onOpenReconCase={openReconCase} />
      ) : (
        <ReconAlgsView />
      )}
    </div>
  );
}

// ============================================================================
// TAB 1: STANDARD ALGORITHMS (Complete Curated Sets)
// ============================================================================
function StandardAlgsView({
  onOpenReconCase,
}: {
  onOpenReconCase: (category: string, caseName: string) => void;
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlSet = searchParams.get("set") || "oll";
  const urlCaseId = searchParams.get("case") || "";
  const activeSet: AlgSetId = ALG_SETS.some((s) => s.id === urlSet) ? (urlSet as AlgSetId) : "oll";
  const setMeta = ALG_SETS.find((s) => s.id === activeSet)!;
  const activePuzzle: AlgPuzzleId = setMeta.puzzle;
  const puzzleSets = useMemo(() => ALG_SETS.filter((s) => s.puzzle === activePuzzle), [activePuzzle]);
  const puzzleInfo = ALG_PUZZLES.find((p) => p.id === activePuzzle) ?? ALG_PUZZLES[0];

  const { cases, loading } = useAlgSet(activeSet);
  const { isPinned, togglePin } = useAlgSheet();

  const [groupFilter, setGroupFilter] = useState("ALL");
  const [q, setQ] = useState("");
  const [visibleCount, setVisibleCount] = useState(STANDARD_PAGE_SIZE);
  const [selectedCase, setSelectedCase] = useState<CuratedAlgCase | null>(null);
  const [selectedAlgIdx, setSelectedAlgIdx] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Auto-open case drawer when navigated with ?case=<caseId> (e.g. from Trainer)
  useEffect(() => {
    if (!urlCaseId || cases.length === 0) return;
    const match = cases.find((c) => c.id === urlCaseId || c.name === urlCaseId);
    if (match) setSelectedCase(match);
  }, [urlCaseId, cases]);

  useEffect(() => {
    setGroupFilter("ALL");
    setVisibleCount(STANDARD_PAGE_SIZE);
  }, [activeSet]);

  useEffect(() => {
    setSelectedAlgIdx(0);
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selectedCase) {
      if (!dialog.open) dialog.showModal();
    } else {
      if (dialog.open) dialog.close();
    }
  }, [selectedCase]);

  const groups = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of cases) {
      counts.set(c.group, (counts.get(c.group) ?? 0) + 1);
    }
    return Array.from(counts.entries());
  }, [cases]);

  const filteredCases = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return cases.filter((c) => {
      if (groupFilter !== "ALL" && c.group !== groupFilter) return false;
      if (!needle) return true;
      return (
        c.name.toLowerCase().includes(needle) ||
        c.group.toLowerCase().includes(needle) ||
        c.algs.some((a) => a.toLowerCase().includes(needle))
      );
    });
  }, [cases, groupFilter, q]);

  const displayedCases = filteredCases.slice(0, visibleCount);

  const selectSet = (setId: AlgSetId) => {
    const next = new URLSearchParams(searchParams);
    next.set("tab", "standard");
    next.set("set", setId);
    next.delete("case");
    setSearchParams(next, { replace: true });
  };

  const selectPuzzle = (puzzleId: AlgPuzzleId) => {
    const firstSet = ALG_SETS.find((s) => s.puzzle === puzzleId);
    if (firstSet) selectSet(firstSet.id);
  };

  return (
    <div className="space-y-4">
      {/* Puzzle Selector */}
      <PillTabs<AlgPuzzleId>
        variant="compact"
        activeId={activePuzzle}
        onChange={selectPuzzle}
        items={ALG_PUZZLES.map((p) => ({
          id: p.id,
          label: p.name,
          icon: <span className={`cubing-icon ${p.iconClass} text-sm`} aria-hidden="true" />,
        }))}
      />

      {/* Set Selector Pills (scoped to active puzzle) */}
      <PillTabs<AlgSetId>
        variant="compact"
        activeId={activeSet}
        onChange={selectSet}
        items={puzzleSets.map((s) => ({
          id: s.id,
          label: s.name,
          badge: s.count,
        }))}
      />

      {/* Set Info + Group Dropdown + Search */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4 lg:flex-row lg:items-center">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold text-white">{setMeta.name}</h2>
            <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
              {setMeta.level}
            </span>
            <span className="text-xs text-zinc-500">
              {filteredCases.length} / {cases.length} cases
            </span>
          </div>
          <p className="mt-0.5 text-xs text-zinc-400">{setMeta.description}</p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          {groups.length > 1 && (
            <ModernSelect
              value={groupFilter}
              onChange={(val) => {
                setGroupFilter(val);
                setVisibleCount(STANDARD_PAGE_SIZE);
              }}
              ariaLabel="Filter by subgroup"
              icon={<Filter className="h-3.5 w-3.5" />}
              className="w-full sm:w-52"
              options={[
                { value: "ALL", label: "All Subgroups", badge: cases.length },
                ...groups.map(([g, count]) => ({ value: g, label: g, badge: count })),
              ]}
            />
          )}
          <SearchInput
            value={q}
            onChange={(val) => {
              setQ(val);
              setVisibleCount(STANDARD_PAGE_SIZE);
            }}
            placeholder={`Search ${setMeta.shortName} cases or algs...`}
            className="w-full sm:w-64"
          />
          <Link
            to={`/trainer?set=${activeSet}`}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-zinc-800 px-3.5 py-2 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30 hover:bg-zinc-700"
          >
            <Dumbbell className="h-3.5 w-3.5" />
            Train {setMeta.shortName}
          </Link>
        </div>
      </div>

      {/* Slide-over Detail Drawer for Standard Case */}
      <dialog
        ref={dialogRef}
        onCancel={(e) => {
          e.preventDefault();
          setSelectedCase(null);
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) setSelectedCase(null);
        }}
        aria-label={selectedCase ? `${selectedCase.name} algorithm details` : "Algorithm details"}
        className="fixed inset-0 m-0 ml-auto h-dvh max-h-dvh w-full max-w-xl border-l border-zinc-800 bg-zinc-950 p-0 text-zinc-100 shadow-2xl backdrop:bg-black/65 backdrop:backdrop-blur-xs open:flex open:flex-col"
      >
        {selectedCase && (
          <>
            <div className="flex items-start justify-between gap-4 border-b border-zinc-800/90 bg-zinc-900/80 p-5">
              <div className="flex items-center gap-3.5">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 p-1">
                  {selectedCase.diagramMode !== "NONE" ? (
                    <LastLayerDiagram
                      alg={selectedCase.algs[selectedAlgIdx] ?? selectedCase.algs[0]}
                      mode={selectedCase.diagramMode}
                      className="h-full w-full"
                    />
                  ) : (
                    <span className={`cubing-icon ${puzzleInfo.iconClass} text-3xl text-emerald-400`} />
                  )}
                </div>
                <div>
                  <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-300">
                    {setMeta.name} · {selectedCase.group}
                  </span>
                  <h3 className="mt-1 text-xl font-bold text-white">{selectedCase.name}</h3>
                  {selectedCase.source && (
                    <p className="text-[11px] text-zinc-500">Reference: {selectedCase.source}</p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCase(null)}
                aria-label="Close detail"
                className="rounded-lg border border-zinc-700 p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain p-5">
              {/* Interactive 3D Preview */}
              <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
                <TwistyCube
                  key={`${selectedCase.id}-${selectedAlgIdx}`}
                  puzzle={setMeta.puzzle}
                  alg={selectedCase.algs[selectedAlgIdx] ?? selectedCase.algs[0]}
                  setupAnchor="end"
                  tempoScale={1.3}
                  className="h-80 w-full"
                />
              </div>

              {/* Setup Scramble */}
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  Setup Scramble
                </div>
                <code className="mt-1 block select-all font-mono text-xs text-zinc-200">
                  {getSetupForCase(selectedCase, false)}
                </code>
              </div>

              {/* Algorithm Variants */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Algorithms ({selectedCase.algs.length})
                </h4>
                {selectedCase.algs.map((alg, idx) => {
                  const pinId = `${selectedCase.id}-${idx}`;
                  const pinned = isPinned(pinId);
                  const isPlaying = idx === selectedAlgIdx;
                  return (
                    <div
                      key={alg}
                      onClick={() => setSelectedAlgIdx(idx)}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 transition ${
                        isPlaying
                          ? "border-emerald-500/60 bg-emerald-500/10"
                          : "border-zinc-800 bg-zinc-900/60 hover:border-zinc-700"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                          <span>{idx === 0 ? "Primary" : `Alternative ${idx}`}</span>
                          {isPlaying && (
                            <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] text-emerald-300">
                              3D Active
                            </span>
                          )}
                        </div>
                        <code className="mt-0.5 block break-words font-mono text-sm font-semibold text-emerald-400">
                          {alg}
                        </code>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          togglePin({
                            id: pinId,
                            name: selectedCase.name,
                            category: setMeta.shortName,
                            alg,
                            diagramMode: selectedCase.diagramMode,
                            proCategory: selectedCase.proCategory,
                            proCaseName: selectedCase.proCaseName,
                          });
                        }}
                        className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                          pinned
                            ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
                            : "border-zinc-700 bg-zinc-950 text-zinc-300 hover:bg-zinc-800"
                        }`}
                      >
                        {pinned ? (
                          <BookmarkCheck className="h-3.5 w-3.5" />
                        ) : (
                          <Bookmark className="h-3.5 w-3.5" />
                        )}
                        {pinned ? "Pinned" : "Pin"}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Actions: Link to Pro Recons or Trainer */}
              <div className="flex flex-wrap gap-2 pt-2">
                <Link
                  to={`/trainer?set=${activeSet}`}
                  onClick={() => setSelectedCase(null)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-400"
                >
                  <Dumbbell className="h-3.5 w-3.5" />
                  Train in Trainer
                </Link>
                {selectedCase.proCategory && selectedCase.proCaseName && (
                  <button
                    type="button"
                    onClick={() => {
                      const cat = selectedCase.proCategory!;
                      const name = selectedCase.proCaseName!;
                      setSelectedCase(null);
                      onOpenReconCase(cat, name);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                  >
                    View Pro Usage in Recons
                    <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </dialog>

      {/* Cards Grid */}
      {loading ? (
        <CubeLoader label={`Loading ${setMeta.name} algorithms...`} />
      ) : displayedCases.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-10 text-center text-sm text-zinc-400">
          No cases matched your filter.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {displayedCases.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCase(c)}
                className="flex gap-3.5 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-3.5 text-left transition hover:border-zinc-700 hover:bg-zinc-900/70"
              >
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 p-1">
                  {c.diagramMode !== "NONE" ? (
                    <LastLayerDiagram
                      alg={c.algs[0]}
                      mode={c.diagramMode}
                      className="h-full w-full"
                    />
                  ) : (
                    <span className={`cubing-icon ${puzzleInfo.iconClass} text-2xl text-emerald-400/90`} />
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-semibold text-white">{c.name}</span>
                    <span className="shrink-0 rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400">
                      {c.group}
                    </span>
                  </div>
                  <code className="block truncate font-mono text-xs text-emerald-400">{c.algs[0]}</code>
                  <div className="flex items-center justify-between text-[11px] text-zinc-500">
                    <span>
                      {c.algs.length} alg{c.algs.length === 1 ? "" : "s"}
                    </span>
                    {c.proCategory && c.proCaseName && (
                      <span className="text-emerald-400/80">Pro recon linked</span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>

          {visibleCount < filteredCases.length && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((n) => n + STANDARD_PAGE_SIZE)}
                className="rounded-xl border border-zinc-700 bg-zinc-900 px-5 py-2.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
              >
                Load More ({filteredCases.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ============================================================================
// TAB 2: PRO RECON ALGORITHMS (Extracted from Real Competition Recons)
// ============================================================================
function ReconAlgsView() {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get("category") ?? "ALL";
  const selectedCase = searchParams.get("case") ?? "";
  const solverFilter = searchParams.get("solver") ?? "";

  const [categories, setCategories] = useState<Array<{ category: string; count: number; cases: number }>>([]);
  const [items, setItems] = useState<AlgListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [detail, setDetail] = useState<AlgCaseDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [activeVariantAlg, setActiveVariantAlg] = useState<string>("");
  const [solversModal, setSolversModal] = useState<{
    caseName: string;
    alg: string;
    solvers: AlgCaseDetail["variants"][number]["solvers"];
  } | null>(null);
  const [solverModalQ, setSolverModalQ] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { isPinned, togglePin } = useAlgSheet();

  useEffect(() => {
    if (detail?.variants[0]?.normalized_alg) {
      setActiveVariantAlg(detail.variants[0].normalized_alg);
    } else if (detail?.preview_alg) {
      setActiveVariantAlg(detail.preview_alg);
    } else {
      setActiveVariantAlg("");
    }
  }, [detail]);

  const isDrawerOpen = Boolean(selectedCase);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isDrawerOpen) {
      if (!dialog.open) dialog.showModal();
    } else {
      if (dialog.open) dialog.close();
    }
  }, [isDrawerOpen]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    const params = new URLSearchParams();
    if (category && category !== "ALL") params.set("category", category);
    if (solverFilter) params.set("solver", solverFilter);
    if (q.trim()) params.set("q", q.trim());

    fetch(`/api/algs?${params.toString()}`, { signal: controller.signal })
      .then((r) => r.json() as Promise<{ categories: typeof categories; items: AlgListItem[] }>)
      .then((res) => {
        setCategories(res.categories ?? []);
        setItems(res.items ?? []);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name !== "AbortError") setLoading(false);
      });
    return () => controller.abort();
  }, [category, solverFilter, q]);

  useEffect(() => {
    if (!selectedCase || category === "ALL") {
      if (selectedCase) {
        const match = items.find((i) => i.case_name === selectedCase);
        if (match) {
          setDetailLoading(true);
          fetch(`/api/algs/${encodeURIComponent(match.category)}/${encodeURIComponent(match.case_name)}`)
            .then((r) => r.json() as Promise<AlgCaseDetail>)
            .then((res) => {
              setDetail(res);
              setDetailLoading(false);
            })
            .catch(() => setDetailLoading(false));
        }
      } else {
        setDetail(null);
      }
      return;
    }

    setDetailLoading(true);
    fetch(`/api/algs/${encodeURIComponent(category)}/${encodeURIComponent(selectedCase)}`)
      .then((r) => r.json() as Promise<AlgCaseDetail>)
      .then((res) => {
        setDetail(res);
        setDetailLoading(false);
      })
      .catch(() => setDetailLoading(false));
  }, [category, selectedCase, items]);

  const selectCategory = (cat: string) => {
    const next = new URLSearchParams(searchParams);
    next.set("tab", "recon");
    next.set("category", cat);
    next.delete("case");
    setSearchParams(next, { replace: true });
  };

  const openCase = (cat: string, caseName: string) => {
    const next = new URLSearchParams(searchParams);
    next.set("tab", "recon");
    next.set("category", cat);
    next.set("case", caseName);
    setSearchParams(next, { replace: true });
  };

  const closeDetail = () => {
    const next = new URLSearchParams(searchParams);
    next.delete("case");
    setSearchParams(next, { replace: true });
    setDetail(null);
  };

  return (
    <div className="space-y-5">
      {/* Category tabs & search */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <PillTabs
          variant="compact"
          activeId={category}
          onChange={selectCategory}
          items={[
            { id: "ALL", label: "All Sets" },
            ...categories.map((c) => ({ id: c.category, label: c.category, badge: c.cases })),
          ]}
        />

        <SearchInput value={q} onChange={setQ} placeholder="Search case, alg, or cuber..." />
      </div>

      {/* Slide-over Dialog Drawer for Case Detail */}
      <dialog
        ref={dialogRef}
        onCancel={(e) => {
          e.preventDefault();
          if (solversModal) {
            setSolversModal(null);
          } else {
            closeDetail();
          }
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) closeDetail();
        }}
        aria-label={detail ? `${detail.case_name} algorithm details` : "Algorithm details"}
        className="fixed inset-0 m-0 ml-auto h-dvh max-h-dvh w-full max-w-xl border-l border-zinc-800 bg-zinc-950 p-0 text-zinc-100 shadow-2xl backdrop:bg-black/65 backdrop:backdrop-blur-xs open:flex open:flex-col"
      >
        <div className="flex items-start justify-between gap-4 border-b border-zinc-800/90 bg-zinc-900/80 p-5 backdrop-blur-md">
          <div className="flex items-center gap-4">
            {detail?.preview_alg && (
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 p-1.5">
                <LastLayerDiagram
                  alg={detail.preview_alg}
                  mode={detail.category === "OLL" ? "OLL" : "PLL"}
                  className="h-full w-full"
                />
              </div>
            )}
            <div>
              {detail?.category && (
                <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-300">
                  {detail.category}
                </span>
              )}
              <h2 className="mt-1 text-xl font-bold text-white">
                {detailLoading ? "Loading..." : detail?.case_name || selectedCase}
              </h2>
              {detail && !detailLoading && (
                <p className="text-xs text-zinc-400">
                  Seen {detail.total_uses.toLocaleString()} times across {detail.variants.length} algorithm variant
                  {detail.variants.length === 1 ? "" : "s"}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={closeDetail}
            aria-label="Close algorithm detail"
            className="rounded-lg border border-zinc-700 p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto overscroll-contain p-5">
          {detailLoading && <CubeLoader label="Loading algorithm variants..." size="sm" className="py-10" />}
          {!detailLoading && activeVariantAlg && (
            <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
              <TwistyCube
                key={`${detail?.case_name}-${activeVariantAlg}`}
                alg={activeVariantAlg}
                setupAnchor="end"
                tempoScale={1.3}
                className="h-80 w-full"
              />
            </div>
          )}
          {!detailLoading &&
            detail?.variants.map((v) => {
              const pct = Math.round((v.uses / Math.max(1, detail.total_uses)) * 100);
              const pinId = `pro-${detail.category}-${detail.case_name}-${v.normalized_alg}`;
              const pinned = isPinned(pinId);
              const isPlaying = activeVariantAlg === v.normalized_alg;
              const MAX_VISIBLE_SOLVERS = 6;
              const visibleSolvers = v.solvers.slice(0, MAX_VISIBLE_SOLVERS);
              const hiddenCount = Math.max(0, v.solvers.length - MAX_VISIBLE_SOLVERS);
              return (
                <div
                  key={v.normalized_alg}
                  onClick={() => setActiveVariantAlg(v.normalized_alg)}
                  className={`cursor-pointer rounded-xl border p-3.5 transition ${
                    isPlaying
                      ? "border-emerald-500/60 bg-emerald-500/10"
                      : "border-zinc-800 bg-zinc-900/60 hover:border-zinc-700"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <code className="break-words text-sm font-semibold text-zinc-100">{v.normalized_alg}</code>
                      {isPlaying && (
                        <span className="shrink-0 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                          3D Active
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2.5 text-xs text-zinc-400">
                      <span className="font-mono">{v.move_count} STM</span>
                      <span className="font-mono font-semibold text-emerald-400">
                        {v.uses}× ({pct}%)
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          togglePin({
                            id: pinId,
                            name: detail.case_name,
                            category: detail.category,
                            alg: v.normalized_alg,
                            diagramMode: detail.category === "OLL" ? "OLL" : "PLL",
                            proCategory: detail.category,
                            proCaseName: detail.case_name,
                          });
                        }}
                        title="Pin to My Alg Sheet"
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition ${
                          pinned
                            ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
                            : "border-zinc-700 bg-zinc-950 text-zinc-300 hover:bg-zinc-800"
                        }`}
                      >
                        {pinned ? <BookmarkCheck className="h-3 w-3" /> : <Bookmark className="h-3 w-3" />}
                        {pinned ? "Pinned" : "Pin"}
                      </button>
                    </div>
                  </div>

                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                    <div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.max(4, pct)}%` }} />
                  </div>

                  {/* Max ~3 rows of solver chips + More popup modal */}
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    {visibleSolvers.map((sv) => {
                      const targetUrl =
                        sv.uses === 1 && sv.solves[0]
                          ? `/solve/${sv.solves[0].id}`
                          : `/recons?solver=${encodeURIComponent(sv.solver_name)}&q=${encodeURIComponent(v.normalized_alg)}`;
                      return (
                        <Link
                          key={sv.solver_name}
                          to={targetUrl}
                          onClick={(e) => {
                            e.stopPropagation();
                            dialogRef.current?.close();
                          }}
                          className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-950 py-1 pl-1.5 pr-2.5 text-xs transition hover:border-emerald-500/40 hover:bg-zinc-900"
                        >
                          <SolverAvatar name={sv.solver_name} avatarUrl={sv.solver_avatar} size="xs" />
                          <span className="font-medium text-zinc-200">{sv.solver_name}</span>
                          <span className="font-mono text-[11px] text-zinc-500">({sv.uses}×)</span>
                        </Link>
                      );
                    })}
                    {hiddenCount > 0 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSolverModalQ("");
                          setSolversModal({
                            caseName: detail.case_name,
                            alg: v.normalized_alg,
                            solvers: v.solvers,
                          });
                        }}
                        className="inline-flex items-center rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
                      >
                        +{hiddenCount} more
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
        </div>

        {/* Popup Modal for All Solvers using an Algorithm Variant */}
        {solversModal && (
          <div
            role="dialog"
            aria-modal="true"
            data-modal-open="true"
            aria-label={`All solvers using ${solversModal.alg}`}
            onClick={() => setSolversModal(null)}
            className="fixed inset-0 z-50 flex items-center justify-center overscroll-contain bg-black/75 p-4 backdrop-blur-xs"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[80dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3 border-b border-zinc-800 bg-zinc-900/80 p-4">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-emerald-300">
                    {solversModal.caseName} · {solversModal.solvers.length} solvers
                  </div>
                  <code className="mt-0.5 block break-words font-mono text-sm font-bold text-white">
                    {solversModal.alg}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={() => setSolversModal(null)}
                  aria-label="Close solvers modal"
                  className="rounded-lg border border-zinc-700 p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="border-b border-zinc-800/80 p-3">
                <SearchInput
                  value={solverModalQ}
                  onChange={setSolverModalQ}
                  placeholder="Filter solver name..."
                  className="w-full"
                />
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                <div className="flex flex-wrap gap-2">
                  {solversModal.solvers
                    .filter((sv) =>
                      !solverModalQ.trim()
                        ? true
                        : sv.solver_name.toLowerCase().includes(solverModalQ.trim().toLowerCase()),
                    )
                    .map((sv) => {
                      const targetUrl =
                        sv.uses === 1 && sv.solves[0]
                          ? `/solve/${sv.solves[0].id}`
                          : `/recons?solver=${encodeURIComponent(sv.solver_name)}&q=${encodeURIComponent(solversModal.alg)}`;
                      return (
                        <Link
                          key={sv.solver_name}
                          to={targetUrl}
                          onClick={() => {
                            setSolversModal(null);
                            dialogRef.current?.close();
                          }}
                          className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/70 py-1 pl-1.5 pr-2.5 text-xs transition hover:border-emerald-500/40 hover:bg-zinc-800"
                        >
                          <SolverAvatar name={sv.solver_name} avatarUrl={sv.solver_avatar} size="xs" />
                          <span className="font-medium text-zinc-200">{sv.solver_name}</span>
                          <span className="font-mono text-[11px] text-zinc-400">({sv.uses}×)</span>
                        </Link>
                      );
                    })}
                </div>
              </div>
            </div>
          </div>
        )}
      </dialog>

      {/* Algorithm Cards Grid */}
      {loading ? (
        <CubeLoader label="Loading extracted algorithms..." />
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-10 text-center text-sm text-zinc-400">
          No extracted algorithms matched your filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <button
              key={`${item.category}-${item.case_name}`}
              type="button"
              onClick={() => openCase(item.category, item.case_name)}
              className={`flex gap-3.5 rounded-2xl border p-4 text-left transition ${
                selectedCase === item.case_name
                  ? "border-emerald-500 bg-emerald-500/5"
                  : "border-zinc-800/80 bg-zinc-900/40 hover:border-zinc-700 hover:bg-zinc-900/70"
              }`}
            >
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 p-1.5">
                {item.preview_alg ? (
                  <LastLayerDiagram
                    alg={item.preview_alg}
                    mode={item.category === "OLL" ? "OLL" : "PLL"}
                    className="h-full w-full"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-zinc-600">
                    <Layers className="h-7 w-7" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-semibold text-white">{item.case_name}</span>
                  <span className="shrink-0 rounded-full bg-zinc-800 px-2 py-0.5 font-mono text-[11px] text-emerald-400">
                    {item.total_uses}×
                  </span>
                </div>
                <p className="truncate font-mono text-xs text-zinc-300">{item.top_alg}</p>
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {item.solvers.slice(0, 3).map((s) => (
                    <span
                      key={s}
                      className="rounded bg-zinc-950 px-1.5 py-0.5 text-[10px] text-zinc-400 ring-1 ring-zinc-800"
                    >
                      {s}
                    </span>
                  ))}
                  {item.unique_algs > 1 && (
                    <span className="text-[10px] text-zinc-500">+{item.unique_algs} variants</span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
