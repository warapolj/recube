import { type ReactNode, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { ModernSelect } from "./ModernSelect";

interface TwistyPlayerInstance extends HTMLElement {
  puzzle: string;
  alg: string;
  experimentalSetupAlg: string;
  experimentalSetupAnchor: "start" | "end";
  visualization: "3D" | "2D" | "experimental-2D-LL";
  controlPanel: "bottom-row" | "none";
  background: "checkered" | "none";
  tempoScale: number;
  jumpToStart?: () => void;
  jumpToEnd?: () => void;
  play?: () => void;
  pause?: () => void;
  togglePlay?: (play?: boolean) => void;
  controller?: {
    jumpToStart?: (opts?: { flash?: boolean }) => void;
    jumpToEnd?: (opts?: { flash?: boolean }) => void;
    togglePlay?: (play?: boolean) => void;
    animationController?: {
      play: (opts: { direction: 1 | -1; untilBoundary: "move" | "entire-timeline" }) => void;
    };
  };
  experimentalModel?: {
    timestampRequest?: { set: (ms: number | "start" | "end") => void };
    coarseTimelineInfo?: {
      addFreshListener: (
        cb: (info: { playing: boolean; atStart: boolean; atEnd: boolean }) => void,
      ) => void;
    };
    detailedTimelineInfo?: {
      addFreshListener: (
        cb: (info: { timestamp: number; timeRange: { start: number; end: number } }) => void,
      ) => void;
    };
  };
}

interface TwistyCubeProps {
  puzzle?: string;
  setupAlg?: string;
  alg?: string;
  visualization?: "3D" | "2D" | "experimental-2D-LL";
  setupAnchor?: "start" | "end";
  controlPanel?: "bottom-row" | "none";
  background?: "checkered" | "none";
  tempoScale?: number;
  className?: string;
  jumpToEnd?: boolean;
  /** Optional left-side header label/controls (e.g. "Full Solve Replay" or "Show Full" button) */
  headerLeft?: ReactNode;
  /** Hide the top & bottom Recube toolbars if needed */
  hideToolbar?: boolean;
}

const SPEED_OPTIONS = [
  { value: "0.5", label: "0.5x" },
  { value: "0.8", label: "0.8x" },
  { value: "1.2", label: "1.2x" },
  { value: "1.5", label: "1.5x" },
  { value: "2", label: "2.0x" },
  { value: "3", label: "3.0x" },
];

// Cache the actual import Promise so React StrictMode double-mounts always await
// full custom-element registration before creating TwistyPlayer.
let twistyModulePromise: Promise<typeof import("cubing/twisty")> | null = null;
function loadTwistyModule() {
  if (!twistyModulePromise) {
    twistyModulePromise = import("cubing/twisty");
  }
  return twistyModulePromise;
}

function closestSpeedValue(n: number): string {
  let best = SPEED_OPTIONS[0];
  let bestDiff = Infinity;
  for (const opt of SPEED_OPTIONS) {
    const diff = Math.abs(parseFloat(opt.value) - n);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = opt;
    }
  }
  return best.value;
}

