import { useEffect, useState } from "react";
import { Link } from "react-router";
import { GitCompareArrows, Plus, Search, SlidersHorizontal } from "lucide-react";
import { ModernSelect } from "../components/ModernSelect";
import type { ScrambleRecord } from "../../shared/types";

type ScrambleListItem = ScrambleRecord & { solver_names?: string | null };

export function ScramblesPage() {
  const [items, setItems] = useState<ScrambleListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [event, setEvent] = useState("");
  const [q, setQ] = useState("");
  const [onlyMultiple, setOnlyMultiple] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    const params = new URLSearchParams({ limit: "40" });
    if (event) params.set("event", event);
    if (q.trim()) params.set("q", q.trim());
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
  }, [event, q, onlyMultiple]);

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
            { value: "3x3", label: "3x3x3" },
            { value: "2x2", label: "2x2x2" },
            { value: "4x4", label: "4x4x4" },
            { value: "3x3oh", label: "3x3 OH" },
            { value: "pyram", label: "Pyraminx" },
          ]}
        />
      </div>

      {loading ? (
        <div className="py-12 text-center text-zinc-500">Loading scrambles...</div>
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
                    <span className="rounded-md bg-zinc-800 px-2 py-0.5 font-mono text-xs text-zinc-200">
                      {sc.event}
                    </span>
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

                {sc.solver_names && (
                  <div className="flex flex-wrap gap-1.5">
                    {sc.solver_names.split(",").map((name) => (
                      <span
                        key={name}
                        className="rounded-md bg-zinc-800/70 px-2 py-0.5 text-[11px] text-zinc-300"
                      >
                        {name}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-zinc-800/70 pt-3 text-xs">
                <Link
                  to={`/scramble/${sc.id}`}
                  className="font-medium text-emerald-400 hover:underline"
                >
                  Compare Solutions →
                </Link>
                <Link
                  to={`/new?scramble_id=${sc.id}`}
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
