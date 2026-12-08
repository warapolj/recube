import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { CheckCircle2, Search, Sparkles, Trophy, User } from "lucide-react";
import { TwistyCube } from "../components/TwistyCube";
import { parseReconstruction, parseTimeToCentis } from "../../shared/cubing/parser";
import { eventToTwistyPuzzle, SUPPORTED_EVENTS, type ScrambleRecord } from "../../shared/types";

interface WcaPersonResult {
  wca_id: string;
  name: string;
  country_iso2: string | null;
}

interface WcaCompResult {
  id: string;
  name: string;
  start_date: string | null;
}

export function NewReconPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedScrambleId = searchParams.get("scramble_id");

  const [event, setEvent] = useState("3x3");
  const [scrambleMode, setScrambleMode] = useState<"existing" | "custom">(
    preselectedScrambleId ? "existing" : "custom"
  );
  const [selectedScramble, setSelectedScramble] = useState<ScrambleRecord | null>(null);
  const [scrambleSearch, setScrambleSearch] = useState("");
  const [scrambleOptions, setScrambleOptions] = useState<ScrambleRecord[]>([]);

  const [scrambleText, setScrambleText] = useState(
    "R2 U2 F2 D' L2 U B2 U' F2 D' R' B' L D2 B' D R F' U2"
  );
  const [solverName, setSolverName] = useState("");
  const [solverWcaId, setSolverWcaId] = useState("");
  const [wcaPersons, setWcaPersons] = useState<WcaPersonResult[]>([]);

  const [competitionName, setCompetitionName] = useState("");
  const [competitionId, setCompetitionId] = useState("");
  const [wcaComps, setWcaComps] = useState<WcaCompResult[]>([]);

  const [timeDisplay, setTimeDisplay] = useState("5.42");
  const [method, setMethod] = useState("CFOP");
  const [solveDate, setSolveDate] = useState(new Date().toISOString().slice(0, 10));
  const [reconstructor, setReconstructor] = useState("");
  const [reconstructionRaw, setReconstructionRaw] = useState(
    `x2 // inspection\nD' R' F D2 // cross\nU' R U R' U' R U R' // 1st pair\nL' U L U' L' U L // 2nd pair\nU R U' R' // 3rd pair\ny' U R U' R' U R U' R' // 4th pair\nR U R' U R U2 R' // OLL\nR U R' U' R' F R2 U' R' U' R U R' F' U // PLL`
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load preselected scramble if passed via URL
  useEffect(() => {
    if (!preselectedScrambleId) return;
    fetch(`/api/scrambles/${preselectedScrambleId}`)
      .then((r) => (r.ok ? (r.json() as Promise<{ scramble: ScrambleRecord }>) : null))
      .then((res) => {
        if (res?.scramble) {
          setSelectedScramble(res.scramble);
          setScrambleText(res.scramble.scramble_text);
          setEvent(res.scramble.event);
          if (res.scramble.competition_name) setCompetitionName(res.scramble.competition_name);
          if (res.scramble.competition_id) setCompetitionId(res.scramble.competition_id);
        }
      });
  }, [preselectedScrambleId]);

  // Search existing scrambles (DB / WCA)
  useEffect(() => {
    if (scrambleMode !== "existing") return;
    const timer = setTimeout(() => {
      const params = new URLSearchParams({ event, limit: "12" });
      if (scrambleSearch.trim()) params.set("q", scrambleSearch.trim());
      fetch(`/api/scrambles?${params.toString()}`)
        .then((r) => r.json() as Promise<{ items: ScrambleRecord[] }>)
        .then((res) => setScrambleOptions(res.items ?? []))
        .catch(() => {});
    }, 250);
    return () => clearTimeout(timer);
  }, [scrambleMode, scrambleSearch, event]);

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

  // WCA Competition search
  useEffect(() => {
    if (competitionName.trim().length < 2 || competitionId) {
      setWcaComps([]);
      return;
    }
    const timer = setTimeout(() => {
      fetch(`/api/wca/competitions?q=${encodeURIComponent(competitionName.trim())}`)
        .then((r) => r.json() as Promise<{ items: WcaCompResult[] }>)
        .then((res) => setWcaComps(res.items ?? []))
        .catch(() => {});
    }, 300);
    return () => clearTimeout(timer);
  }, [competitionName, competitionId]);

  const activeScrambleText =
    scrambleMode === "existing" && selectedScramble ? selectedScramble.scramble_text : scrambleText;

  const liveParsed = useMemo(
    () => parseReconstruction(reconstructionRaw, event),
    [reconstructionRaw, event]
  );

  const liveTps = useMemo(() => {
    const t = parseTimeToCentis(timeDisplay);
    if (!t.centis || t.centis <= 0 || liveParsed.totalStm <= 0) return null;
    return ((liveParsed.totalStm / t.centis) * 100).toFixed(2);
  }, [timeDisplay, liveParsed.totalStm]);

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
          scramble_id: scrambleMode === "existing" ? selectedScramble?.id : undefined,
          scramble_text: activeScrambleText,
          solver_name: solverName,
          solver_wca_id: solverWcaId || null,
          time_display: timeDisplay,
          method,
          solve_date: solveDate,
          competition_id: competitionId || null,
          competition_name: competitionName || null,
          reconstructor: reconstructor || "Community",
          reconstruction_raw: reconstructionRaw,
        }),
      });
      const data = (await res.json()) as { id?: number; error?: string };
      if (!res.ok || !data.id) {
        setError(data.error || "Failed to save reconstruction");
        setSubmitting(false);
        return;
      }
      navigate(`/solve/${data.id}`);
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
          Pick an existing or WCA competition scramble, type moves with <code className="text-emerald-300">// comments</code>, and preview live in 3D with automatic OLL/PLL detection.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Form & Editor */}
        <div className="space-y-5 lg:col-span-7">
          {/* Scramble Source */}
          <section className="space-y-3 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-zinc-200">1. Scramble</span>
              <div className="flex rounded-lg border border-zinc-800 bg-zinc-950 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setScrambleMode("existing")}
                  className={`rounded-md px-3 py-1 font-medium ${
                    scrambleMode === "existing" ? "bg-emerald-500 text-zinc-950" : "text-zinc-400"
                  }`}
                >
                  From System / WCA
                </button>
                <button
                  type="button"
                  onClick={() => setScrambleMode("custom")}
                  className={`rounded-md px-3 py-1 font-medium ${
                    scrambleMode === "custom" ? "bg-emerald-500 text-zinc-950" : "text-zinc-400"
                  }`}
                >
                  Custom Scramble
                </button>
              </div>
            </div>

            {scrambleMode === "existing" ? (
              <div className="space-y-2.5">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="search"
                    value={scrambleSearch}
                    onChange={(e) => setScrambleSearch(e.target.value)}
                    placeholder="Search scramble by competition, round, or moves..."
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 py-2 pl-9 pr-3 text-sm text-zinc-100"
                  />
                </div>
                {selectedScramble && (
                  <div className="flex items-start justify-between gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs">
                    <div>
                      <div className="font-semibold text-emerald-300">
                        Selected Scramble #{selectedScramble.id}
                        {selectedScramble.competition_name ? ` · ${selectedScramble.competition_name}` : ""}
                      </div>
                      <p className="mt-1 font-mono text-zinc-200">{selectedScramble.scramble_text}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedScramble(null)}
                      className="text-zinc-400 hover:text-white"
                    >
                      Change
                    </button>
                  </div>
                )}
                {!selectedScramble && (
                  <div className="max-h-48 space-y-1.5 overflow-y-auto pr-1">
                    {scrambleOptions.map((sc) => (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => {
                          setSelectedScramble(sc);
                          if (sc.competition_name && !competitionName) setCompetitionName(sc.competition_name);
                          if (sc.competition_id && !competitionId) setCompetitionId(sc.competition_id);
                        }}
                        className="w-full rounded-xl border border-zinc-800 bg-zinc-950/70 p-2.5 text-left transition hover:border-emerald-500/40"
                      >
                        <div className="flex items-center justify-between text-xs text-zinc-400">
                          <span>
                            {sc.competition_name || "Practice"} {sc.round_name ? `· ${sc.round_name}` : ""}
                          </span>
                          <span className="font-mono text-emerald-400">{sc.solve_count ?? 0} recons</span>
                        </div>
                        <div className="mt-1 truncate font-mono text-xs text-zinc-200">{sc.scramble_text}</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <textarea
                rows={2}
                required
                value={scrambleText}
                onChange={(e) => setScrambleText(e.target.value)}
                placeholder="Paste WCA scramble..."
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3 font-mono text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
              />
            )}
          </section>

          {/* Metadata & WCA Mapping */}
          <section className="grid grid-cols-1 gap-3 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-zinc-400">Event</label>
              <select
                value={event}
                onChange={(e) => setEvent(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
              >
                {SUPPORTED_EVENTS.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs text-zinc-400">Time (e.g. 4.89, 5.12+, DNF)</label>
              <input
                required
                value={timeDisplay}
                onChange={(e) => setTimeDisplay(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-sm text-zinc-100"
              />
            </div>

            {/* Solver with WCA autocomplete */}
            <div className="relative">
              <label className="mb-1 flex items-center justify-between text-xs text-zinc-400">
                <span className="inline-flex items-center gap-1">
                  <User className="h-3 w-3" /> Solver (WCA Search)
                </span>
                {solverWcaId && (
                  <button
                    type="button"
                    onClick={() => setSolverWcaId("")}
                    className="font-mono text-[11px] text-emerald-400"
                  >
                    {solverWcaId} ×
                  </button>
                )}
              </label>
              <input
                required
                value={solverName}
                onChange={(e) => {
                  setSolverName(e.target.value);
                  setSolverWcaId("");
                }}
                placeholder="Type cuber name..."
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
              />
              {wcaPersons.length > 0 && (
                <div className="absolute z-20 mt-1 max-h-48 w-full overflow-y-auto rounded-xl border border-zinc-700 bg-zinc-900 shadow-xl">
                  {wcaPersons.map((p) => (
                    <button
                      key={p.wca_id}
                      type="button"
                      onClick={() => {
                        setSolverName(p.name);
                        setSolverWcaId(p.wca_id);
                        setWcaPersons([]);
                      }}
                      className="flex w-full items-center justify-between px-3 py-2 text-left text-xs hover:bg-zinc-800"
                    >
                      <span className="font-medium text-zinc-100">{p.name}</span>
                      <span className="font-mono text-zinc-400">{p.wca_id}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Competition with WCA autocomplete */}
            <div className="relative">
              <label className="mb-1 flex items-center justify-between text-xs text-zinc-400">
                <span className="inline-flex items-center gap-1">
                  <Trophy className="h-3 w-3" /> Competition (WCA Search)
                </span>
                {competitionId && (
                  <button
                    type="button"
                    onClick={() => setCompetitionId("")}
                    className="font-mono text-[11px] text-emerald-400"
                  >
                    {competitionId} ×
                  </button>
                )}
              </label>
              <input
                value={competitionName}
                onChange={(e) => {
                  setCompetitionName(e.target.value);
                  setCompetitionId("");
                }}
                placeholder="Optional competition..."
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
              />
              {wcaComps.length > 0 && (
                <div className="absolute z-20 mt-1 max-h-48 w-full overflow-y-auto rounded-xl border border-zinc-700 bg-zinc-900 shadow-xl">
                  {wcaComps.map((comp) => (
                    <button
                      key={comp.id}
                      type="button"
                      onClick={() => {
                        setCompetitionName(comp.name);
                        setCompetitionId(comp.id);
                        if (comp.start_date) setSolveDate(comp.start_date);
                        setWcaComps([]);
                      }}
                      className="flex w-full items-center justify-between px-3 py-2 text-left text-xs hover:bg-zinc-800"
                    >
                      <span className="truncate font-medium text-zinc-100">{comp.name}</span>
                      <span className="ml-2 shrink-0 font-mono text-zinc-400">{comp.start_date}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs text-zinc-400">Method</label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
              >
                <option value="CFOP">CFOP</option>
                <option value="ZB">ZB</option>
                <option value="Roux">Roux</option>
                <option value="ZZ">ZZ</option>
                <option value="CLL">CLL</option>
                <option value="EG">EG</option>
                <option value="Other">Other</option>
              </select>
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
                  className="rounded-xl border border-zinc-800 bg-zinc-950 px-2.5 py-2 text-xs text-zinc-100"
                />
              </div>
            </div>
          </section>

          {/* Reconstruction Editor */}
          <section className="space-y-2 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4">
            <div className="flex items-center justify-between">
              <label htmlFor="recon-editor" className="text-sm font-semibold text-zinc-200">
                2. Reconstruction Moves
              </label>
              <span className="font-mono text-xs text-zinc-400">
                {liveParsed.totalStm} STM · {liveParsed.totalEtm} ETM
                {liveTps ? ` · ${liveTps} TPS` : ""}
              </span>
            </div>
            <textarea
              id="recon-editor"
              rows={9}
              required
              value={reconstructionRaw}
              onChange={(e) => setReconstructionRaw(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3 font-mono text-sm leading-relaxed text-zinc-100 focus:border-emerald-500 focus:outline-none"
            />
            {liveParsed.detectedAlgs.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                  <Sparkles className="h-3.5 w-3.5" /> Auto-detected:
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
              <span className="font-mono text-xs text-emerald-400">{event}</span>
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
              <code className="text-zinc-300">// PLL</code>, or{" "}
              <code className="text-zinc-300">// ZBLL</code> so recube automatically extracts and indexes the algorithm into the Algorithm Library.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
