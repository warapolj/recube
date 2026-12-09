import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { BarChart3, Copy, ExternalLink, GitCompareArrows, Layers, Plus, Video } from "lucide-react";
import { TwistyCube } from "../components/TwistyCube";
import { BackButton } from "../components/BackButton";
import { SolverAvatar } from "../components/SolverAvatar";
import { EventBadge } from "../components/EventBadge";
import { CubeLoader } from "../components/CubeLoader";
import { RecordBadges } from "../components/ui";
import { countryToFlag, countryToName } from "../../shared/countries";
import { parseReconstruction } from "../../shared/cubing/parser";
import {
  eventToTwistyPuzzle,
  type AlgOccurrenceRecord,
  type SolveRecord,
} from "../../shared/types";

interface SolveDetailResponse {
  solve: SolveRecord;
  siblings: Array<{
    id: number;
    solver_name: string;
    solver_wca_id: string | null;
    solver_avatar?: string | null;
    solver_country?: string | null;
    time_display: string;
    method: string | null;
    stm: number | null;
    tps: number | null;
    reconstructor: string | null;
  }>;
  algs: AlgOccurrenceRecord[];
}

const CATEGORY_COLORS: Record<string, string> = {
  INSPECTION: "bg-zinc-800 text-zinc-400",
  CROSS: "bg-sky-500/15 text-sky-300 ring-1 ring-sky-500/30",
  F2L: "bg-indigo-500/15 text-indigo-300 ring-1 ring-indigo-500/30",
  OLL: "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30",
  PLL: "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30",
  ZBLL: "bg-fuchsia-500/15 text-fuchsia-300 ring-1 ring-fuchsia-500/30",
  COLL: "bg-pink-500/15 text-pink-300 ring-1 ring-pink-500/30",
  CMLL: "bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-500/30",
};

