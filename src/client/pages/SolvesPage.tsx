import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { ArrowUpDown, GitCompareArrows, Play, Search, SlidersHorizontal, Sparkles, User } from "lucide-react";
import { ModernSelect } from "../components/ModernSelect";
import { SolverAvatar } from "../components/SolverAvatar";
import type { SolveRecord } from "../../shared/types";

interface SolvesResponse {
  items: SolveRecord[];
  total: number;
  page: number;
  limit: number;
  facets: {
    events: Array<{ event: string; count: number }>;
    methods: Array<{ method: string; count: number }>;
    solvers: Array<{ solver_name: string; solver_wca_id: string | null; solver_avatar: string | null; count: number }>;
  };
}

export function SolvesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState<SolvesResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const event = searchParams.get("event") ?? "";
  const solver = searchParams.get("solver") ?? "";
  const method = searchParams.get("method") ?? "";
  const q = searchParams.get("q") ?? "";
  const sort = searchParams.get("sort") ?? "date_desc";
  const page = parseInt(searchParams.get("page") ?? "1", 10);

  const [searchInput, setSearchInput] = useState(q);

  useEffect(() => {
    setSearchInput(q);
  }, [q]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    const params = new URLSearchParams();
    if (event) params.set("event", event);
    if (solver) params.set("solver", solver);
    if (method) params.set("method", method);
    if (q) params.set("q", q);
    if (sort) params.set("sort", sort);
    params.set("page", String(page));

    fetch(`/api/solves?${params.toString()}`, { signal: controller.signal })
      .then((r) => r.json() as Promise<SolvesResponse>)
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name !== "AbortError") setLoading(false);
      });

    return () => controller.abort();
  }, [event, solver, method, q, sort, page]);

  const updateParam = (key: string, val: string) => {
    const next = new URLSearchParams(searchParams);
    if (val) next.set(key, val);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setSearchParams(next);
  };

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="rounded-2xl border border-zinc-800/80 bg-gradient-to-br from-zinc-900 via-zinc-900/80 to-emerald-950/30 p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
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
            <div className="flex gap-4 text-sm">
              <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-4 py-2.5">
                <div className="text-xs text-zinc-500">Solves</div>
                <div className="font-mono text-lg font-bold text-emerald-400">{data.total.toLocaleString()}</div>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-4 py-2.5">
                <div className="text-xs text-zinc-500">Top Solvers</div>
                <div className="font-mono text-lg font-bold text-zinc-100">{data.facets.solvers.length}+</div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Filters */}
      <section className="space-y-3 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4">
        {/* Event pills */}
        <div className="flex flex-wrap items-center gap-2">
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
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                event === ev.event
                  ? "bg-emerald-500 text-zinc-950"
                  : "bg-zinc-900 text-zinc-300 ring-1 ring-zinc-800 hover:bg-zinc-800"
              }`}
            >
              {ev.event} <span className="opacity-60">({ev.count})</span>
            </button>
          ))}
        </div>

        {/* Search + Method + Sort */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <form
            className="relative sm:col-span-6"
            onSubmit={(e) => {
              e.preventDefault();
              updateParam("q", searchInput.trim());
            }}
          >
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search solver, competition, scramble, or moves..."
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 py-2 pl-9 pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
          </form>

          <div className="sm:col-span-3">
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

          <div className="sm:col-span-3">
            <ModernSelect
              ariaLabel="Sort solves"
              value={sort}
              onChange={(val) => updateParam("sort", val)}
              icon={<ArrowUpDown className="h-4 w-4" />}
              options={[
                { value: "date_desc", label: "Newest First" },
                { value: "time_asc", label: "Fastest Time" },
                { value: "tps_desc", label: "Highest TPS" },
                { value: "stm_asc", label: "Lowest Movecount (STM)" },
              ]}
            />
          </div>
        </div>

        {/* Quick solver filter chips */}
        {data && data.facets.solvers.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="mr-1 inline-flex items-center gap-1 text-xs text-zinc-500">
              <User className="h-3.5 w-3.5" /> Solvers:
            </span>
            {solver && (
              <button
                type="button"
                onClick={() => updateParam("solver", "")}
                className="rounded-md bg-emerald-500/20 px-2.5 py-1 text-xs font-medium text-emerald-300 ring-1 ring-emerald-500/40"
              >
                {solver} ×
              </button>
            )}
            {data.facets.solvers.slice(0, 12).map((s) => (
              <button
                key={s.solver_name}
                type="button"
                onClick={() => updateParam("solver", solver === s.solver_name ? "" : s.solver_name)}
                className={`inline-flex items-center gap-1.5 rounded-full py-1 pl-1.5 pr-2.5 text-xs transition ${
                  solver === s.solver_name
                    ? "bg-emerald-500 text-zinc-950 font-medium"
                    : "bg-zinc-950 text-zinc-300 ring-1 ring-zinc-800 hover:text-white"
                }`}
              >
                <SolverAvatar name={s.solver_name} avatarUrl={s.solver_avatar} size="xs" />
                <span>{s.solver_name}</span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Solves Table */}
      <section className="overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-900/30">
        <div
          tabIndex={0}
          role="region"
          aria-label="Solve reconstructions table"
          className="recube-table-wrap"
        >
          <table className="recube-table text-left text-sm">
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
              {loading && (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-zinc-500">
                    Loading reconstructions...
                  </td>
                </tr>
              )}
              {!loading && data && data.items.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-zinc-500">
                    No solves matched your filters.{" "}
                    <Link to="/new" className="text-emerald-400 underline">
                      Add the first reconstruction
                    </Link>
                    .
                  </td>
                </tr>
              )}
              {!loading &&
                data?.items.map((solve) => (
                  <tr
                    key={solve.id}
                    className="group transition hover:bg-zinc-800/40"
                  >
                    <td data-label="Time" className="px-4 py-3 font-mono font-bold text-emerald-400">
                      <Link to={`/solve/${solve.id}`} className="hover:underline">
                        {solve.time_display}
                      </Link>
                    </td>
                    <td data-label="Event" className="px-4 py-3">
                      <span className="rounded-md bg-zinc-800 px-2 py-0.5 font-mono text-xs text-zinc-200">
                        {solve.event}
                      </span>
                    </td>
                    <td data-label="Solver" className="px-4 py-3 font-medium text-zinc-100">
                      <Link to={`/solve/${solve.id}`} className="inline-flex items-center gap-2.5 hover:text-emerald-300">
                        <SolverAvatar name={solve.solver_name} avatarUrl={solve.solver_avatar} size="md" />
                        <div className="min-w-0 leading-tight">
                          <div className="truncate font-medium">{solve.solver_name}</div>
                          {solve.solver_wca_id && (
                            <div className="mt-0.5 font-mono text-[11px] font-normal text-zinc-500">
                              {solve.solver_wca_id}
                            </div>
                          )}
                        </div>
                      </Link>
                    </td>
                    <td data-label="Method" className="px-4 py-3 text-zinc-400">
                      {solve.method || "—"}
                    </td>
                    <td data-label="Competition" className="max-w-[220px] truncate px-4 py-3 text-zinc-300">
                      {solve.competition_name || "—"}
                    </td>
                    <td data-label="STM / TPS" className="px-4 py-3 font-mono text-xs text-zinc-300">
                      {solve.stm ?? "—"} <span className="text-zinc-500">/</span>{" "}
                      {solve.tps ? `${solve.tps.toFixed(2)}` : "—"}
                    </td>
                    <td data-label="Date" className="px-4 py-3 font-mono text-xs text-zinc-400">
                      {solve.solve_date || "—"}
                    </td>
                    <td data-label="Scramble" className="px-4 py-3">
                      <Link
                        to={`/scramble/${solve.scramble_id}`}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                          (solve.sibling_count ?? 1) > 1
                            ? "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30 hover:bg-amber-500/25"
                            : "bg-zinc-800/80 text-zinc-400 hover:bg-zinc-700/80 hover:text-zinc-200"
                        }`}
                      >
                        <GitCompareArrows className="h-3.5 w-3.5" />
                        {(solve.sibling_count ?? 1) > 1
                          ? `${solve.sibling_count} recons`
                          : "Compare"}
                      </Link>
                    </td>
                    <td data-label="Action" className="px-4 py-3 text-right">
                      <Link
                        to={`/solve/${solve.id}`}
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

        {/* Pagination */}
        {data && totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-zinc-800 px-4 py-3 text-xs text-zinc-400">
            <span>
              Page {page} of {totalPages} ({data.total} solves)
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
