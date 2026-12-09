import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { Plus } from "lucide-react";
import { TwistyCube } from "../components/TwistyCube";
import { BackButton } from "../components/BackButton";
import { SolverAvatar } from "../components/SolverAvatar";
import { EventBadge } from "../components/EventBadge";
import { CubeLoader } from "../components/CubeLoader";
import { countryToFlag } from "../../shared/countries";
import { parseReconstruction } from "../../shared/cubing/parser";
import { eventToTwistyPuzzle, type ScrambleRecord, type SolveRecord } from "../../shared/types";

export function ScrambleDetailPage() {
  const { id } = useParams();
  const [data, setData] = useState<{ scramble: ScrambleRecord; solves: SolveRecord[] } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/scrambles/${id}`)
      .then((r) =>
        r.ok
          ? (r.json() as Promise<{ scramble: ScrambleRecord; solves: SolveRecord[] }>)
          : Promise.reject()
      )
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) return <CubeLoader label="Loading scramble..." className="py-24" />;
  if (!data) return <div className="py-16 text-center text-zinc-400">Scramble not found.</div>;

  const { scramble, solves } = data;
  const puzzle = eventToTwistyPuzzle(scramble.event);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <BackButton fallbackTo="/recons/scrambles" fallbackLabel="All Scrambles" />
        <Link
          to={`/recons/new?scramble_id=${scramble.id}`}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" /> Add Reconstruction for This Scramble
        </Link>
      </div>

      {/* Scramble Overview + 3D Scrambled State */}
      <section className="grid grid-cols-1 items-center gap-6 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-5 md:grid-cols-12">
        <div className="space-y-2 md:col-span-8">
          <div className="flex flex-wrap items-center gap-2">
            <EventBadge event={scramble.event} variant="accent" />
            {scramble.competition_name && (
              <span className="text-sm font-medium text-zinc-300">{scramble.competition_name}</span>
            )}
            {scramble.round_name && (
              <span className="text-xs text-zinc-500">· {scramble.round_name}</span>
            )}
          </div>
          <h1 className="text-xl font-bold text-white">Scramble #{scramble.id}</h1>
          <p className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 font-mono text-sm leading-relaxed text-zinc-100">
            {scramble.scramble_text}
          </p>
          <p className="text-xs text-zinc-500">
            {solves.length} reconstruction{solves.length === 1 ? "" : "s"} mapped to this exact scramble.
          </p>
        </div>
        <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 md:col-span-4">
          <TwistyCube
            puzzle={puzzle}
            alg={scramble.scramble_text}
            setupAnchor="start"
            jumpToEnd
            className="h-80 w-full"
          />
        </div>
      </section>

      {/* Side-by-Side Solutions */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-white">Reconstructions Comparison</h2>
        {solves.length === 0 ? (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-8 text-center text-sm text-zinc-400">
            No reconstructions yet for this scramble.{" "}
            <Link to={`/recons/new?scramble_id=${scramble.id}`} className="text-emerald-400 underline">
              Add the first one!
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {solves.map((solve) => {
              const parsed = parseReconstruction(solve.reconstruction_raw, solve.event);
              return (
                <article
                  key={solve.id}
                  className="flex flex-col justify-between rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4"
                >
                  <div>
                    <div className="mb-3 flex items-start justify-between gap-2 border-b border-zinc-800 pb-3">
                      <div className="flex items-center gap-2.5">
                        <SolverAvatar name={solve.solver_name} avatarUrl={solve.solver_avatar} size="md" />
                        <div>
                          <Link
                            to={`/recons/solve/${solve.id}`}
                            className="text-base font-bold text-white hover:text-emerald-300"
                          >
                            {solve.solver_country ? `${countryToFlag(solve.solver_country)} ` : ""}
                            {solve.solver_name}
                          </Link>
                          <div className="text-xs text-zinc-400">
                            {solve.method || "—"} · {solve.stm ?? parsed.totalStm} STM ·{" "}
                            {solve.tps ? `${solve.tps.toFixed(2)} TPS` : "—"}
                          </div>
                        </div>
                      </div>
                      <Link
                        to={`/recons/solve/${solve.id}`}
                        className="rounded-lg bg-emerald-500/15 px-3 py-1 font-mono text-base font-bold text-emerald-400 ring-1 ring-emerald-500/30"
                      >
                        {solve.time_display}
                      </Link>
                    </div>

                    <div className="space-y-1 font-mono text-xs">
                      {parsed.steps.map((st) => (
                        <div key={st.lineNumber} className="flex flex-wrap gap-x-2">
                          <span className="text-zinc-100">{st.moves}</span>
                          {st.comment && <span className="text-zinc-500">// {st.comment}</span>}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-zinc-800/70 pt-3 text-xs">
                    <div className="flex flex-wrap gap-1.5">
                      {parsed.detectedAlgs.map((a, idx) => (
                        <span
                          key={idx}
                          className="rounded bg-zinc-800 px-2 py-0.5 text-[11px] text-emerald-300"
                        >
                          {a.caseName}
                        </span>
                      ))}
                    </div>
                    <Link to={`/recons/solve/${solve.id}`} className="font-medium text-emerald-400 hover:underline">
                      3D Replay →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