export function SolveDetailPage() {
  const { id } = useParams();
  const [data, setData] = useState<SolveDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeStepIdx, setActiveStepIdx] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedSolution, setCopiedSolution] = useState(false);

  useEffect(() => {
    setLoading(true);
    setActiveStepIdx(null);
    fetch(`/api/solves/${id}`)
      .then((r) =>
        r.ok ? (r.json() as Promise<SolveDetailResponse>) : Promise.reject(new Error("Not found"))
      )
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  const parsed = useMemo(() => {
    if (!data) return null;
    return parseReconstruction(data.solve.reconstruction_raw, data.solve.event);
  }, [data]);

  if (loading) {
    return <CubeLoader label="Loading solve reconstruction..." className="py-24" />;
  }

  if (!data || !parsed) {
    return (
      <div className="py-16 text-center">
        <p className="text-zinc-400">Solve not found.</p>
        <Link to="/" className="mt-3 inline-block text-sm text-emerald-400 underline">
          Back to Solves
        </Link>
      </div>
    );
  }

  const { solve, siblings, algs } = data;
  const puzzle = eventToTwistyPuzzle(solve.event);
  const displayedAlg =
    activeStepIdx !== null && parsed.steps[activeStepIdx]
      ? parsed.steps[activeStepIdx].cumulativeMoves
      : parsed.cleanAlg;

  const twizzleUrl = `https://alpha.twizzle.net/edit/?puzzle=${encodeURIComponent(
    puzzle
  )}&setup-alg=${encodeURIComponent(solve.scramble_text || "")}&alg=${encodeURIComponent(
    solve.reconstruction_raw
  )}`;

  const handleCopy = () => {
    const text = `${solve.scramble_text}\n\n${solve.reconstruction_raw}`;
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleCopySolution = () => {
    navigator.clipboard?.writeText(solve.reconstruction_raw || "");
    setCopiedSolution(true);
    setTimeout(() => setCopiedSolution(false), 1800);
  };

  // Phase move breakdown for progress-bar statistics (xcross.gg style)
  const phaseBreakdown = (() => {
    const order = ["CROSS", "F2L", "OLL", "PLL", "ZBLL", "COLL", "CMLL", "OTHER"];
    const barColors: Record<string, string> = {
      CROSS: "bg-sky-400",
      F2L: "bg-indigo-400",
      OLL: "bg-amber-400",
      PLL: "bg-emerald-400",
      ZBLL: "bg-fuchsia-400",
      COLL: "bg-pink-400",
      CMLL: "bg-cyan-400",
      OTHER: "bg-zinc-400",
    };
    const totals = new Map<string, { stm: number; etm: number }>();
    let grandStm = 0;
    for (const step of parsed.steps) {
      if (step.category === "INSPECTION" || step.stm <= 0) continue;
      const cat = barColors[step.category] ? step.category : "OTHER";
      const cur = totals.get(cat) ?? { stm: 0, etm: 0 };
      cur.stm += step.stm;
      cur.etm += step.etm;
      totals.set(cat, cur);
      grandStm += step.stm;
    }
    if (grandStm === 0) return [];
    return order
      .filter((k) => totals.has(k))
      .map((k) => {
        const t = totals.get(k)!;
        return {
          category: k,
          stm: t.stm,
          etm: t.etm,
          pct: Math.round((t.stm / grandStm) * 100),
          barClass: barColors[k] ?? "bg-zinc-400",
        };
      });
  })();

  return (
    <div className="space-y-6">
      {/* Top breadcrumb & header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <BackButton fallbackTo="/" fallbackLabel="All Solves" />
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/recons/new?scramble_id=${solve.scramble_id}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20"
          >
            <Plus className="h-3.5 w-3.5" /> Add Recon on This Scramble
          </Link>
          <a
            href={twizzleUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-300 hover:bg-zinc-800"
          >
            Open in Twizzle <ExternalLink className="h-3.5 w-3.5" />
          </a>
          {solve.source_url && (
            <a
              href={solve.source_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-400 hover:text-zinc-200"
            >
              Source ({solve.source}) <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>

      {/* Solve title header */}
      <section className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <SolverAvatar
              name={solve.solver_name}
              avatarUrl={solve.solver_avatar}
              size="lg"
              className="mt-1"
            />
            <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <EventBadge event={solve.event} variant="accent" />
              {solve.method && (
                <span className="rounded-md bg-zinc-800 px-2.5 py-0.5 text-xs text-zinc-300">
                  {solve.method}
                </span>
              )}
              {solve.solve_date && <span className="text-xs text-zinc-500">{solve.solve_date}</span>}
            </div>
            <h1 className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-2xl font-bold text-white sm:text-3xl">
              <Link to={`/recons?solver=${encodeURIComponent(solve.solver_name)}`} className="hover:text-emerald-300">
                {solve.solver_name}
              </Link>
              {solve.solver_country && (
                <Link
                  to={`/recons?country=${encodeURIComponent(solve.solver_country)}`}
                  title={`Filter solves from ${countryToName(solve.solver_country)}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-950/70 px-2 py-0.5 text-xs font-medium text-zinc-300 hover:border-emerald-500/40"
                >
                  <span>{countryToFlag(solve.solver_country)}</span>
                  <span>{countryToName(solve.solver_country)}</span>
                </Link>
              )}
              {solve.solver_wca_id && (
                <a
                  href={`https://www.worldcubeassociation.org/persons/${solve.solver_wca_id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 font-mono text-xs font-medium text-sky-300 hover:bg-sky-500/20"
                >
                  WCA {solve.solver_wca_id}
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
              <span className="inline-flex items-center gap-2 font-mono text-emerald-400">
                <span>{solve.time_display}</span>
                <RecordBadges tags={solve.tags} size="sm" />
              </span>
            </h1>
            <p className="flex flex-wrap items-center gap-x-1.5 text-sm text-zinc-400">
              <Link
                to={`/recons/competitions/${encodeURIComponent(
                  solve.competition_id || solve.competition_name || "Unofficial"
                )}`}
                className="text-zinc-300 underline decoration-zinc-700 hover:text-emerald-300"
              >
                {solve.competition_name || "Unofficial / Practice"}
              </Link>
              {solve.competition_id && (
                <a
                  href={`https://www.worldcubeassociation.org/competitions/${solve.competition_id}`}
                  target="_blank"
                  rel="noreferrer"
                  title="Open on WCA"
                  className="inline-flex items-center text-sky-400 hover:text-sky-300"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              {solve.reconstructor && (
                <span className="text-zinc-500">· Reconstructed by {solve.reconstructor}</span>
              )}
            </p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 px-3.5 py-2 text-center">
              <div className="text-[11px] uppercase text-zinc-500">STM</div>
              <div className="font-mono text-lg font-bold text-zinc-100">{solve.stm ?? parsed.totalStm}</div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 px-3.5 py-2 text-center">
              <div className="text-[11px] uppercase text-zinc-500">ETM</div>
              <div className="font-mono text-lg font-bold text-zinc-100">{solve.etm ?? parsed.totalEtm}</div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 px-3.5 py-2 text-center">
              <div className="text-[11px] uppercase text-zinc-500">TPS</div>
              <div className="font-mono text-lg font-bold text-emerald-400">
                {solve.tps ? solve.tps.toFixed(2) : "—"}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Split: 3D Player + Interactive Reconstruction */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 3D Player Card */}
        <section className="flex flex-col rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4 lg:col-span-5">
          <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950/90">
            <TwistyCube
              puzzle={puzzle}
              setupAlg={solve.scramble_text || ""}
              alg={displayedAlg}
              tempoScale={1.5}
              jumpToEnd={activeStepIdx !== null}
              className="h-96 w-full flex-1 lg:h-full"
              headerLeft={
                <>
                  <span>
                    {activeStepIdx !== null
                      ? `Previewing up to step ${activeStepIdx + 1}`
                      : "Full Solve Replay"}
                  </span>
                  {activeStepIdx !== null && (
                    <button
                      type="button"
                      onClick={() => setActiveStepIdx(null)}
                      className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-xs text-emerald-300 hover:bg-emerald-500/25"
                    >
                      Show Full
                    </button>
                  )}
                </>
              }
            />
          </div>
        </section>

        {/* Reconstruction Steps Card */}
        <section className="space-y-4 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-5 lg:col-span-7">
          {/* Scramble Box */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-3.5">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Scramble
              </span>
              <div className="flex items-center gap-2">
                <Link
                  to={`/recons/scrambles/${solve.scramble_id}`}
                  className="inline-flex items-center gap-1 text-xs text-amber-300 hover:underline"
                >
                  <GitCompareArrows className="h-3.5 w-3.5" />
                  Compare scramble ({siblings.length + 1})
                </Link>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 rounded-md border border-zinc-800 px-2 py-0.5 text-xs text-zinc-400 hover:text-zinc-100"
                >
                  <Copy className="h-3 w-3" /> {copied ? "Copied!" : "Copy"}
                </button>
              </div>
            </div>
            <p className="font-mono text-sm leading-relaxed text-zinc-200">{solve.scramble_text}</p>
          </div>

          {/* Clickable Step-by-Step Lines */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
              <span>Click any step to preview the cube state at that point</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleCopySolution}
                  className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-950 px-2 py-0.5 text-xs text-zinc-300 transition hover:border-emerald-500/40 hover:text-white"
                >
                  <Copy className="h-3 w-3" /> {copiedSolution ? "Copied!" : "Copy Solution"}
                </button>
                <span>STM</span>
              </div>
            </div>
            <div className="space-y-1">
              {parsed.steps.map((step, idx) => {
                const isSelected = activeStepIdx === idx;
                return (
                  <button
                    key={step.lineNumber}
                    type="button"
                    onClick={() => setActiveStepIdx(isSelected ? null : idx)}
                    className={`flex w-full flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition ${
                      isSelected
                        ? "border-emerald-500/60 bg-emerald-500/10"
                        : "border-transparent bg-zinc-950/50 hover:border-zinc-800 hover:bg-zinc-900"
                    }`}
                  >
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                      <span className="font-mono text-sm text-zinc-100">{step.moves || "—"}</span>
                      {step.comment && (
                        <span className="text-xs text-zinc-400">// {step.comment}</span>
                      )}
                      {step.detectedAlg && (
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${
                            CATEGORY_COLORS[step.detectedAlg.category] ?? "bg-zinc-800 text-zinc-300"
                          }`}
                        >
                          {step.detectedAlg.caseName}
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-xs text-zinc-500">
                      {step.category === "INSPECTION" ? "rot" : `${step.stm}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Extracted Algs Summary */}
          {algs.length > 0 && (
            <div className="border-t border-zinc-800 pt-4">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                <Layers className="h-3.5 w-3.5 text-emerald-400" /> Extracted Algorithms
              </div>
              <div className="flex flex-wrap gap-2">
                {algs.map((a) => (
                  <Link
                    key={a.id}
                    to={`/algs?tab=recon&category=${encodeURIComponent(a.category)}&case=${encodeURIComponent(a.case_name)}`}
                    className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs hover:border-emerald-500/40"
                  >
                    <span className="font-semibold text-emerald-400">{a.case_name}</span>
                    <code className="text-zinc-300">{a.normalized_alg}</code>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Phase Move Breakdown Progress Bars */}
      {phaseBreakdown.length > 0 && (
        <section className="space-y-4 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
              <BarChart3 className="h-4 w-4 text-emerald-400" />
              Solve Phase Breakdown
            </h2>
            <span className="font-mono text-xs text-zinc-400">
              {parsed.totalStm} STM · {parsed.totalEtm} ETM
              {solve.tps ? ` · ${solve.tps} TPS` : ""}
            </span>
          </div>

          {/* Stacked multi-phase overview bar */}
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-zinc-800/90">
            {phaseBreakdown.map((p) => (
              <div
                key={p.category}
                title={`${p.category}: ${p.stm} STM (${p.pct}%)`}
                className={`h-full transition-all ${p.barClass}`}
                style={{ width: `${Math.max(2, p.pct)}%` }}
              />
            ))}
          </div>

          {/* Per-phase progress bars */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {phaseBreakdown.map((p) => (
              <div key={p.category} className="space-y-1.5 rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3">
                <div className="flex items-center justify-between text-xs">
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${
                      CATEGORY_COLORS[p.category] ?? "bg-zinc-800 text-zinc-300"
                    }`}
                  >
                    {p.category}
                  </span>
                  <span className="font-mono font-bold text-white">
                    {p.stm} STM <span className="text-zinc-500">({p.pct}%)</span>
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className={`h-full rounded-full ${p.barClass}`}
                    style={{ width: `${Math.max(4, p.pct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Optional Video & Split Stats Row */}
      {(solve.video_url || solve.stats_json) && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {solve.video_url && (
            <section className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4 lg:col-span-5">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
                <Video className="h-4 w-4 text-emerald-400" /> Solve Video
              </h2>
              <div className="aspect-video w-full overflow-hidden rounded-xl border border-zinc-800 bg-black">
                <iframe
                  src={solve.video_url}
                  title={`${solve.solver_name} ${solve.time_display} solve video`}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </section>
          )}

          {solve.stats_json && (() => {
            try {
              const stats = JSON.parse(solve.stats_json) as Record<string, Record<string, string>>;
              const cols = Object.keys(stats);
              const metrics = Array.from(
                new Set(cols.flatMap((c) => Object.keys(stats[c] || {})))
              );
              if (cols.length === 0 || metrics.length === 0) return null;
              return (
                <section
                  className={`rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4 ${
                    solve.video_url ? "lg:col-span-7" : "lg:col-span-12"
                  }`}
                >
                  <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
                    <BarChart3 className="h-4 w-4 text-emerald-400" /> Split Statistics
                  </h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-zinc-800 text-zinc-400">
                          <th className="px-3 py-2 font-medium">Metric</th>
                          {cols.map((col) => (
                            <th key={col} className="px-3 py-2 font-medium uppercase">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800/60 font-mono">
                        {metrics.map((m) => (
                          <tr key={m} className="hover:bg-zinc-800/30">
                            <td className="px-3 py-2 font-sans font-medium uppercase text-zinc-400">
                              {m}
                            </td>
                            {cols.map((col) => (
                              <td key={col} className="px-3 py-2 text-zinc-200">
                                {stats[col]?.[m] ?? "—"}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              );
            } catch {
              return null;
            }
          })()}
        </div>
      )}

      {/* Sibling Reconstructions on the SAME Scramble */}
      <section className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <GitCompareArrows className="h-4 w-4 text-amber-400" />
            Other Reconstructions on This Same Scramble ({siblings.length})
          </h2>
          <Link
            to={`/recons/scrambles/${solve.scramble_id}`}
            className="text-xs font-medium text-emerald-400 hover:underline"
          >
            Open Side-by-Side Comparison →
          </Link>
        </div>

        {siblings.length === 0 ? (
          <p className="text-sm text-zinc-500">
            No other reconstructions on this scramble yet.{" "}
            <Link to={`/recons/new?scramble_id=${solve.scramble_id}`} className="text-emerald-400 underline">
              Be the first to add another cuber&apos;s solution!
            </Link>
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {siblings.map((sib) => (
              <Link
                key={sib.id}
                to={`/recons/solve/${sib.id}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3.5 transition hover:border-emerald-500/40"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <SolverAvatar name={sib.solver_name} avatarUrl={sib.solver_avatar} size="md" />
                  <div className="min-w-0">
                    <div className="truncate font-medium text-zinc-100">
                      {sib.solver_country ? `${countryToFlag(sib.solver_country)} ` : ""}
                      {sib.solver_name}
                    </div>
                    <div className="text-xs text-zinc-500">
                      {sib.method || "—"} · {sib.stm ?? "—"} STM · {sib.tps ? `${sib.tps} TPS` : "—"}
                    </div>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-base font-bold text-emerald-400">
                  {sib.time_display}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
