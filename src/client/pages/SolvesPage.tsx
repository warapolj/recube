import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import {
  ArrowUpDown,
  Award,
  Box,
  Calendar,
  GitCompareArrows,
  Globe,
  Play,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trophy,
  User,
  X,
} from "lucide-react";
import { ModernSelect } from "../components/ModernSelect";
import { SolverAvatar } from "../components/SolverAvatar";
import { EventBadge, EventIcon } from "../components/EventBadge";
import { CubeLoader } from "../components/CubeLoader";
import { RecordBadges } from "../components/ui";
import { countryToFlag, countryToName } from "../../shared/countries";
import { formatEventLabel, type SolveRecord } from "../../shared/types";

interface SolverFacet {
  solver_name: string;
  solver_wca_id: string | null;
  solver_avatar: string | null;
  solver_country?: string | null;
  count: number;
}

interface SolvesResponse {
  items: SolveRecord[];
  total: number;
  total_solvers?: number;
  page: number;
  limit: number;
  facets: {
    events: Array<{ event: string; count: number }>;
    methods: Array<{ method: string; count: number }>;
    solvers: SolverFacet[];
    countries?: Array<{ country: string; count: number }>;
  };
}

export function SolvesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState<SolvesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  const event = searchParams.get("event") ?? "";
  const solverParam = searchParams.get("solver") ?? "";
  const country = searchParams.get("country") ?? "";
  const method = searchParams.get("method") ?? "";
  const record = searchParams.get("record") ?? "";
  const q = searchParams.get("q") ?? "";
  const sort = searchParams.get("sort") ?? "date_desc";
  const page = parseInt(searchParams.get("page") ?? "1", 10);

  const selectedSolvers = solverParam
    ? solverParam
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const [searchInput, setSearchInput] = useState(q);
  const [solverQuery, setSolverQuery] = useState("");
  const [solverDropdownOpen, setSolverDropdownOpen] = useState(false);
  const [solverResults, setSolverResults] = useState<SolverFacet[]>([]);
  const [solverTotal, setSolverTotal] = useState(0);
  const [solverHasMore, setSolverHasMore] = useState(false);
  const [solverLoading, setSolverLoading] = useState(false);
  const solverBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSearchInput(q);
  }, [q]);

  // Close solver picker dropdown on click outside
  useEffect(() => {
    if (!solverDropdownOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (solverBoxRef.current && !solverBoxRef.current.contains(e.target as Node)) {
        setSolverDropdownOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [solverDropdownOpen]);

  // Fetch first page of matching solvers from D1 when opened or filters/query change
  useEffect(() => {
    if (!solverDropdownOpen) return;
    let cancelled = false;
    setSolverResults([]);
    const timer = setTimeout(() => {
      setSolverLoading(true);
      const params = new URLSearchParams({ limit: "30", offset: "0" });
      if (solverQuery.trim()) params.set("q", solverQuery.trim());
      if (country) params.set("country", country);
      if (event) params.set("event", event);
      if (method) params.set("method", method);
      fetch(`/api/solves/solvers?${params.toString()}`)
        .then(
          (r) =>
            r.json() as Promise<{ items: SolverFacet[]; total: number; has_more: boolean }>
        )
        .then((res) => {
          if (cancelled) return;
          setSolverResults(res.items ?? []);
          setSolverTotal(res.total ?? 0);
          setSolverHasMore(Boolean(res.has_more));
          setSolverLoading(false);
        })
        .catch(() => {
          if (!cancelled) setSolverLoading(false);
        });
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [solverQuery, solverDropdownOpen, country, event, method]);

  const loadMoreSolvers = () => {
    if (solverLoading || !solverHasMore) return;
    setSolverLoading(true);
    const params = new URLSearchParams({
      limit: "30",
      offset: String(solverResults.length),
    });
    if (solverQuery.trim()) params.set("q", solverQuery.trim());
    if (country) params.set("country", country);
    if (event) params.set("event", event);
    if (method) params.set("method", method);
    fetch(`/api/solves/solvers?${params.toString()}`)
      .then(
        (r) =>
          r.json() as Promise<{ items: SolverFacet[]; total: number; has_more: boolean }>
      )
      .then((res) => {
        setSolverResults((prev) => {
          const seen = new Set(prev.map((x) => x.solver_name));
          const merged = [...prev];
          for (const item of res.items ?? []) {
            if (!seen.has(item.solver_name)) merged.push(item);
          }
          return merged;
        });
        setSolverTotal(res.total ?? 0);
        setSolverHasMore(Boolean(res.has_more));
        setSolverLoading(false);
      })
      .catch(() => setSolverLoading(false));
  };

  const handleSolverListScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (el.scrollHeight - el.scrollTop - el.clientHeight < 48) {
      loadMoreSolvers();
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    const params = new URLSearchParams();
    if (event) params.set("event", event);
    if (solverParam) params.set("solver", solverParam);
    if (country) params.set("country", country);
    if (method) params.set("method", method);
    if (record) params.set("record", record);
    if (q) params.set("q", q);
    if (sort) params.set("sort", sort);
    params.set("page", String(page));

    fetch(`/api/solves?${params.toString()}`, { signal: controller.signal })
      .then(async (r) => {
        const json = (await r.json()) as SolvesResponse & { error?: string; detail?: string };
        if (!r.ok || !Array.isArray(json.items)) {
          throw new Error(json.detail || json.error || `Request failed (${r.status})`);
        }
        return json;
      })
      .then((res) => {
        setApiError(null);
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setApiError(err instanceof Error ? err.message : String(err));
          setData(null);
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [event, solverParam, country, method, record, q, sort, page]);

  const updateParam = (key: string, val: string) => {
    const next = new URLSearchParams(searchParams);
    if (val) next.set(key, val);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setSearchParams(next, { replace: true });
  };

  const toggleSolver = (name: string) => {
    const exists = selectedSolvers.includes(name);
    const nextList = exists
      ? selectedSolvers.filter((s) => s !== name)
      : [...selectedSolvers, name];
    updateParam("solver", nextList.join(","));
    setSolverQuery("");
    setSolverDropdownOpen(false);
  };

  const hasActiveFilters = Boolean(
    event || country || method || record || q || selectedSolvers.length > 0 || sort !== "date_desc"
  );

  const clearAllFilters = () => {
    setSearchInput("");
    setSolverQuery("");
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="rounded-2xl border border-zinc-800/80 bg-gradient-to-br from-zinc-900 via-zinc-900/80 to-emerald-950/30 p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <Box className="h-3.5 w-3.5" aria-hidden="true" />
              Interactive 3D Reconstructions &amp; Alg Analytics
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Speedcubing Reconstructions
            </h1>
            <p className="max-w-2xl text-sm text-zinc-400">
              Explore, compare, and contribute solve reconstructions with interactive 3D playback, WCA scramble mapping, and automatic OLL/PLL algorithm extraction.
            </p>
          </div>
          {data && (
            <div className="flex gap-3 text-sm">
              <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-4 py-2.5">
                <div className="text-xs text-zinc-500">Solves</div>
                <div className="font-mono text-lg font-bold text-emerald-400">
                  {data.total.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-4 py-2.5">
                <div className="text-xs text-zinc-500">Solvers</div>
                <div className="font-mono text-lg font-bold text-zinc-100">
                  {(data.total_solvers ?? data.facets.solvers.length).toLocaleString()}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Filters */}
      <section className="space-y-3.5 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4">
        {/* Event pills + Clear All Filters */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => updateParam("event", "")}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                !event
                  ? "bg-emerald-500 text-zinc-950"
                  : "bg-zinc-900 text-zinc-300 ring-1 ring-zinc-800 hover:bg-zinc-800"
              }`}
            >
              All Events
            </button>
            {(data?.facets.events ?? []).map((ev) => (
              <button
                key={ev.event}
                type="button"
                onClick={() => updateParam("event", ev.event)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  event === ev.event
                    ? "bg-emerald-500 text-zinc-950"
                    : "bg-zinc-900 text-zinc-300 ring-1 ring-zinc-800 hover:bg-zinc-800"
                }`}
              >
                <EventIcon event={ev.event} className="text-sm" />
                <span>{formatEventLabel(ev.event)}</span>
                <span className="opacity-60">({ev.count.toLocaleString()})</span>
              </button>
            ))}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Clear Filters
            </button>
          )}
        </div>

        {/* Search + Record + Country + Method + Sort */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <form
            className="relative sm:col-span-2 lg:col-span-3"
            onSubmit={(e) => {
              e.preventDefault();
              updateParam("q", searchInput.trim());
            }}
          >
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => {
                const val = e.target.value;
                setSearchInput(val);
                if (val === "" && q !== "") updateParam("q", "");
              }}
              placeholder="Search solver, comp, scramble..."
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 py-2 pl-9 pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
          </form>

          <div className="lg:col-span-2">
            <ModernSelect
              ariaLabel="Filter by record"
              value={record}
              onChange={(val) => updateParam("record", val)}
              icon={<Award className="h-4 w-4 text-amber-400" />}
              options={[
                { value: "", label: "All Records" },
                { value: "ANY", label: "Any Record" },
                { value: "WR", label: "WR (World)" },
                { value: "CR", label: "CR (Continental)" },
                { value: "NR", label: "NR (National)" },
                { value: "ER", label: "ER (European)" },
                { value: "AsR", label: "AsR (Asian)" },
                { value: "NAR", label: "NAR (North America)" },
                { value: "OcR", label: "OcR (Oceanian)" },
                { value: "SAR", label: "SAR (South America)" },
              ]}
            />
          </div>

          <div className="lg:col-span-3">
            <ModernSelect
              ariaLabel="Filter by solver country"
              value={country}
              onChange={(val) => updateParam("country", val)}
              icon={<Globe className="h-4 w-4" />}
              options={[
                { value: "", label: "All Countries" },
                ...(data?.facets.countries ?? []).map((ct) => ({
                  value: ct.country,
                  label: `${countryToFlag(ct.country)} ${countryToName(ct.country)}`,
                  badge: ct.count,
                })),
              ]}
            />
          </div>

          <div className="lg:col-span-2">
            <ModernSelect
              ariaLabel="Filter by method"
              value={method}
              onChange={(val) => updateParam("method", val)}
              icon={<SlidersHorizontal className="h-4 w-4" />}
              options={[
                { value: "", label: "All Methods" },
                ...(data?.facets.methods ?? []).map((m) => ({
                  value: m.method,
                  label: m.method,
                  badge: m.count,
                })),
              ]}
            />
          </div>

          <div className="lg:col-span-2">
            <ModernSelect
              ariaLabel="Sort solves"
              value={sort}
              onChange={(val) => updateParam("sort", val)}
              icon={<ArrowUpDown className="h-4 w-4" />}
              options={[
                { value: "date_desc", label: "Newest" },
                { value: "time_asc", label: "Fastest" },
                { value: "tps_desc", label: "Top TPS" },
                { value: "stm_asc", label: "Lowest STM" },
              ]}
            />
          </div>
        </div>

        {/* Multi-Solver Filter (Search ANY solver + AND / OR mode + Quick Chips) */}
        <div className="space-y-2.5 border-t border-zinc-800/70 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-400">
              <User className="h-3.5 w-3.5" /> Solvers:
            </span>

            {/* Searchable Add Solver Combobox */}
            <div ref={solverBoxRef} className="relative">
              <div className="relative flex items-center">
                <Plus className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-emerald-400" />
                <input
                  type="text"
                  value={solverQuery}
                  onFocus={() => setSolverDropdownOpen(true)}
                  onChange={(e) => {
                    setSolverQuery(e.target.value);
                    setSolverDropdownOpen(true);
                  }}
                  placeholder="Add any solver..."
                  className="w-44 rounded-lg border border-zinc-800 bg-zinc-950 py-1 pl-7 pr-2.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:w-56 focus:border-emerald-500 focus:outline-none transition-all"
                />
              </div>

              {solverDropdownOpen && (
                <div
                  onScroll={handleSolverListScroll}
                  className="absolute left-0 z-50 mt-1.5 max-h-72 w-72 overflow-y-auto overscroll-contain rounded-xl border border-zinc-700/80 bg-zinc-900/95 p-1 shadow-2xl backdrop-blur-md"
                >
                  {solverResults.length === 0 && !solverLoading ? (
                    <div className="px-3 py-2.5 text-xs text-zinc-500">No solvers found</div>
                  ) : (
                    <>
                      {solverResults.map((s) => {
                        const isPicked = selectedSolvers.includes(s.solver_name);
                        return (
                          <button
                            key={s.solver_name}
                            type="button"
                            onClick={() => toggleSolver(s.solver_name)}
                            className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                              isPicked
                                ? "bg-emerald-500/15 text-emerald-300"
                                : "text-zinc-200 hover:bg-zinc-800"
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <SolverAvatar name={s.solver_name} avatarUrl={s.solver_avatar} size="sm" />
                              <span className="min-w-0 leading-tight">
                                <span className="block truncate font-medium">{s.solver_name}</span>
                                {(s.solver_wca_id || s.solver_country) && (
                                  <span className="mt-0.5 flex items-center gap-1 font-mono text-[10px] text-zinc-500">
                                    {s.solver_country && <span>{countryToFlag(s.solver_country)}</span>}
                                    {s.solver_wca_id && <span>{s.solver_wca_id}</span>}
                                  </span>
                                )}
                              </span>
                            </span>
                            <span className="shrink-0 font-mono text-[11px] text-zinc-500">
                              {s.count}
                            </span>
                          </button>
                        );
                      })}
                      <div className="border-t border-zinc-800/80 px-2.5 py-1.5 text-center text-[11px] text-zinc-500">
                        {solverLoading
                          ? "Loading more solvers..."
                          : solverHasMore
                          ? `Showing ${solverResults.length} of ${solverTotal} — scroll for more`
                          : `Showing all ${solverResults.length} solver${solverResults.length === 1 ? "" : "s"}`}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Active Selected Solver Chips */}
            {selectedSolvers.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => toggleSolver(name)}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 py-1 pl-2.5 pr-2 text-xs font-medium text-emerald-300 ring-1 ring-emerald-500/40 hover:bg-emerald-500/30"
              >
                <span>{name}</span>
                <X className="h-3 w-3" />
              </button>
            ))}

            {selectedSolvers.length > 0 && (
              <button
                type="button"
                onClick={() => updateParam("solver", "")}
                className="text-xs text-zinc-500 underline hover:text-zinc-300"
              >
                Clear
              </button>
            )}
          </div>

          {/* Quick Top Solvers chips */}
          {data && data.facets.solvers.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {data.facets.solvers.slice(0, 10).map((s) => {
                const isSelected = selectedSolvers.includes(s.solver_name);
                return (
                  <button
                    key={s.solver_name}
                    type="button"
                    onClick={() => toggleSolver(s.solver_name)}
                    className={`inline-flex items-center gap-1.5 rounded-full py-1 pl-1.5 pr-2.5 text-xs transition ${
                      isSelected
                        ? "bg-emerald-500 font-medium text-zinc-950"
                        : "bg-zinc-950 text-zinc-300 ring-1 ring-zinc-800 hover:text-white"
                    }`}
                  >
                    <SolverAvatar name={s.solver_name} avatarUrl={s.solver_avatar} size="xs" />
                    <span>{s.solver_name}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Solves Listing: Dedicated Card Grid on Mobile/Tablet (< lg), Semantic Table on Desktop (lg+) */}
      <section className="space-y-4">
        {loading ? (
          <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/30">
            <CubeLoader label="Loading reconstructions..." />
          </div>
        ) : apiError ? (
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6 text-center">
            <p className="text-sm font-semibold text-amber-300">
              {apiError.includes("row read limit")
                ? "Cloudflare D1 Free Tier daily row read limit reached"
                : "Failed to load reconstructions"}
            </p>
            <p className="mt-1.5 text-xs text-zinc-300">{apiError}</p>
            {apiError.includes("row read limit") && (
              <p className="mt-2 text-xs text-zinc-400">
                The daily free database read quota resets automatically at 00:00 UTC. Please try again shortly, or explore the{" "}
                <Link to="/trainer" className="text-emerald-400 underline">
                  Algorithm Trainer
                </Link>{" "}
                and{" "}
                <Link to="/learn" className="text-emerald-400 underline">
                  Notation Guide
                </Link>{" "}
                which work offline without database queries.
              </p>
            )}
          </div>
        ) : !data || data.items.length === 0 ? (
          <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/30 px-4 py-14 text-center text-sm text-zinc-400">
            No solves matched your filters.
          </div>
        ) : (
          <>
            {/* Mobile & Tablet Card Layout (< lg) */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:hidden">
              {data.items.map((solve) => (
                <article
                  key={solve.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-zinc-800/80 bg-zinc-900/45 p-4 transition hover:border-zinc-700"
                >
                  <div className="flex items-start justify-between gap-3">
                    <Link
                      to={`/recons/solve/${solve.id}`}
                      className="flex min-w-0 items-center gap-2.5 hover:text-emerald-300"
                    >
                      <SolverAvatar name={solve.solver_name} avatarUrl={solve.solver_avatar} size="md" />
                      <div className="min-w-0 leading-tight">
                        <div className="truncate font-semibold text-zinc-100">{solve.solver_name}</div>
                        {(solve.solver_wca_id || solve.solver_country) && (
                          <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-zinc-500">
                            {solve.solver_country && (
                              <span title={countryToName(solve.solver_country)}>
                                {countryToFlag(solve.solver_country)}
                              </span>
                            )}
                            {solve.solver_wca_id && <span>{solve.solver_wca_id}</span>}
                          </div>
                        )}
                      </div>
                    </Link>

                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <div className="flex items-center gap-1.5">
                        <RecordBadges tags={solve.tags} size="xs" />
                        <Link
                          to={`/recons/solve/${solve.id}`}
                          className="font-mono text-lg font-bold leading-none text-emerald-400 hover:underline"
                        >
                          {solve.time_display}
                        </Link>
                      </div>
                      <div className="flex items-center gap-1">
                        <EventBadge event={solve.event} className="text-[11px]" />
                        {solve.method && (
                          <span className="rounded bg-zinc-950 px-1.5 py-0.5 text-[11px] text-zinc-400 ring-1 ring-zinc-800">
                            {solve.method}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-400">
                    <Link
                      to={`/recons/competitions/${encodeURIComponent(
                        solve.competition_id || solve.competition_name || "Unofficial"
                      )}`}
                      className="inline-flex min-w-0 items-center gap-1 truncate hover:text-emerald-300"
                    >
                      <Trophy className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                      <span className="truncate">{solve.competition_name || "Unofficial / Practice"}</span>
                    </Link>
                    {solve.solve_date && (
                      <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-zinc-500">
                        <Calendar className="h-3 w-3" />
                        {solve.solve_date}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-zinc-800/70 pt-3">
                    <div className="font-mono text-xs text-zinc-400">
                      <span className="text-zinc-200">{solve.stm ?? "—"}</span> STM ·{" "}
                      <span className="text-zinc-200">{solve.tps ? solve.tps.toFixed(2) : "—"}</span> TPS
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/recons/scrambles/${solve.scramble_id}`}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                          (solve.sibling_count ?? 1) > 1
                            ? "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30"
                            : "bg-zinc-800/80 text-zinc-300"
                        }`}
                      >
                        <GitCompareArrows className="h-3.5 w-3.5" />
                        {(solve.sibling_count ?? 1) > 1 ? `${solve.sibling_count}` : "Scramble"}
                      </Link>
                      <Link
                        to={`/recons/solve/${solve.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30 hover:bg-emerald-500 hover:text-zinc-950"
                      >
                        <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                        Recon
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Desktop Semantic Table (lg+) */}
            <div className="hidden overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-900/30 lg:block">
              <div
                tabIndex={0}
                role="region"
                aria-label="Solve reconstructions table"
                className="overflow-x-auto"
              >
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="border-b border-zinc-800 bg-zinc-900/90 text-xs uppercase tracking-wider text-zinc-400">
                    <tr>
                      <th className="px-4 py-3 font-medium">Time</th>
                      <th className="px-4 py-3 font-medium">Event</th>
                      <th className="px-4 py-3 font-medium">Solver</th>
                      <th className="px-4 py-3 font-medium">Method</th>
                      <th className="px-4 py-3 font-medium">Competition</th>
                      <th className="px-4 py-3 font-medium">STM / TPS</th>
                      <th className="px-4 py-3 font-medium">Date</th>
                      <th className="px-4 py-3 font-medium">Scramble</th>
                      <th className="px-4 py-3 text-right font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60">
                    {data.items.map((solve) => (
                      <tr key={solve.id} className="group transition hover:bg-zinc-800/40">
                        <td className="whitespace-nowrap px-4 py-3 font-mono font-bold text-emerald-400">
                          <div className="inline-flex items-center gap-1.5">
                            <Link to={`/recons/solve/${solve.id}`} className="hover:underline">
                              {solve.time_display}
                            </Link>
                            <RecordBadges tags={solve.tags} size="xs" />
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <EventBadge event={solve.event} />
                        </td>
                        <td className="px-4 py-3 font-medium text-zinc-100">
                          <Link
                            to={`/recons/solve/${solve.id}`}
                            className="inline-flex items-center gap-2.5 hover:text-emerald-300"
                          >
                            <SolverAvatar name={solve.solver_name} avatarUrl={solve.solver_avatar} size="md" />
                            <div className="min-w-0 leading-tight">
                              <div className="truncate font-medium">{solve.solver_name}</div>
                              {(solve.solver_wca_id || solve.solver_country) && (
                                <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] font-normal text-zinc-500">
                                  {solve.solver_country && (
                                    <span title={countryToName(solve.solver_country)}>
                                      {countryToFlag(solve.solver_country)}
                                    </span>
                                  )}
                                  {solve.solver_wca_id && <span>{solve.solver_wca_id}</span>}
                                </div>
                              )}
                            </div>
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-zinc-400">{solve.method || "—"}</td>
                        <td className="max-w-[220px] truncate px-4 py-3 text-zinc-300">
                          <Link
                            to={`/recons/competitions/${encodeURIComponent(
                              solve.competition_id || solve.competition_name || "Unofficial"
                            )}`}
                            className="hover:text-emerald-300 hover:underline"
                          >
                            {solve.competition_name || "Unofficial / Practice"}
                          </Link>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-zinc-300">
                          {solve.stm ?? "—"} <span className="text-zinc-500">/</span>{" "}
                          {solve.tps ? `${solve.tps.toFixed(2)}` : "—"}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-zinc-400">
                          {solve.solve_date || "—"}
                        </td>
                        <td className="px-4 py-3">
                          <Link
                            to={`/recons/scrambles/${solve.scramble_id}`}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                              (solve.sibling_count ?? 1) > 1
                                ? "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30 hover:bg-amber-500/25"
                                : "bg-zinc-800/80 text-zinc-400 hover:bg-zinc-700/80 hover:text-zinc-200"
                            }`}
                          >
                            <GitCompareArrows className="h-3.5 w-3.5" />
                            {(solve.sibling_count ?? 1) > 1 ? `${solve.sibling_count} recons` : "Compare"}
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Link
                            to={`/recons/solve/${solve.id}`}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30 transition hover:bg-emerald-500 hover:text-zinc-950"
                          >
                            <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                            Recon
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* Pagination */}
        {data && totalPages > 1 && (
          <div className="flex items-center justify-between rounded-2xl border border-zinc-800/80 bg-zinc-900/40 px-4 py-3 text-xs text-zinc-400">
            <span>
              Page {page} of {totalPages} ({data.total.toLocaleString()} solves)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => updateParam("page", String(page - 1))}
                className="rounded-lg border border-zinc-800 px-3 py-1.5 text-zinc-300 hover:bg-zinc-800 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => updateParam("page", String(page + 1))}
                className="rounded-lg border border-zinc-800 px-3 py-1.5 text-zinc-300 hover:bg-zinc-800 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