export function TwistyCube({
  puzzle = "3x3x3",
  setupAlg = "",
  alg = "",
  visualization = "3D",
  setupAnchor = "start",
  controlPanel = "bottom-row",
  background = "none",
  tempoScale = 1.5,
  className = "h-80 w-full",
  jumpToEnd = false,
  headerLeft,
  hideToolbar = false,
}: TwistyCubeProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<TwistyPlayerInstance | null>(null);
  const scrubberRef = useRef<HTMLInputElement>(null);
  const durationRef = useRef<number>(0);
  const mountedRef = useRef<boolean>(true);

  const [vizMode, setVizMode] = useState<"3D" | "2D" | "experimental-2D-LL">(visualization);
  const [speed, setSpeed] = useState<string>(() => closestSpeedValue(tempoScale));
  const [playing, setPlaying] = useState(false);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    setVizMode(visualization);
  }, [visualization]);

  useEffect(() => {
    setSpeed(closestSpeedValue(tempoScale));
  }, [tempoScale]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(document.fullscreenElement === rootRef.current);
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  useEffect(() => {
    let cancelled = false;

    loadTwistyModule().then(({ TwistyPlayer }) => {
      if (cancelled || !containerRef.current) return;

      let el = playerRef.current;
      if (!el) {
        el = new TwistyPlayer({
          puzzle: puzzle as never,
          visualization: vizMode as never,
          controlPanel: "none",
          background,
          experimentalSetupAnchor: setupAnchor,
          experimentalSetupAlg: setupAlg || "",
          alg,
          tempoScale: parseFloat(speed),
        }) as unknown as TwistyPlayerInstance;

        el.style.width = "100%";
        el.style.height = "100%";
        containerRef.current.innerHTML = "";
        containerRef.current.appendChild(el);
        playerRef.current = el;

        // Subscribe to timeline state without re-rendering on every frame
        try {
          el.experimentalModel?.coarseTimelineInfo?.addFreshListener((info) => {
            if (!mountedRef.current) return;
            setPlaying(Boolean(info.playing));
            setAtStart(Boolean(info.atStart));
            setAtEnd(Boolean(info.atEnd));
          });
          el.experimentalModel?.detailedTimelineInfo?.addFreshListener((info) => {
            if (!mountedRef.current || !scrubberRef.current) return;
            const end = Math.max(0, info.timeRange?.end ?? 0);
            const cur = Math.max(0, Math.min(end, info.timestamp ?? 0));
            durationRef.current = end;
            scrubberRef.current.max = String(end || 1);
            scrubberRef.current.value = String(cur);
          });
        } catch {
          // ignore if internal listeners unavailable
        }
      } else {
        el.puzzle = puzzle;
        el.visualization = vizMode;
        el.controlPanel = "none";
        el.background = background;
        el.experimentalSetupAnchor = setupAnchor;
        el.experimentalSetupAlg = setupAlg || "";
        el.alg = alg;
        el.tempoScale = parseFloat(speed);
      }

      if (jumpToEnd && typeof el.jumpToEnd === "function") {
        setTimeout(() => {
          if (cancelled) return;
          try {
            el?.jumpToEnd?.();
          } catch {
            // ignore
          }
        }, 60);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [puzzle, setupAlg, alg, vizMode, setupAnchor, background, speed, jumpToEnd]);

  // Clean up element ref on unmount so StrictMode / remounts start cleanly
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      playerRef.current = null;
      if (containerRef.current) {
        containerRef.current.innerHTML = "";
      }
    };
  }, []);

  const showControls = !hideToolbar && controlPanel !== "none";
  const hasAlg = Boolean(alg.trim());

  const handleTogglePlay = () => {
    const el = playerRef.current;
    if (!el || !hasAlg) return;
    if (el.controller?.togglePlay) {
      el.controller.togglePlay();
    } else if (playing) {
      el.pause?.();
    } else {
      el.play?.();
    }
  };

  const handleJumpStart = () => {
    const el = playerRef.current;
    if (!el) return;
    if (el.controller?.jumpToStart) el.controller.jumpToStart({ flash: false });
    else el.jumpToStart?.();
  };

  const handleJumpEnd = () => {
    const el = playerRef.current;
    if (!el) return;
    if (el.controller?.jumpToEnd) el.controller.jumpToEnd({ flash: false });
    else el.jumpToEnd?.();
  };

  const handleStep = (direction: 1 | -1) => {
    const el = playerRef.current;
    if (!el || !hasAlg) return;
    el.controller?.animationController?.play({
      direction,
      untilBoundary: "move",
    });
  };

  const handleScrub = (val: number) => {
    const el = playerRef.current;
    if (!el || !hasAlg) return;
    el.pause?.();
    try {
      el.experimentalModel?.timestampRequest?.set(val);
    } catch {
      // ignore
    }
  };

  const handleFullscreen = () => {
    if (!rootRef.current) return;
    if (document.fullscreenElement === rootRef.current) {
      void document.exitFullscreen?.();
    } else {
      void rootRef.current.requestFullscreen?.();
    }
  };

  return (
    <div
      ref={rootRef}
      className={`flex min-h-[300px] flex-col bg-zinc-950 ${isFullscreen ? "h-dvh w-screen p-4" : className}`}
    >
      {/* Top Bar: Label + 3D/2D Segmented Toggle + Speed Dropdown + Fullscreen */}
      {showControls && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 bg-zinc-900/70 px-3 py-1.5">
          <div className="flex min-w-0 items-center gap-2 text-xs font-medium text-zinc-400">
            {headerLeft ?? <span>Interactive Player</span>}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <div className="inline-flex rounded-lg border border-zinc-800 bg-zinc-950 p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setVizMode("3D")}
                aria-label="3D view"
                aria-pressed={vizMode !== "2D"}
                className={`rounded-md px-2 py-0.5 transition ${
                  vizMode !== "2D"
                    ? "bg-emerald-500 text-zinc-950"
                    : "text-zinc-400 hover:text-zinc-100"
                }`}
              >
                3D
              </button>
              <button
                type="button"
                onClick={() => setVizMode("2D")}
                aria-label="2D view"
                aria-pressed={vizMode === "2D"}
                className={`rounded-md px-2 py-0.5 transition ${
                  vizMode === "2D"
                    ? "bg-emerald-500 text-zinc-950"
                    : "text-zinc-400 hover:text-zinc-100"
                }`}
              >
                2D
              </button>
            </div>
            <ModernSelect
              ariaLabel="Playback speed"
              size="sm"
              className="w-20"
              value={speed}
              onChange={setSpeed}
              options={SPEED_OPTIONS}
            />
            <button
              type="button"
              onClick={handleFullscreen}
              title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
              aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-400 transition hover:border-zinc-700 hover:text-white"
            >
              {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      )}

      {/* 3D / 2D Stage with subtle ambient studio vignette */}
      <div className="relative min-h-[210px] flex-1 w-full bg-[radial-gradient(circle_at_50%_45%,rgba(16,185,129,0.08),transparent_68%)]">
        <div ref={containerRef} className="absolute inset-0" />
      </div>

      {/* Custom Recube Dark-Mode Scrubber & Playback Bar */}
      {showControls && (
        <div className="space-y-2 border-t border-zinc-800/80 bg-zinc-900/70 px-3 py-2">
          <input
            ref={scrubberRef}
            type="range"
            min={0}
            max={1}
            step={1}
            defaultValue={0}
            disabled={!hasAlg}
            aria-label="Timeline scrubber"
            onChange={(e) => handleScrub(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-zinc-800 accent-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
          />

          <div className="flex items-center justify-center gap-1.5">
            <button
              type="button"
              disabled={!hasAlg || atStart}
              onClick={handleJumpStart}
              title="Reset to start"
              aria-label="Reset to start"
              className="inline-flex h-7 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-200 transition hover:border-zinc-700 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={!hasAlg || atStart}
              onClick={() => handleStep(-1)}
              title="Step backward"
              aria-label="Step backward"
              className="inline-flex h-7 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-200 transition hover:border-zinc-700 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={!hasAlg}
              onClick={handleTogglePlay}
              title={playing ? "Pause" : "Play"}
              aria-label={playing ? "Pause" : "Play"}
              className="inline-flex h-7 items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 text-xs font-semibold text-zinc-950 shadow-sm shadow-emerald-500/20 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{playing ? "Pause" : "Play"}</span>
            </button>
            <button
              type="button"
              disabled={!hasAlg || atEnd}
              onClick={() => handleStep(1)}
              title="Step forward"
              aria-label="Step forward"
              className="inline-flex h-7 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-200 transition hover:border-zinc-700 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={!hasAlg || atEnd}
              onClick={handleJumpEnd}
              title="Jump to end"
              aria-label="Jump to end"
              className="inline-flex h-7 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-200 transition hover:border-zinc-700 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
