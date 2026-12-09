import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { CheckCircle2, FileText, Info, Trophy, User, Video, X } from "lucide-react";
import { TwistyCube } from "../components/TwistyCube";
import { ModernSelect } from "../components/ModernSelect";
import { EventBadge, EventIcon } from "../components/EventBadge";
import { SolverAvatar } from "../components/SolverAvatar";
import { countryToFlag } from "../../shared/countries";
import { parseReconstruction, parseTimeToCentis } from "../../shared/cubing/parser";
import { eventToTwistyPuzzle, SUPPORTED_EVENTS, type ScrambleRecord } from "../../shared/types";

interface WcaPersonResult {
  wca_id: string;
  name: string;
  country_iso2: string | null;
  avatar_url: string | null;
}

interface WcaCompResult {
  id: string;
  name: string;
  country_iso2: string | null;
  city: string | null;
  start_date: string | null;
}

const EXAMPLE_SCRAMBLE = "D L' D R L F' U' F L R2 F L2 B R2 F2 D2 F' D2 L2 F' U2";
const EXAMPLE_RECON = `x2 // inspection
D' L F U L' U' L D' U R u' // xcross
R' U' R L' U L // 2nd pair
U2 R' U2' R2 U R' // 3rd pair
y U2 U' R' F R F' // 4th pair
U2' r U R' U R U2' r' // OLL
D' R U R' U' D R2 U' R U' R' U R' U R2 U // PLL`;

