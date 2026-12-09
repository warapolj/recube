import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import {
  ArrowUpDown,
  Award,
  Calendar,
  ExternalLink,
  GitCompareArrows,
  List,
  MapPin,
  Play,
  Plus,
  Trophy,
  Users,
} from "lucide-react";
import { BackButton } from "../components/BackButton";
import { ModernSelect } from "../components/ModernSelect";
import { SolverAvatar } from "../components/SolverAvatar";
import { EventBadge, EventIcon } from "../components/EventBadge";
import { CubeLoader } from "../components/CubeLoader";
import { countryToFlag, countryToName } from "../../shared/countries";
import { formatEventLabel, type SolveRecord } from "../../shared/types";

type EnrichedSolve = SolveRecord & {
  round_name?: string | null;
  round_order?: number;
  attempt_num?: number | null;
  podium_pos?: number | null;
};

interface PodiumEntry {
  event: string;
  pos: number;
  wca_id: string;
  name: string;
  country_iso2: string;
  avatar_url: string | null;
  best_display: string;
  average_display: string;
  single_record: string | null;
  average_record: string | null;
  recon_count: number;
}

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
  podiums: PodiumEntry[];
  solves: EnrichedSolve[];
  wca_loaded?: boolean;
}

function MedalBadge({ pos }: { pos?: number | null }) {
  if (pos === 1) return <span title="1st Place (Gold)" className="text-sm leading-none">🥇</span>;
  if (pos === 2) return <span title="2nd Place (Silver)" className="text-sm leading-none">🥈</span>;
  if (pos === 3) return <span title="3rd Place (Bronze)" className="text-sm leading-none">🥉</span>;
  return null;
}

