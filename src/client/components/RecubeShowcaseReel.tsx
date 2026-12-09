import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  Award,
  Dumbbell,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Timer,
  Trophy,
} from "lucide-react";
import { LastLayerDiagram } from "./LastLayerDiagram";

interface Scene {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaTo: string;
  orbColor: string;
}

const SCENES: Scene[] = [
  {
    id: "algs",
    tag: "01 · ALGORITHM LIBRARY",
    title: "1,500+ Algorithms. 7 WCA Puzzles.",
    subtitle: "OLL, PLL, F2L, COLL, ZBLS, ZBLL, 2x2 EG, 4x4 Parity, Pyraminx, Skewb, Megaminx & Square-1.",
    ctaLabel: "Explore Algorithms",
    ctaTo: "/algs",
    orbColor: "bg-emerald-500/20",
  },
  {
    id: "trainer",
    tag: "02 · INTERACTIVE TRAINER",
    title: "Drill Cases. Break Your PB.",
    subtitle: "Randomized setup scrambles, Spacebar & touch timer, Ao5 tracking, and Recognition Quiz.",
    ctaLabel: "Start Training",
    ctaTo: "/trainer",
    orbColor: "bg-amber-500/20",
  },
  {
    id: "recons",
    tag: "03 · 3D RECONSTRUCTIONS",
    title: "12,900+ Pro Solves in 3D.",
    subtitle: "Replay competition solves step-by-step, compare identical scrambles, and study real pro alg usage.",
    ctaLabel: "Browse Recons",
    ctaTo: "/recons",
    orbColor: "bg-sky-500/20",
  },
  {
    id: "brand",
    tag: "04 · OPEN SOURCE & FREE",
    title: "One Workspace for Every Cuber.",
    subtitle: "100% free, ad-free, and community-driven. Jump in with zero sign-up.",
    ctaLabel: "Get Started Now",
    ctaTo: "/algs",
    orbColor: "bg-fuchsia-500/20",
  },
];

