import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { ArrowUpDown, Award, Calendar, ExternalLink, GitCompareArrows, MapPin, Play } from "lucide-react";
import { BackButton } from "../components/BackButton";
import { ModernSelect } from "../components/ModernSelect";
import { SolverAvatar } from "../components/SolverAvatar";
import { EventBadge, EventIcon } from "../components/EventBadge";
import { countryToFlag, countryToName } from "../../shared/countries";
import { formatEventLabel, type SolveRecord } from "../../shared/types";

interface CompetitionDetailResponse {
  competition: {
    key: string;
    id: string | null;
    name: string;
    is_official: boolean;
    country_iso2: string | null;
    city: string | null;
    start_date: string | null;
    end_date: string | null;
    solve_count: number;
    scramble_count: number;
    solver_count: number;
  };
  events: Array<{ event: string; count: number }>;
  solves: SolveRecord[];
}

export function CompetitionDetailPage() {
  const { key } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const event = searchParams.get("event") ?? "";
  const sort = searchParams.get("sort") ?? "time_asc";

  const [data, setData] = useState<CompetitionDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!key) return;
    setLoading(true);
    const params = new URLSearchParams({ sort });
    if (event) params.set("event", event);

    fetch(`/api/competitions/${encodeURIComponent(key)}?${params.toString()}`)
      .then((r) => (r.ok ? (r.json() as Promise<CompetitionDetailResponse>) : Promise.reject()))
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [key, event, sort]);

  const updateParam = (k: string, val: string) => {
    const next = new URLSearchParams(searchParams);
    if (val) next.set(k, val);
    else next.delete(k);
    setSearchParams(next);
  };

  if (loading) return <div className="py-16 text-center text-zinc-500">Loading competition...</div>;
  if (!data) return <div className="py-16 text-center text-zinc-400">Competition not found.</div>;

  const { competition, events, solves } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <BackButton fallbackTo="/competitions" fallbackLabel="All Competitions" />
        {competition.is_official && competition.id && (
          <a
            href={`https://www.worldcubeassociation.org/competitions/${competition.id}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-xs font-medium text-sky-300 hover:bg-sky-500/20"
          >
            View on WCA <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>

      {/* Header */}
      <section className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {competition.is_official ? (
                <span className="inline-flex items-center gap-1 rounded-md bg-sky-500/15 px-2.5 py-0.5 text-xs font-semibold text-sky-300 ring-1 ring-sky-500/30">
                  <Award className="h-3.5 w-3.5" /> Official WCA Competition
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-md bg-zinc-800 px-2.5 py-0.5 text-xs font-medium text-zinc-400">
                  Non-Official
                </span>
              )}
              {competition.id && (
                <span className="font-mono text-xs text-zinc-500">{competition.id}</span>
              )}
            </div>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">{competition.name}</h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-400">
              {(competition.city || competition.country_iso2) && (
                <span className="inline-flex items-center gap-1.5">
                  {competition.country_iso2 ? (
                    <span title={countryToName(competition.country_iso2)} className="text-base leading-none">
                      {countryToFlag(competition.country_iso2)}
                    </span>
                  ) : (
                    <MapPin className="h-4 w-4 text-zinc-500" />
                  )}
                  <span>
                    {[
                      competition.city,
                      competition.country_iso2 ? countryToName(competition.country_iso2) : null,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                </span>
              )}
              {competition.start_date && (
                <span className="inline-flex items-center gap-1 font-mono text-xs text-zinc-400">
                  <Calendar className="h-3.5 w-3.5 text-zinc-500" />
                  {competition.start_date}
                  {competition.end_date && competition.end_date !== competition.start_date
                    ? ` → ${competition.end_date}`
                    : ""}
                </span>
              )}
            </div>
          </div>

          <div className="flex gap-3">
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 px-3.5 py-2 text-center">
              <div className="text-[11px] uppercase text-zinc-500">Recons</div>
              <div className="font-mono text-lg font-bold text-emerald-400">{competition.solve_count}</div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 px-3.5 py-2 text-center">
              <div className="text-[11px] uppercase text-zinc-500">Scrambles</div>
              <div className="font-mono text-lg font-bold text-zinc-100">{competition.scramble_count}</div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 px-3.5 py-2 text-center">
              <div className="text-[11px] uppercase text-zinc-500">Solvers</div>
              <div className="font-mono text-lg font-bold text-zinc-100">{competition.solver_count}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Event filter + Sort */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => updateParam("event", "")}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              !event ? "bg-emerald-500 text-zinc-950" : "bg-zinc-900 text-zinc-300 ring-1 ring-zinc-800 hover:bg-zinc-800"
            }`}
          >
            All Events
          </button>
          {events.map((ev) => (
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
              <span className="opacity-65">({ev.count})</span>
            </button>
          ))}
        </div>

        <ModernSelect
          ariaLabel="Sort competition solves"
          className="w-48"
          value={sort}
          onChange={(val) => updateParam("sort", val)}
          icon={<ArrowUpDown className="h-4 w-4" />}
          options={[
            { value: "time_asc", label: "Fastest Time" },
            { value: "tps_desc", label: "Highest TPS" },
            { value: "date_desc", label: "Newest First" },
          ]}
        />
      </div>

      {/* Responsive Mobile/Tablet Cards (< lg) */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:hidden">
        {solves.map((solve) => (
          <article
            key={solve.id}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-zinc-800/80 bg-zinc-900/45 p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <Link to={`/solve/${solve.id}`} className="flex min-w-0 items-center gap-2.5">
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
                <Link to={`/solve/${solve.id}`} className="font-mono text-lg font-bold text-emerald-400">
                  {solve.time_display}
                </Link>
                <EventBadge event={solve.event} className="text-[11px]" />
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-zinc-800/70 pt-3">
              <div className="font-mono text-xs text-zinc-400">
                {solve.method || "—"} · {solve.stm ?? "—"} STM · {solve.tps ? `${solve.tps.toFixed(2)} TPS` : "—"}
              </div>
              <div className="flex items-center gap-2">
                <Link
                  to={`/scramble/${solve.scramble_id}`}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                    (solve.sibling_count ?? 1) > 1
                      ? "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30"
                      : "bg-zinc-800 text-zinc-300"
                  }`}
                >
                  <GitCompareArrows className="h-3.5 w-3.5" />
                  {(solve.sibling_count ?? 1) > 1 ? solve.sibling_count : "Scramble"}
                </Link>
                <Link
                  to={`/solve/${solve.id}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30"
                >
                  <Play className="h-3 w-3 fill-current" /> Recon
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Desktop Table (lg+) */}
      <div className="hidden overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-900/30 lg:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-zinc-800 bg-zinc-900/90 text-xs uppercase tracking-wider text-zinc-400">
            <tr>
              <th className="px-4 py-3 font-medium">Time</th>
              <th className="px-4 py-3 font-medium">Event</th>
              <th className="px-4 py-3 font-medium">Solver</th>
              <th className="px-4 py-3 font-medium">Method</th>
              <th className="px-4 py-3 font-medium">STM / TPS</th>
              <th className="px-4 py-3 font-medium">Date</th>
              <th className="px-4 py-3 font-medium">Scramble</th>
              <th className="px-4 py-3 text-right font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
            {solves.map((solve) => (
              <tr key={solve.id} className="transition hover:bg-zinc-800/40">
                <td className="px-4 py-3 font-mono font-bold text-emerald-400">
                  <Link to={`/solve/${solve.id}`} className="hover:underline">
                    {solve.time_display}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <EventBadge event={solve.event} />
                </td>
                <td className="px-4 py-3">
                  <Link to={`/solve/${solve.id}`} className="inline-flex items-center gap-2.5 hover:text-emerald-300">
                    <SolverAvatar name={solve.solver_name} avatarUrl={solve.solver_avatar} size="md" />
                    <div className="min-w-0 leading-tight">
                      <div className="truncate font-medium text-zinc-100">{solve.solver_name}</div>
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
                </td>
                <td className="px-4 py-3 text-zinc-400">{solve.method || "—"}</td>
                <td className="px-4 py-3 font-mono text-xs text-zinc-300">
                  {solve.stm ?? "—"} <span className="text-zinc-500">/</span>{" "}
                  {solve.tps ? solve.tps.toFixed(2) : "—"}
                </td>
                <td className="px-4 py-3 font-mono text-xs text-zinc-400">{solve.solve_date || "—"}</td>
                <td className="px-4 py-3">
                  <Link
                    to={`/scramble/${solve.scramble_id}`}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium ${
                      (solve.sibling_count ?? 1) > 1
                        ? "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30"
                        : "bg-zinc-800/80 text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    <GitCompareArrows className="h-3.5 w-3.5" />
                    {(solve.sibling_count ?? 1) > 1 ? `${solve.sibling_count} recons` : "Compare"}
                  </Link>
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    to={`/solve/${solve.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30 transition hover:bg-emerald-500 hover:text-zinc-950"
                  >
                    <Play className="h-3 w-3 fill-current" /> Recon
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