export function CompetitionDetailPage() {
  const { key } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const event = searchParams.get("event") ?? "";
  const sort = searchParams.get("sort") ?? "time_asc";
  const viewMode = (searchParams.get("view") as "scramble" | "solver" | "list") || "scramble";

  const [data, setData] = useState<CompetitionDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch full competition bundle ONCE per competition key (instant from D1/KV),
  // then enrich official WCA podiums & rounds in the background without blocking UI.
  useEffect(() => {
    if (!key) return;
    const controller = new AbortController();
    setLoading(true);

    fetch(`/api/competitions/${encodeURIComponent(key)}`, { signal: controller.signal })
      .then((r) => (r.ok ? (r.json() as Promise<CompetitionDetailResponse>) : Promise.reject()))
      .then((res) => {
        setData(res);
        setLoading(false);

        if (res.competition.is_official && res.wca_loaded === false) {
          fetch(`/api/competitions/${encodeURIComponent(key)}/wca`, { signal: controller.signal })
            .then((r) =>
              r.ok
                ? (r.json() as Promise<{
                    podiums: PodiumEntry[];
                    solve_enrichment: Record<
                      number,
                      {
                        round_name: string | null;
                        round_order: number;
                        attempt_num: number | null;
                        podium_pos: number | null;
                      }
                    >;
                  }>)
                : null
            )
            .then((wca) => {
              if (!wca) return;
              setData((prev) => {
                if (!prev || prev.competition.key !== res.competition.key) return prev;
                return {
                  ...prev,
                  wca_loaded: true,
                  podiums: wca.podiums,
                  solves: prev.solves.map((s) => ({
                    ...s,
                    ...(wca.solve_enrichment[s.id] ?? {}),
                  })),
                };
              });
            })
            .catch(() => {
              // Silent fallback if WCA API is slow/unreachable
            });
        }
      })
      .catch((err) => {
        if (err?.name !== "AbortError") setLoading(false);
      });

    return () => controller.abort();
  }, [key]);

  const updateParam = (k: string, val: string) => {
    const next = new URLSearchParams(searchParams);
    if (val) next.set(k, val);
    else next.delete(k);
    setSearchParams(next, { replace: true });
  };

  // Instant client-side filtering & sorting (zero refetches / zero loading flashes)
  const filteredSolves = useMemo(() => {
    const base = event ? (data?.solves ?? []).filter((s) => s.event === event) : (data?.solves ?? []);
    return [...base].sort((a, b) => {
      if (sort === "date_desc") {
        return (b.solve_date || "").localeCompare(a.solve_date || "") || b.id - a.id;
      }
      if (sort === "tps_desc") return (b.tps ?? 0) - (a.tps ?? 0);
      const aDnf = a.is_dnf === 1 || a.time_centis === null ? 1 : 0;
      const bDnf = b.is_dnf === 1 || b.time_centis === null ? 1 : 0;
      if (aDnf !== bDnf) return aDnf - bDnf;
      return (a.time_centis ?? 999999) - (b.time_centis ?? 999999);
    });
  }, [data?.solves, event, sort]);

  // Group podiums by event
  const podiumsByEvent = useMemo(() => {
    const map = new Map<string, PodiumEntry[]>();
    const listPodiums = event
      ? (data?.podiums ?? []).filter((p) => p.event === event)
      : (data?.podiums ?? []);
    for (const p of listPodiums) {
      const list = map.get(p.event) ?? [];
      list.push(p);
      map.set(p.event, list);
    }
    return Array.from(map.entries());
  }, [data?.podiums, event]);

  // Group solves by Scramble (multi-recon scrambles + Final rounds first!)
  const scrambleGroups = useMemo(() => {
    const map = new Map<
      number,
      {
        scramble_id: number;
        scramble_text: string;
        event: string;
        round_name: string | null;
        round_order: number;
        attempt_num: number | null;
        solves: EnrichedSolve[];
      }
    >();

    for (const s of filteredSolves) {
      let g = map.get(s.scramble_id);
      if (!g) {
        g = {
          scramble_id: s.scramble_id,
          scramble_text: s.scramble_text || "",
          event: s.event,
          round_name: s.round_name ?? null,
          round_order: s.round_order ?? 99,
          attempt_num: s.attempt_num ?? null,
          solves: [],
        };
        map.set(s.scramble_id, g);
      }
      g.solves.push(s);
      if (s.round_name && !g.round_name) {
        g.round_name = s.round_name;
        g.round_order = s.round_order ?? 99;
        g.attempt_num = s.attempt_num ?? null;
      }
    }

    return Array.from(map.values())
      .map((g) => ({
        ...g,
        solves: [...g.solves].sort((a, b) => (a.time_centis ?? 999999) - (b.time_centis ?? 999999)),
      }))
      .sort((a, b) => {
        // Multi-recon scrambles first for easy comparison, then round order (Final -> Semi -> R2 -> R1), then attempt #
        const aMulti = a.solves.length > 1 ? 0 : 1;
        const bMulti = b.solves.length > 1 ? 0 : 1;
        if (aMulti !== bMulti) return aMulti - bMulti;
        if (a.round_order !== b.round_order) return a.round_order - b.round_order;
        if ((a.attempt_num ?? 99) !== (b.attempt_num ?? 99)) {
          return (a.attempt_num ?? 99) - (b.attempt_num ?? 99);
        }
        return (a.solves[0]?.time_centis ?? 999999) - (b.solves[0]?.time_centis ?? 999999);
      });
  }, [filteredSolves]);

  // Group solves by Solver (no duplicate solvers!)
  const solverGroups = useMemo(() => {
    const map = new Map<
      string,
      {
        solver_name: string;
        solver_wca_id: string | null;
        solver_avatar: string | null;
        solver_country: string | null;
        best_podium: number | null;
        best_time_centis: number;
        best_time_display: string;
        solves: EnrichedSolve[];
      }
    >();

    for (const s of filteredSolves) {
      let g = map.get(s.solver_name);
      if (!g) {
        g = {
          solver_name: s.solver_name,
          solver_wca_id: s.solver_wca_id,
          solver_avatar: s.solver_avatar ?? null,
          solver_country: s.solver_country ?? null,
          best_podium: s.podium_pos ?? null,
          best_time_centis: s.time_centis ?? 999999,
          best_time_display: s.time_display,
          solves: [],
        };
        map.set(s.solver_name, g);
      }
      g.solves.push(s);
      if (s.podium_pos && (!g.best_podium || s.podium_pos < g.best_podium)) {
        g.best_podium = s.podium_pos;
      }
      if (s.time_centis && s.time_centis < g.best_time_centis) {
        g.best_time_centis = s.time_centis;
        g.best_time_display = s.time_display;
      }
    }

    return Array.from(map.values()).sort((a, b) => {
      const aMed = a.best_podium ?? 99;
      const bMed = b.best_podium ?? 99;
      if (aMed !== bMed) return aMed - bMed;
      return a.best_time_centis - b.best_time_centis;
    });
  }, [filteredSolves]);

  if (loading) return <CubeLoader label="Loading competition..." className="py-24" />;
  if (!data) return <div className="py-16 text-center text-zinc-400">Competition not found.</div>;

  const { competition, events } = data;
  const solves = filteredSolves;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <BackButton fallbackTo="/recons/competitions" fallbackLabel="All Competitions" />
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
              {competition.id && <span className="font-mono text-xs text-zinc-500">{competition.id}</span>}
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

      {/* Official WCA Podiums / Awards Section */}
      {podiumsByEvent.length > 0 && (
        <section className="space-y-3 rounded-2xl border border-amber-500/25 bg-gradient-to-br from-zinc-900/80 via-zinc-900/50 to-amber-950/15 p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <Trophy className="h-4 w-4 text-amber-400" />
              Official WCA Podiums
            </h2>
            <span className="text-xs text-zinc-500">Live from WCA Official Results</span>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {podiumsByEvent.map(([ev, entries]) => (
              <div key={ev} className="rounded-xl border border-zinc-800/90 bg-zinc-950/70 p-3.5">
                <div className="mb-2.5 flex items-center justify-between">
                  <EventBadge event={ev} variant="accent" />
                  <span className="text-[11px] text-zinc-500">Avg / Best</span>
                </div>
                <div className="space-y-2">
                  {entries.map((p) => (
                    <div
                      key={`${ev}-${p.pos}-${p.wca_id}`}
                      className="flex items-center justify-between gap-2 rounded-lg bg-zinc-900/70 px-2.5 py-2 text-xs"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <MedalBadge pos={p.pos} />
                        <SolverAvatar name={p.name} avatarUrl={p.avatar_url} size="sm" />
                        <div className="min-w-0 leading-tight">
                          <Link
                            to={`/recons?solver=${encodeURIComponent(p.wca_id)}`}
                            className="block truncate font-medium text-zinc-100 hover:text-emerald-300"
                          >
                            {countryToFlag(p.country_iso2)} {p.name}
                          </Link>
                          <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-zinc-500">
                            <span className="font-mono">{p.wca_id}</span>
                            {p.recon_count > 0 && (
                              <span className="rounded bg-emerald-500/15 px-1.5 py-0.2 font-medium text-emerald-300">
                                {p.recon_count} recon{p.recon_count > 1 ? "s" : ""}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0 text-right font-mono">
                        <div className="flex items-center justify-end gap-1 font-bold text-zinc-100">
                          {p.average_record && (
                            <span className="rounded bg-amber-500/20 px-1 text-[10px] text-amber-300">
                              {p.average_record}
                            </span>
                          )}
                          <span>{p.average_display || p.best_display}</span>
                        </div>
                        {p.average_display && p.best_display && (
                          <div className="flex items-center justify-end gap-1 text-[11px] text-zinc-500">
                            {p.single_record && (
                              <span className="rounded bg-emerald-500/20 px-1 text-[9px] text-emerald-300">
                                {p.single_record}
                              </span>
                            )}
                            <span>{p.best_display}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Event filter + View Mode Switcher + Sort */}
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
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

        <div className="flex flex-wrap items-center gap-2">
          {/* View Mode Segmented Control */}
          <div className="inline-flex rounded-xl border border-zinc-800 bg-zinc-950 p-1 text-xs">
            <button
              type="button"
              onClick={() => updateParam("view", "scramble")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium transition ${
                viewMode === "scramble"
                  ? "bg-emerald-500 text-zinc-950"
                  : "text-zinc-400 hover:text-zinc-100"
              }`}
            >
              <GitCompareArrows className="h-3.5 w-3.5" />
              By Scramble
            </button>
            <button
              type="button"
              onClick={() => updateParam("view", "solver")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium transition ${
                viewMode === "solver"
                  ? "bg-emerald-500 text-zinc-950"
                  : "text-zinc-400 hover:text-zinc-100"
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              By Solver
            </button>
            <button
              type="button"
              onClick={() => updateParam("view", "list")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium transition ${
                viewMode === "list"
                  ? "bg-emerald-500 text-zinc-950"
                  : "text-zinc-400 hover:text-zinc-100"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              All Solves
            </button>
          </div>

          {viewMode === "list" && (
            <ModernSelect
              ariaLabel="Sort competition solves"
              className="w-44"
              value={sort}
              onChange={(val) => updateParam("sort", val)}
              icon={<ArrowUpDown className="h-4 w-4" />}
              options={[
                { value: "time_asc", label: "Fastest Time" },
                { value: "tps_desc", label: "Highest TPS" },
                { value: "date_desc", label: "Newest First" },
              ]}
            />
          )}
        </div>
      </div>

      {/* VIEW 1: GROUPED BY SCRAMBLE (Best for comparing same-round / same-scramble solves!) */}
      {viewMode === "scramble" && (
        <div className="space-y-4">
          {scrambleGroups.map((group) => (
            <section
              key={group.scramble_id}
              className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <EventBadge event={group.event} />
                  {group.round_name && (
                    <span className="rounded-md bg-sky-500/15 px-2 py-0.5 text-xs font-semibold text-sky-300 ring-1 ring-sky-500/30">
                      {group.round_name}
                      {group.attempt_num ? ` · Solve #${group.attempt_num}` : ""}
                    </span>
                  )}
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      group.solves.length > 1
                        ? "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30"
                        : "bg-zinc-800 text-zinc-400"
                    }`}
                  >
                    {group.solves.length} recon{group.solves.length > 1 ? "s" : ""}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    to={`/recons/new?scramble_id=${group.scramble_id}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500 hover:text-zinc-950"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Recon
                  </Link>
                  <Link
                    to={`/recons/scrambles/${group.scramble_id}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-zinc-300 hover:text-emerald-300 hover:underline"
                  >
                    <GitCompareArrows className="h-3.5 w-3.5" />
                    {group.solves.length > 1 ? "Compare Side-by-Side →" : "View Scramble →"}
                  </Link>
                </div>
              </div>

              <p className="mb-3 rounded-xl bg-zinc-950/80 px-3 py-2 font-mono text-xs leading-relaxed text-zinc-300">
                {group.scramble_text}
              </p>

              <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                {group.solves.map((solve) => (
                  <div
                    key={solve.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-zinc-800/80 bg-zinc-950/60 px-3 py-2.5 transition hover:border-zinc-700"
                  >
                    <Link
                      to={`/recons/solve/${solve.id}`}
                      className="flex min-w-0 items-center gap-2.5 hover:text-emerald-300"
                    >
                      <SolverAvatar name={solve.solver_name} avatarUrl={solve.solver_avatar} size="md" />
                      <div className="min-w-0 leading-tight">
                        <div className="flex items-center gap-1.5">
                          <MedalBadge pos={solve.podium_pos} />
                          <span className="truncate font-semibold text-zinc-100">{solve.solver_name}</span>
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-zinc-500">
                          {solve.solver_country && <span>{countryToFlag(solve.solver_country)}</span>}
                          <span>{solve.method || "—"}</span>
                          <span>·</span>
                          <span>{solve.stm ?? "—"} STM</span>
                          {solve.tps && <span>· {solve.tps.toFixed(2)} TPS</span>}
                        </div>
                      </div>
                    </Link>

                    <div className="flex shrink-0 items-center gap-2.5">
                      <span className="font-mono text-base font-bold text-emerald-400">
                        {solve.time_display}
                      </span>
                      <Link
                        to={`/recons/solve/${solve.id}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30 hover:bg-emerald-500 hover:text-zinc-950"
                      >
                        <Play className="h-3 w-3 fill-current" />
                        Recon
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* VIEW 2: GROUPED BY SOLVER (No duplicate solvers!) */}
      {viewMode === "solver" && (
        <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
          {solverGroups.map((sg) => (
            <article
              key={sg.solver_name}
              className="flex flex-col gap-3 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <SolverAvatar name={sg.solver_name} avatarUrl={sg.solver_avatar} size="lg" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <MedalBadge pos={sg.best_podium} />
                      <h3 className="truncate text-base font-bold text-white">{sg.solver_name}</h3>
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 font-mono text-xs text-zinc-500">
                      {sg.solver_country && (
                        <span>
                          {countryToFlag(sg.solver_country)} {countryToName(sg.solver_country)}
                        </span>
                      )}
                      {sg.solver_wca_id && <span>· {sg.solver_wca_id}</span>}
                    </div>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <div className="font-mono text-lg font-bold text-emerald-400">{sg.best_time_display}</div>
                  <div className="text-[11px] text-zinc-500">
                    {sg.solves.length} recon{sg.solves.length > 1 ? "s" : ""}
                  </div>
                </div>
              </div>

              <div className="flex max-h-56 flex-wrap gap-1.5 overflow-y-auto border-t border-zinc-800/70 pt-3">
                {sg.solves.map((s) => (
                  <Link
                    key={s.id}
                    to={`/recons/solve/${s.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-xs transition hover:border-emerald-500/40 hover:bg-zinc-900"
                  >
                    <EventIcon event={s.event} className="text-xs text-zinc-400" />
                    {s.round_name && (
                      <span className="text-[10px] text-sky-300">
                        {s.round_name}
                        {s.attempt_num ? ` #${s.attempt_num}` : ""}
                      </span>
                    )}
                    <span className="font-mono font-semibold text-emerald-400">{s.time_display}</span>
                  </Link>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* VIEW 3: ALL SOLVES (Classic List) */}
      {viewMode === "list" && (
        <>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:hidden">
            {solves.map((solve) => (
              <article
                key={solve.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-zinc-800/80 bg-zinc-900/45 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <Link to={`/recons/solve/${solve.id}`} className="flex min-w-0 items-center gap-2.5">
                    <SolverAvatar name={solve.solver_name} avatarUrl={solve.solver_avatar} size="md" />
                    <div className="min-w-0 leading-tight">
                      <div className="flex items-center gap-1.5 truncate font-semibold text-zinc-100">
                        <MedalBadge pos={solve.podium_pos} />
                        <span className="truncate">{solve.solver_name}</span>
                      </div>
                      {(solve.solver_wca_id || solve.solver_country) && (
                        <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-zinc-500">
                          {solve.solver_country && <span>{countryToFlag(solve.solver_country)}</span>}
                          {solve.solver_wca_id && <span>{solve.solver_wca_id}</span>}
                        </div>
                      )}
                    </div>
                  </Link>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <Link to={`/recons/solve/${solve.id}`} className="font-mono text-lg font-bold text-emerald-400">
                      {solve.time_display}
                    </Link>
                    <div className="flex items-center gap-1">
                      {solve.round_name && (
                        <span className="rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] text-sky-300">
                          {solve.round_name}
                          {solve.attempt_num ? ` #${solve.attempt_num}` : ""}
                        </span>
                      )}
                      <EventBadge event={solve.event} className="text-[11px]" />
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-zinc-800/70 pt-3">
                  <div className="font-mono text-xs text-zinc-400">
                    {solve.method || "—"} · {solve.stm ?? "—"} STM ·{" "}
                    {solve.tps ? `${solve.tps.toFixed(2)} TPS` : "—"}
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/recons/scrambles/${solve.scramble_id}`}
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
                      to={`/recons/solve/${solve.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30"
                    >
                      <Play className="h-3 w-3 fill-current" /> Recon
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="hidden overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-900/30 lg:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-zinc-800 bg-zinc-900/90 text-xs uppercase tracking-wider text-zinc-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Time</th>
                  <th className="px-4 py-3 font-medium">Event</th>
                  <th className="px-4 py-3 font-medium">Round</th>
                  <th className="px-4 py-3 font-medium">Solver</th>
                  <th className="px-4 py-3 font-medium">Method</th>
                  <th className="px-4 py-3 font-medium">STM / TPS</th>
                  <th className="px-4 py-3 font-medium">Scramble</th>
                  <th className="px-4 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {solves.map((solve) => (
                  <tr key={solve.id} className="transition hover:bg-zinc-800/40">
                    <td className="px-4 py-3 font-mono font-bold text-emerald-400">
                      <Link to={`/recons/solve/${solve.id}`} className="hover:underline">
                        {solve.time_display}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <EventBadge event={solve.event} />
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {solve.round_name ? (
                        <span className="rounded bg-sky-500/15 px-2 py-0.5 font-medium text-sky-300">
                          {solve.round_name}
                          {solve.attempt_num ? ` #${solve.attempt_num}` : ""}
                        </span>
                      ) : (
                        <span className="text-zinc-600">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Link to={`/recons/solve/${solve.id}`} className="inline-flex items-center gap-2.5 hover:text-emerald-300">
                        <SolverAvatar name={solve.solver_name} avatarUrl={solve.solver_avatar} size="md" />
                        <div className="min-w-0 leading-tight">
                          <div className="flex items-center gap-1.5 font-medium text-zinc-100">
                            <MedalBadge pos={solve.podium_pos} />
                            <span className="truncate">{solve.solver_name}</span>
                          </div>
                          {(solve.solver_wca_id || solve.solver_country) && (
                            <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-zinc-500">
                              {solve.solver_country && <span>{countryToFlag(solve.solver_country)}</span>}
                              {solve.solver_wca_id && <span>{solve.solver_wca_id}</span>}
                            </div>
                          )}
                        </div>
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-zinc-400">{solve.method || "—"}</td>
                    <td className="px-4 py-3 font-mono text-xs text-zinc-300">
                      {solve.stm ?? "—"} <span className="text-zinc-500">/</span>{" "}
                      {solve.tps ? `${solve.tps.toFixed(2)}` : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        to={`/recons/scrambles/${solve.scramble_id}`}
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
                        to={`/recons/solve/${solve.id}`}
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
        </>
      )}
    </div>
  );
}
