import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Bookmark, BookmarkCheck, Dumbbell, Layers, Search, X } from "lucide-react";
import { LastLayerDiagram } from "../components/LastLayerDiagram";
import { SolverAvatar } from "../components/SolverAvatar";
import { CubeLoader } from "../components/CubeLoader";
import { useAlgSheet } from "../hooks/useAlgSheet";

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

export function AlgsPage() {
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
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { isPinned, togglePin } = useAlgSheet();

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
      // If category is ALL, try to find matching item's category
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
    next.set("category", cat);
    next.delete("case");
    setSearchParams(next, { replace: true });
  };

  const openCase = (cat: string, caseName: string) => {
    const next = new URLSearchParams(searchParams);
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
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold text-white">Algorithm Library</h1>
          <p className="text-sm text-zinc-400">
            Real OLL, PLL, ZBLL, and COLL algorithms automatically extracted from solve reconstructions and mapped to the cubers who use them in competition.
          </p>
        </div>
        <Link
          to="/trainer"
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400 sm:self-auto"
        >
          <Dumbbell className="h-3.5 w-3.5" />
          Practice in Trainer
        </Link>
      </div>

      {/* Category tabs & search */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => selectCategory("ALL")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              category === "ALL"
                ? "bg-emerald-500 text-zinc-950"
                : "bg-zinc-900 text-zinc-300 ring-1 ring-zinc-800 hover:bg-zinc-800"
            }`}
          >
            All Sets
          </button>
          {categories.map((c) => (
            <button
              key={c.category}
              type="button"
              onClick={() => selectCategory(c.category)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                category === c.category
                  ? "bg-emerald-500 text-zinc-950"
                  : "bg-zinc-900 text-zinc-300 ring-1 ring-zinc-800 hover:bg-zinc-800"
              }`}
            >
              {c.category} <span className="opacity-65">({c.cases})</span>
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search case, alg, or cuber..."
            className="w-full rounded-xl border border-zinc-800 bg-zinc-950 py-2 pl-9 pr-3 text-sm text-zinc-100"
          />
        </div>
      </div>

      {/* Slide-over Dialog Drawer for Case Detail (preserves grid scroll position!) */}
      <dialog
        ref={dialogRef}
        onCancel={(e) => {
          e.preventDefault();
          closeDetail();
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
          {detailLoading && (
            <CubeLoader label="Loading algorithm variants..." size="sm" className="py-10" />
          )}
          {!detailLoading &&
            detail?.variants.map((v) => {
              const pct = Math.round((v.uses / Math.max(1, detail.total_uses)) * 100);
              return (
                <div
                  key={v.normalized_alg}
                  className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <code className="text-sm font-semibold text-zinc-100">{v.normalized_alg}</code>
                    <div className="flex items-center gap-2.5 text-xs text-zinc-400">
                      <span className="font-mono">{v.move_count} STM</span>
                      <span className="font-mono font-semibold text-emerald-400">
                        {v.uses}× ({pct}%)
                      </span>
                      {detail && (
                        <button
                          type="button"
                          onClick={() =>
                            togglePin({
                              id: `pro-${detail.category}-${detail.case_name}-${v.normalized_alg}`,
                              name: detail.case_name,
                              category: detail.category,
                              alg: v.normalized_alg,
                              diagramMode: detail.category === "OLL" ? "OLL" : "PLL",
                              proCategory: detail.category,
                              proCaseName: detail.case_name,
                            })
                          }
                          title="Pin to My Alg Sheet"
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition ${
                            isPinned(`pro-${detail.category}-${detail.case_name}-${v.normalized_alg}`)
                              ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
                              : "border-zinc-700 bg-zinc-950 text-zinc-300 hover:bg-zinc-800"
                          }`}
                        >
                          {isPinned(`pro-${detail.category}-${detail.case_name}-${v.normalized_alg}`) ? (
                            <BookmarkCheck className="h-3 w-3" />
                          ) : (
                            <Bookmark className="h-3 w-3" />
                          )}
                          {isPinned(`pro-${detail.category}-${detail.case_name}-${v.normalized_alg}`)
                            ? "Pinned"
                            : "Pin"}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {v.solvers.map((sv) => {
                      const targetUrl =
                        sv.uses === 1 && sv.solves[0]
                          ? `/solve/${sv.solves[0].id}`
                          : `/?solver=${encodeURIComponent(sv.solver_name)}&q=${encodeURIComponent(v.normalized_alg)}`;
                      return (
                        <Link
                          key={sv.solver_name}
                          to={targetUrl}
                          onClick={() => dialogRef.current?.close()}
                          className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-950 py-1 pl-1.5 pr-2.5 text-xs transition hover:border-emerald-500/40 hover:bg-zinc-900"
                        >
                          <SolverAvatar name={sv.solver_name} avatarUrl={sv.solver_avatar} size="xs" />
                          <span className="font-medium text-zinc-200">{sv.solver_name}</span>
                          <span className="font-mono text-[11px] text-zinc-500">({sv.uses}×)</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })}
        </div>
      </dialog>

      {/* Algorithm Cards Grid */}
      {loading ? (
        <CubeLoader label="Loading extracted algorithms..." />
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-10 text-center text-sm text-zinc-400">
          No extracted algorithms yet. Import solves or add a reconstruction with <code className="text-emerald-300">// OLL</code> and <code className="text-emerald-300">// PLL</code> comments.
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
                    <span className="text-[10px] text-zinc-500">
                      +{item.unique_algs} variants
                    </span>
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