export function RecubeShowcaseReel() {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [runNonce, setRunNonce] = useState(0);
  const [playing, setPlaying] = useState(true);
  const timerTextRef = useRef<HTMLDivElement>(null);

  // Silky 120fps Stackmat-style timer animation via direct DOM ref (0 React re-renders!)
  useEffect(() => {
    if (sceneIdx !== 1 || !playing) return;
    let raf = 0;
    const targetSec = 0.72;
    const countDurationMs = 1500;
    const started = performance.now();

    const tick = (now: number) => {
      const elapsed = now - started;
      const t = Math.min(1, elapsed / countDurationMs);
      // Smooth ease-out curve into 0.72s PB
      const eased = 1 - Math.pow(1 - t, 3);
      const val = (eased * targetSec).toFixed(2);
      if (timerTextRef.current) {
        timerTextRef.current.textContent = `${val}s`;
      }
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [sceneIdx, runNonce, playing]);

  const scene = SCENES[sceneIdx];

  const jumpToScene = (idx: number) => {
    setSceneIdx(idx);
    setRunNonce((n) => n + 1);
  };

  return (
    <section aria-label="Recube product showcase reel" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
          <Play className="h-3.5 w-3.5" />
          Recube 20s Product Reel
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause reel" : "Play reel"}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs font-semibold text-zinc-200 transition hover:bg-zinc-800"
          >
            {playing ? (
              <Pause className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Play className="h-3.5 w-3.5 text-emerald-400" />
            )}
            {playing ? "Pause" : "Play"}
          </button>
          <button
            type="button"
            onClick={() => {
              jumpToScene(0);
              setPlaying(true);
            }}
            aria-label="Replay reel"
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Replay
          </button>
        </div>
      </div>

      {/* 16:9 Promo Video Stage — GPU-only animations, 0 React re-renders per frame */}
      <div
        data-keep-dark="true"
        className="relative overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl shadow-black/40 sm:p-10"
      >
        {/* Ambient drifting glow orbs */}
        <div
          aria-hidden="true"
          className={`reel-orb pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full blur-3xl transition-colors duration-700 ${scene.orbColor}`}
        />
        <div
          aria-hidden="true"
          className="reel-orb pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl"
          style={{ animationDelay: "-4s" }}
        />

        {/* Top Story-style Progress Bars (pure CSS scaleX animation, 60/120fps) */}
        <div className="relative z-10 mb-6 grid grid-cols-4 gap-2">
          {SCENES.map((s, idx) => {
            const isPast = idx < sceneIdx;
            const isCurrent = idx === sceneIdx;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => jumpToScene(idx)}
                aria-label={`Jump to ${s.title}`}
                className="group py-1 text-left"
              >
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800/90">
                  {isPast ? (
                    <div className="h-full w-full rounded-full bg-emerald-400" />
                  ) : isCurrent ? (
                    <div
                      key={`${sceneIdx}-${runNonce}`}
                      onAnimationEnd={() => setSceneIdx((i) => (i + 1) % SCENES.length)}
                      className="reel-progress-fill h-full w-full rounded-full bg-emerald-400"
                      style={{ animationPlayState: playing ? "running" : "paused" }}
                    />
                  ) : (
                    <div className="h-full w-0 rounded-full bg-emerald-400" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Scene Content (keyed by sceneIdx+runNonce for silky staggered entrance) */}
        <div
          key={`${scene.id}-${runNonce}`}
          className="relative z-10 grid min-h-[260px] grid-cols-1 items-center gap-8 lg:grid-cols-12"
        >
          {/* Left: Kinetic Ad Copy */}
          <div className="space-y-4 lg:col-span-6">
            <span
              className="reel-enter inline-block rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] font-bold tracking-wider text-emerald-300"
              style={{ animationDelay: "0ms" }}
            >
              {scene.tag}
            </span>
            <h2
              className="reel-enter text-2xl font-extrabold tracking-tight text-white sm:text-4xl"
              style={{ animationDelay: "70ms" }}
            >
              {scene.title}
            </h2>
            <p
              className="reel-enter text-sm leading-relaxed text-zinc-300 sm:text-base"
              style={{ animationDelay: "140ms" }}
            >
              {scene.subtitle}
            </p>
            <div className="reel-enter pt-1" style={{ animationDelay: "210ms" }}>
              <Link
                to={scene.ctaTo}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
              >
                {scene.ctaLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Right: Animated Visual Stage per Scene */}
          <div className="lg:col-span-6">
            {scene.id === "algs" && (
              <div className="grid grid-cols-3 gap-3">
                {[
                  { name: "T Perm", alg: "R U R' U' R' F R2 U' R' U' R U R' F'", mode: "PLL" as const },
                  { name: "OLL 27", alg: "R U R' U R U2 R'", mode: "OLL" as const },
                  { name: "F2L 1", alg: "U R U' R'", mode: "F2L" as const },
                ].map((card, i) => (
                  <div
                    key={card.name}
                    className="reel-card flex flex-col items-center rounded-2xl border border-zinc-800 bg-zinc-950/85 p-3 text-center shadow-lg"
                    style={{ animationDelay: `${100 + i * 90}ms` }}
                  >
                    <div className="h-16 w-16 sm:h-20 sm:w-20">
                      <LastLayerDiagram alg={card.alg} mode={card.mode} className="h-full w-full" />
                    </div>
                    <div className="mt-2 text-xs font-bold text-white">{card.name}</div>
                    <div className="mt-0.5 line-clamp-1 font-mono text-[10px] text-emerald-400">
                      {card.alg}
                    </div>
                  </div>
                ))}
                <div
                  className="reel-enter col-span-3 flex flex-wrap items-center justify-center gap-2 pt-1"
                  style={{ animationDelay: "360ms" }}
                >
                  {["event-333", "event-222", "event-444", "event-pyram", "event-skewb", "event-minx", "event-sq1"].map(
                    (cls) => (
                      <span
                        key={cls}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950/80 text-emerald-400"
                      >
                        <span className={`cubing-icon ${cls} text-lg`} />
                      </span>
                    ),
                  )}
                </div>
              </div>
            )}

            {scene.id === "trainer" && (
              <div
                className="reel-card space-y-3 rounded-2xl border border-zinc-800 bg-zinc-950/90 p-5 shadow-xl"
                style={{ animationDelay: "100ms" }}
              >
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-amber-300">
                    <Timer className="h-3.5 w-3.5" />
                    PLL DRILL SESSION
                  </span>
                  <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-300">
                    Ao5: 0.81s
                  </span>
                </div>
                <div className="py-3 text-center">
                  <div
                    ref={timerTextRef}
                    className="font-mono text-5xl font-extrabold tabular-nums text-emerald-400 sm:text-6xl"
                  >
                    0.72s
                  </div>
                  <div className="mt-1.5 font-mono text-xs text-zinc-400">
                    Jb Perm · R U R&apos; F&apos; R U R&apos; U&apos; R&apos; F R2 U&apos; R&apos;
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs">
                  <div className="rounded-lg bg-zinc-900 px-2 py-1.5 text-zinc-300">Best 0.72</div>
                  <div className="rounded-lg bg-zinc-900 px-2 py-1.5 text-zinc-300">Mean 0.83</div>
                  <div className="rounded-lg bg-zinc-900 px-2 py-1.5 text-amber-300">Streak 14</div>
                </div>
              </div>
            )}

            {scene.id === "recons" && (
              <div
                className="reel-card space-y-2.5 rounded-2xl border border-zinc-800 bg-zinc-950/90 p-5 shadow-xl"
                style={{ animationDelay: "100ms" }}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                    <Trophy className="h-4 w-4 text-amber-400" />
                    3x3 World-Class Reconstruction
                  </span>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-300">
                    4.10s · 11.4 TPS
                  </span>
                </div>
                <div className="space-y-1.5 font-mono text-xs">
                  {[
                    { tag: "CROSS", moves: "D R' F D", color: "text-sky-300 bg-sky-500/15" },
                    { tag: "F2L", moves: "U R U' R' · L' U L · y' R U R'", color: "text-indigo-300 bg-indigo-500/15" },
                    { tag: "OLL 27", moves: "R U R' U R U2 R'", color: "text-amber-300 bg-amber-500/15" },
                    { tag: "T PERM", moves: "R U R' U' R' F R2 U' R' U' R U R' F'", color: "text-emerald-300 bg-emerald-500/15" },
                  ].map((step, i) => (
                    <div
                      key={step.tag}
                      className="reel-enter flex items-center gap-2 rounded-lg border border-zinc-800/80 bg-zinc-900/70 px-3 py-1.5"
                      style={{ animationDelay: `${160 + i * 80}ms` }}
                    >
                      <span className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold ${step.color}`}>
                        {step.tag}
                      </span>
                      <span className="truncate text-zinc-200">{step.moves}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {scene.id === "brand" && (
              <div
                className="reel-card flex flex-col items-center justify-center rounded-2xl border border-emerald-500/30 bg-zinc-950/85 p-8 text-center shadow-xl"
                style={{ animationDelay: "100ms" }}
              >
                <img
                  src="/favicon.svg"
                  alt=""
                  aria-hidden="true"
                  className="h-14 w-14 rounded-2xl shadow-lg shadow-emerald-500/25 ring-1 ring-zinc-800"
                />
                <div className="mt-3 text-3xl font-extrabold tracking-tight text-white">
                  Re<span className="text-emerald-400">cube</span>
                </div>
                <div className="mt-3 flex flex-wrap justify-center gap-2 text-xs text-zinc-300">
                  <span className="inline-flex items-center gap-1 rounded-full bg-zinc-900 px-3 py-1 ring-1 ring-zinc-800">
                    <Layers className="h-3.5 w-3.5 text-emerald-400" /> 1,500+ Algs
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-zinc-900 px-3 py-1 ring-1 ring-zinc-800">
                    <Dumbbell className="h-3.5 w-3.5 text-amber-400" /> Trainer &amp; Quiz
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-zinc-900 px-3 py-1 ring-1 ring-zinc-800">
                    <Award className="h-3.5 w-3.5 text-sky-400" /> 12,900+ Recons
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