export function NewReconPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const preselectedScrambleId = searchParams.get("scramble_id");

  const [event, setEvent] = useState("3x3");
  const [selectedScramble, setSelectedScramble] = useState<ScrambleRecord | null>(null);
  const [scrambleText, setScrambleText] = useState("");
  const [solverName, setSolverName] = useState("");
  const [solverWcaId, setSolverWcaId] = useState("");
  const [wcaPersons, setWcaPersons] = useState<WcaPersonResult[]>([]);

  const [competitionName, setCompetitionName] = useState("");
  const [competitionId, setCompetitionId] = useState("");
  const [wcaComps, setWcaComps] = useState<WcaCompResult[]>([]);
  const [compDropdownOpen, setCompDropdownOpen] = useState(false);
  const [compPage, setCompPage] = useState(1);
  const [compHasMore, setCompHasMore] = useState(false);
  const [compLoading, setCompLoading] = useState(false);
  const compBoxRef = useRef<HTMLDivElement>(null);

  const [timeDisplay, setTimeDisplay] = useState("");
  const [method, setMethod] = useState("CFOP");
  const [solveDate, setSolveDate] = useState(new Date().toISOString().slice(0, 10));
  const [reconstructor, setReconstructor] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [reconstructionRaw, setReconstructionRaw] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reset form cleanly when entering fresh /new, or load linked scramble if ?scramble_id= is provided
  useEffect(() => {
    setError(null);
    setSolverName("");
    setSolverWcaId("");
    setTimeDisplay("");
    setReconstructor("");
    setVideoUrl("");
    setReconstructionRaw("");
    setSolveDate(new Date().toISOString().slice(0, 10));

    if (!preselectedScrambleId) {
      setSelectedScramble(null);
      setScrambleText("");
      setEvent("3x3");
      setCompetitionName("");
      setCompetitionId("");
      return;
    }

    fetch(`/api/scrambles/${preselectedScrambleId}`)
      .then((r) => (r.ok ? (r.json() as Promise<{ scramble: ScrambleRecord }>) : null))
      .then((res) => {
        if (res?.scramble) {
          setSelectedScramble(res.scramble);
          setScrambleText(res.scramble.scramble_text);
          setEvent(res.scramble.event);
          setCompetitionName(res.scramble.competition_name ?? "");
          setCompetitionId(res.scramble.competition_id ?? "");
        }
      })
      .catch(() => {});
  }, [preselectedScrambleId]);

  // WCA Person search
  useEffect(() => {
    if (solverName.trim().length < 2 || solverWcaId) {
      setWcaPersons([]);
      return;
    }
    const timer = setTimeout(() => {
      fetch(`/api/wca/persons?q=${encodeURIComponent(solverName.trim())}`)
        .then((r) => r.json() as Promise<{ items: WcaPersonResult[] }>)
        .then((res) => setWcaPersons(res.items ?? []))
        .catch(() => {});
    }, 300);
    return () => clearTimeout(timer);
  }, [solverName, solverWcaId]);

  // Close competition dropdown on click outside
  useEffect(() => {
    if (!compDropdownOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (compBoxRef.current && !compBoxRef.current.contains(e.target as Node)) {
        setCompDropdownOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [compDropdownOpen]);

  // WCA Competition search (page 1 when opened or query changes)
  useEffect(() => {
    if (!compDropdownOpen || competitionId) {
      return;
    }
    let cancelled = false;
    const timer = setTimeout(() => {
      setCompLoading(true);
      const q = competitionName.trim();
      const params = new URLSearchParams({ page: "1", per_page: "20" });
      if (q.length >= 2) params.set("q", q);
      fetch(`/api/wca/competitions?${params.toString()}`)
        .then(
          (r) =>
            r.json() as Promise<{ items: WcaCompResult[]; page?: number; has_more?: boolean }>
        )
        .then((res) => {
          if (cancelled) return;
          setWcaComps(res.items ?? []);
          setCompPage(1);
          setCompHasMore(Boolean(res.has_more));
          setCompLoading(false);
        })
        .catch(() => {
          if (!cancelled) setCompLoading(false);
        });
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [competitionName, competitionId, compDropdownOpen]);

  const loadMoreComps = () => {
    if (compLoading || !compHasMore) return;
    setCompLoading(true);
    const nextPage = compPage + 1;
    const q = competitionName.trim();
    const params = new URLSearchParams({ page: String(nextPage), per_page: "20" });
    if (q.length >= 2) params.set("q", q);
    fetch(`/api/wca/competitions?${params.toString()}`)
      .then(
        (r) =>
          r.json() as Promise<{ items: WcaCompResult[]; page?: number; has_more?: boolean }>
      )
      .then((res) => {
        setWcaComps((prev) => {
          const seen = new Set(prev.map((c) => c.id));
          const merged = [...prev];
          for (const item of res.items ?? []) {
            if (!seen.has(item.id)) merged.push(item);
          }
          return merged;
        });
        setCompPage(nextPage);
        setCompHasMore(Boolean(res.has_more));
        setCompLoading(false);
      })
      .catch(() => setCompLoading(false));
  };

  const handleCompListScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (el.scrollHeight - el.scrollTop - el.clientHeight < 48) {
      loadMoreComps();
    }
  };

  const activeScrambleText = selectedScramble ? selectedScramble.scramble_text : scrambleText;

  const liveParsed = useMemo(
    () => parseReconstruction(reconstructionRaw, event),
    [reconstructionRaw, event]
  );

  const liveTps = useMemo(() => {
    const t = parseTimeToCentis(timeDisplay);
    if (!t.centis || t.centis <= 0 || liveParsed.totalStm <= 0) return null;
    return ((liveParsed.totalStm / t.centis) * 100).toFixed(2);
  }, [timeDisplay, liveParsed.totalStm]);

  const handleLoadExample = () => {
    if (!selectedScramble && !scrambleText.trim()) {
      setScrambleText(EXAMPLE_SCRAMBLE);
    }
    if (!timeDisplay.trim()) {
      setTimeDisplay("4.10");
    }
    setReconstructionRaw(EXAMPLE_RECON);
  };

  const handleClearLinkedScramble = () => {
    setSelectedScramble(null);
    setScrambleText("");
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/solves", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event,
          scramble_id: selectedScramble?.id,
          scramble_text: activeScrambleText,
          solver_name: solverName,
          solver_wca_id: solverWcaId || null,
          time_display: timeDisplay,
          method,
          solve_date: solveDate,
          competition_id: competitionId || null,
          competition_name: competitionName || null,
          reconstructor: reconstructor || "Community",
          video_url: videoUrl.trim() || null,
          reconstruction_raw: reconstructionRaw,
        }),
      });
      const data = (await res.json()) as { id?: number; error?: string };
      if (!res.ok || !data.id) {
        setError(data.error || "Failed to save reconstruction");
        setSubmitting(false);
        return;
      }
      navigate(`/recons/solve/${data.id}`);
    } catch (err) {
      setError(String(err));
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Reconstruction Studio</h1>
        <p className="text-sm text-zinc-400">
          Enter a scramble and move-by-move solution with <code className="text-emerald-300">// comments</code> to preview live in 3D with automatic OLL/PLL detection.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Form & Editor */}
        <div className="space-y-5 lg:col-span-7">
          {/* 1. Scramble */}
          <section className="space-y-3 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="scramble-input" className="text-sm font-semibold text-zinc-200">
                1. Scramble
              </label>
              {selectedScramble && (
                <button
                  type="button"
                  onClick={handleClearLinkedScramble}
                  className="text-xs text-zinc-400 underline hover:text-white"
                >
                  Use custom scramble instead
                </button>
              )}
            </div>

            {selectedScramble ? (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs">
                <div className="font-semibold text-emerald-300">
                  Linked to Scramble #{selectedScramble.id}
                  {selectedScramble.competition_name ? ` · ${selectedScramble.competition_name}` : ""}
                </div>
                <p className="mt-1.5 font-mono text-sm leading-relaxed text-zinc-100">
                  {selectedScramble.scramble_text}
                </p>
              </div>
            ) : (
              <>
                <textarea
                  id="scramble-input"
                  rows={2}
                  required
                  value={scrambleText}
                  onChange={(e) => setScrambleText(e.target.value)}
                  placeholder="Paste WCA scramble, e.g. D L' D R L F' U' F L R2 F L2 B R2 F2 D2 F' D2 L2 F' U2"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3 font-mono text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500 focus:outline-none"
                />
                <p className="flex items-start gap-2 rounded-xl border border-zinc-800/80 bg-zinc-950/60 px-3 py-2 text-xs text-zinc-400">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-400" aria-hidden="true" />
                  <span>
                    Want to add a reconstruction for an existing competition or scramble? Click{" "}
                    <strong className="text-zinc-200">+ Add Recon</strong> directly from any{" "}
                    <Link to="/recons/competitions" className="text-emerald-400 underline hover:text-emerald-300">
                      Competition
                    </Link>{" "}
                    or Solve page.
                  </span>
                </p>
              </>
            )}
          </section>

          {/* Metadata & WCA Mapping */}
          <section className="grid grid-cols-1 gap-3 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-zinc-400">Event</label>
              <ModernSelect
                ariaLabel="Event"
                value={event}
                onChange={setEvent}
                options={SUPPORTED_EVENTS.map((ev) => ({
                  value: ev.id,
                  label: ev.label,
                  icon: <EventIcon event={ev.id} className="text-sm" />,
                }))}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-zinc-400">Time (e.g. 4.89, 5.12+, DNF)</label>
              <input
                required
                value={timeDisplay}
                onChange={(e) => setTimeDisplay(e.target.value)}
                placeholder="e.g. 5.42"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-sm text-zinc-100 placeholder:text-zinc-600"
              />
            </div>

            {/* Solver with WCA autocomplete */}
            <div className="relative">
              <label className="mb-1 flex items-center gap-1 text-xs text-zinc-400">
                <User className="h-3 w-3" /> Solver (WCA Search)
              </label>
              <div className="relative">
                <input
                  required
                  value={solverName}
                  onChange={(e) => {
                    setSolverName(e.target.value);
                    setSolverWcaId("");
                  }}
                  placeholder="Type cuber name or WCA ID..."
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 py-2 pl-3 pr-8 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500 focus:outline-none"
                />
                {solverName && (
                  <button
                    type="button"
                    aria-label="Clear solver"
                    onClick={() => {
                      setSolverName("");
                      setSolverWcaId("");
                      setWcaPersons([]);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-zinc-500 transition hover:bg-zinc-800 hover:text-zinc-200"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              {wcaPersons.length > 0 && (
                <div className="absolute z-30 mt-1.5 max-h-56 w-full overflow-y-auto rounded-xl border border-zinc-700/90 bg-zinc-900/95 p-1 shadow-2xl backdrop-blur-md">
                  {wcaPersons.map((p) => (
                    <button
                      key={p.wca_id}
                      type="button"
                      onClick={() => {
                        setSolverName(p.name);
                        setSolverWcaId(p.wca_id);
                        setWcaPersons([]);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition hover:bg-zinc-800"
                    >
                      <SolverAvatar name={p.name} avatarUrl={p.avatar_url} size="sm" />
                      <div className="min-w-0 flex-1 leading-tight">
                        <div className="truncate font-medium text-zinc-100">{p.name}</div>
                        <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-zinc-500">
                          {p.country_iso2 && <span>{countryToFlag(p.country_iso2)}</span>}
                          <span>{p.wca_id}</span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Competition with WCA autocomplete + scroll to load more */}
            <div ref={compBoxRef} className="relative">
              <label className="mb-1 flex items-center gap-1 text-xs text-zinc-400">
                <Trophy className="h-3 w-3" /> Competition (WCA Search)
              </label>
              <div className="relative">
                <input
                  value={competitionName}
                  onFocus={() => setCompDropdownOpen(true)}
                  onChange={(e) => {
                    setCompetitionName(e.target.value);
                    setCompetitionId("");
                    setCompDropdownOpen(true);
                  }}
                  placeholder="Optional competition..."
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 py-2 pl-3 pr-8 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500 focus:outline-none"
                />
                {competitionName && (
                  <button
                    type="button"
                    aria-label="Clear competition"
                    onClick={() => {
                      setCompetitionName("");
                      setCompetitionId("");
                      setWcaComps([]);
                      setCompDropdownOpen(true);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-zinc-500 transition hover:bg-zinc-800 hover:text-zinc-200"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              {compDropdownOpen && !competitionId && (
                <div
                  onScroll={handleCompListScroll}
                  className="absolute z-30 mt-1.5 max-h-64 w-full overflow-y-auto overscroll-contain rounded-xl border border-zinc-700/90 bg-zinc-900/95 p-1 shadow-2xl backdrop-blur-md"
                >
                  {wcaComps.length === 0 && !compLoading ? (
                    <div className="px-3 py-2.5 text-xs text-zinc-500">No competitions found</div>
                  ) : (
                    <>
                      {wcaComps.map((comp) => (
                        <button
                          key={comp.id}
                          type="button"
                          onClick={() => {
                            setCompetitionName(comp.name);
                            setCompetitionId(comp.id);
                            if (comp.start_date) setSolveDate(comp.start_date);
                            setCompDropdownOpen(false);
                          }}
                          className="flex w-full flex-col rounded-lg px-2.5 py-2 text-left text-xs transition hover:bg-zinc-800"
                        >
                          <div className="truncate font-medium text-zinc-100">{comp.name}</div>
                          <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-zinc-500">
                            {comp.country_iso2 && <span>{countryToFlag(comp.country_iso2)}</span>}
                            {comp.city && <span className="truncate font-sans">{comp.city}</span>}
                            {comp.city && comp.start_date && <span>·</span>}
                            {comp.start_date && <span>{comp.start_date}</span>}
                          </div>
                        </button>
                      ))}
                      <div className="border-t border-zinc-800/80 px-2.5 py-1.5 text-center text-[11px] text-zinc-500">
                        {compLoading
                          ? "Loading more competitions..."
                          : compHasMore
                          ? "Scroll for more competitions"
                          : `Showing ${wcaComps.length} competition${wcaComps.length === 1 ? "" : "s"}`}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs text-zinc-400">Method</label>
              <ModernSelect
                ariaLabel="Method"
                value={method}
                onChange={setMethod}
                options={[
                  { value: "CFOP", label: "CFOP" },
                  { value: "ZB", label: "ZB" },
                  { value: "Roux", label: "Roux" },
                  { value: "ZZ", label: "ZZ" },
                  { value: "CLL", label: "CLL" },
                  { value: "EG", label: "EG" },
                  { value: "Other", label: "Other" },
                ]}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-zinc-400">Date &amp; Reconstructor</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={solveDate}
                  onChange={(e) => setSolveDate(e.target.value)}
                  className="rounded-xl border border-zinc-800 bg-zinc-950 px-2.5 py-2 text-xs text-zinc-100"
                />
                <input
                  value={reconstructor}
                  onChange={(e) => setReconstructor(e.target.value)}
                  placeholder="Your name"
                  className="rounded-xl border border-zinc-800 bg-zinc-950 px-2.5 py-2 text-xs text-zinc-100 placeholder:text-zinc-600"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 flex items-center gap-1 text-xs text-zinc-400">
                <Video className="h-3 w-3" /> Video URL (YouTube / Replay link, optional)
              </label>
              <input
                type="url"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </section>

          {/* 2. Reconstruction Moves Editor */}
          <section className="space-y-2.5 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="recon-editor" className="text-sm font-semibold text-zinc-200">
                2. Reconstruction Moves
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleLoadExample}
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-emerald-300 transition hover:border-emerald-500/40 hover:bg-zinc-800"
                >
                  <FileText className="h-3 w-3" /> Load Example
                </button>
                <span className="font-mono text-xs text-zinc-400">
                  {liveParsed.totalStm} STM · {liveParsed.totalEtm} ETM
                  {liveTps ? ` · ${liveTps} TPS` : ""}
                </span>
              </div>
            </div>
            <textarea
              id="recon-editor"
              rows={9}
              required
              value={reconstructionRaw}
              onChange={(e) => setReconstructionRaw(e.target.value)}
              placeholder={EXAMPLE_RECON}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3 font-mono text-sm leading-relaxed text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500 focus:outline-none"
            />
            {liveParsed.detectedAlgs.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Auto-detected:
                </span>
                {liveParsed.detectedAlgs.map((a, i) => (
                  <span
                    key={i}
                    className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-300 ring-1 ring-emerald-500/30"
                  >
                    {a.caseName} ({a.moveCount}m)
                  </span>
                ))}
              </div>
            )}
          </section>

          {error && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-zinc-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 disabled:opacity-50"
          >
            <CheckCircle2 className="h-4 w-4" />
            {submitting ? "Saving Reconstruction..." : "Publish Reconstruction"}
          </button>
        </div>

        {/* Right: Sticky Live 3D Preview */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 space-y-3 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Live 3D Preview
              </span>
              <EventBadge event={event} variant="accent" />
            </div>
            <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 p-2">
              <TwistyCube
                puzzle={eventToTwistyPuzzle(event)}
                setupAlg={activeScrambleText}
                alg={liveParsed.cleanAlg}
                className="h-80 w-full sm:h-96"
              />
            </div>
            <p className="text-xs text-zinc-500">
              Tip: Label lines with <code className="text-zinc-300">// OLL</code>,{" "}
              <code className="text-zinc-300">// PLL</code>,{" "}
              <code className="text-zinc-300">// EPLL</code>, or{" "}
              <code className="text-zinc-300">// ZBLL</code> so recube automatically extracts and indexes the algorithm into the Algorithm Library.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
