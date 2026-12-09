import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowUpDown, GitCompareArrows, Plus, Search, SlidersHorizontal } from "lucide-react";
import { ModernSelect } from "../components/ModernSelect";
import { EventBadge, EventIcon } from "../components/EventBadge";
import { CubeLoader } from "../components/CubeLoader";
import { SolverAvatar } from "../components/SolverAvatar";
import { countryToFlag } from "../../shared/countries";
import { SUPPORTED_EVENTS, type ScrambleRecord } from "../../shared/types";

type ScrambleListItem = ScrambleRecord & {
  solvers?: Array<{
    solver_name: string;
    solver_avatar: string | null;
    solver_country: string | null;
  }>;
};

export function ScramblesPage() {
  const [items, setItems] = useState<ScrambleListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [event, setEvent] = useState("");
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [sort, setSort] = useState("date_desc");
  const [onlyMultiple, setOnlyMultiple] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQ(q.trim()), 300);
    return () => clearTimeout(timer);
  }, [q]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    const params = new URLSearchParams({ limit: "40", sort });
    if (event) params.set("event", event);
    if (debouncedQ) params.set("q", debouncedQ);
    if (onlyMultiple) params.set("has_multiple", "1");

    fetch(`/api/scrambles?${params.toString()}`, { signal: controller.signal })
      .then((r) => r.json() as Promise<{ items: ScrambleListItem[] }>)
      .then((res) => {
        setItems(res.items ?? []);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name !== "AbortError") setLoading(false);
      });

    return () => controller.abort();
  }, [event, debouncedQ, sort, onlyMultiple]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Scramble Map</h1>
          <p className="text-sm text-zinc-400">
            Compare how different cubers solved the exact same scramble, or pick a competition scramble to add your own reconstruction.
          </p>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/60 px-3.5 py-2 text-xs font-medium text-zinc-200">
          <input
            type="checkbox"
            checked={onlyMultiple}
            onChange={(e) => setOnlyMultiple(e.target.checked)}
            className="h-4 w-4 rounded accent-emerald-500"
          />
          Multi-recon scrambles only (2+ solves)
        </label>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search scramble moves, competition, or round..."
            className="w-full rounded-xl border border-zinc-800 bg-zinc-950 py-2 pl-9 pr-3 text-sm text-zinc-100"
          />
        </div>
        <ModernSelect
          ariaLabel="Filter scrambles by event"
          className="sm:w-48"
          icon={<SlidersHorizontal className="h-4 w-4" />}
          value={event}
          onChange={setEvent}
          options={[
            { value: "", label: "All Events" },
            ...SUPPORTED_EVENTS.map((ev) => ({
              value: ev.id,
              label: ev.label,
              icon: <EventIcon event={ev.id} className="text-sm" />,
            })),
          ]}
        />
        <ModernSelect
          ariaLabel="Sort scrambles"
          className="sm:w-44"
          icon={<ArrowUpDown className="h-4 w-4" />}
          value={sort}
          onChange={setSort}
          options={[
            { value: "date_desc", label: "Newest" },
            { value: "solves_desc", label: "Most Recons" },
          ]}
        />
      </div>

      {loading ? (
        <CubeLoader label="Loading scrambles..." />
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-10 text-center text-sm text-zinc-400">
          No scrambles found for this filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((sc) => (
            <div
              key={sc.id}
              className="flex flex-col justify-between rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4 transition hover:border-zinc-700"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <EventBadge event={sc.event} />
                    <span className="truncate text-xs text-zinc-400">
                      {sc.competition_name || "Unofficial"}
                      {sc.round_name ? ` · ${sc.round_name}` : ""}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      (sc.solve_count ?? 0) >= 2
                        ? "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30"
                        : "bg-zinc-800 text-zinc-300"
                    }`}
                  >
                    <GitCompareArrows className="h-3 w-3" />
                    {sc.solve_count ?? 0} recons
                  </span>
                </div>

                <p className="rounded-xl bg-zinc-950/80 p-3 font-mono text-xs leading-relaxed text-zinc-200">
                  {sc.scramble_text}
                </p>

                {sc.solvers && sc.solvers.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {sc.solvers.map((sv) => (
                      <span
                        key={sv.solver_name}
                        className="inline-flex items-center gap-1.5 rounded-full bg-zinc-950/80 py-0.5 pl-1 pr-2 text-[11px] text-zinc-200 ring-1 ring-zinc-800"
                      >
                        <SolverAvatar name={sv.solver_name} avatarUrl={sv.solver_avatar} size="xs" />
                        <span>
                          {sv.solver_country ? `${countryToFlag(sv.solver_country)} ` : ""}
                          {sv.solver_name}
                        </span>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-zinc-800/70 pt-3 text-xs">
                <Link
                  to={`/recons/scrambles/${sc.id}`}
                  className="font-medium text-emerald-400 hover:underline"
                >
                  Compare Solutions →
                </Link>
                <Link
                  to={`/recons/new?scramble_id=${sc.id}`}
                  className="inline-flex items-center gap-1 text-zinc-400 hover:text-zinc-100"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Recon
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
