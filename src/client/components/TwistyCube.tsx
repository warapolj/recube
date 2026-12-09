import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import * as THREE from "three";
import { ModernSelect } from "./ModernSelect";
import { ModernCube3D, type ModernCube3DHandle } from "./ModernCube3D";
import { ModernCube2D } from "./ModernCube2D";
import { puzzleToCubeSize } from "../../shared/cubing/moveParserNxN";

interface TwistyPlayerInstance extends HTMLElement {
  puzzle: string;
  alg: string;
  experimentalSetupAlg: string;
  experimentalSetupAnchor: "start" | "end";
  visualization: "3D" | "2D" | "experimental-2D-LL";
  controlPanel: "bottom-row" | "none";
  background: "checkered" | "none";
  hintFacelets: "floating" | "none" | "auto";
  tempoScale: number;
  jumpToStart?: () => void;
  jumpToEnd?: () => void;
  play?: () => void;
  pause?: () => void;
  togglePlay?: (play?: boolean) => void;
  experimentalCurrentThreeJSPuzzleObject?: () => Promise<THREE.Object3D>;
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

// One-time WebGL support detection (so non-WebGL test environments fall back cleanly)
let webglSupportedCache: boolean | null = null;
function isWebGLSupported(): boolean {
  if (webglSupportedCache !== null) return webglSupportedCache;
  if (typeof document === "undefined") {
    webglSupportedCache = false;
    return false;
  }
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    webglSupportedCache = Boolean(gl);
  } catch {
    webglSupportedCache = false;
  }
  return webglSupportedCache;
}

// Map cubing.js's harsh primary RGB hex colors to our modern matte-satin speedcube palette
function remapModernSpeedcubeColor(hex: number): number {
  const r = (hex >> 16) & 255;
  const g = (hex >> 8) & 255;
  const b = hex & 255;
  // White
  if (r > 235 && g > 235 && b > 235) return 0xf1f5f9;
  // Yellow
  if (r > 220 && g > 200 && b < 80) return 0xf5c400;
  // Red
  if (r > 200 && g < 60 && b < 60) return 0xd91c1c;
  // Orange
  if (r > 210 && g >= 80 && g < 180 && b < 60) return 0xff5e00;
  // Green
  if (r < 70 && g > 170 && b < 90) return 0x00b84c;
  // Blue
  if (r < 60 && g < 100 && b > 180) return 0x0052e0;
  // Black / Core
  if (r < 25 && g < 25 && b < 25) return 0x161922;
  return hex;
}

/**
 * Refine non-3x3 cubing.js 3D puzzles by remapping harsh neon MeshBasicMaterial colors
 * in-place to our modern speedcube palette (never swapping to lit MeshStandardMaterial,
 * because cubing.js scenes don't carry studio lights and lit materials render black).
 */
async function enhanceTwisty3DAppearance(el: TwistyPlayerInstance) {
  if (typeof el.experimentalCurrentThreeJSPuzzleObject !== "function") return;
  try {
    const puzzleObj = await el.experimentalCurrentThreeJSPuzzleObject();
    if (!puzzleObj) return;

    const remapMat = (mat: THREE.Material) => {
      const basic = mat as THREE.MeshBasicMaterial;
      if (!basic.color) return;
      const origHex = basic.color.getHex();
      const mapped = remapModernSpeedcubeColor(origHex);
      if (mapped !== origHex) {
        basic.color.setHex(mapped);
        basic.needsUpdate = true;
      }
    };

    puzzleObj.traverse((node) => {
      const mesh = node as THREE.Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach(remapMat);
      } else {
        remapMat(mesh.material);
      }
    });
  } catch {
    // Graceful no-op if puzzle isn't 3D or unmounted mid-load
  }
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
  const modernRef = useRef<ModernCube3DHandle | null>(null);
  const scrubberRef = useRef<HTMLInputElement>(null);
  const durationRef = useRef<number>(0);
  const mountedRef = useRef<boolean>(true);

  const [vizMode, setVizMode] = useState<"3D" | "2D" | "experimental-2D-LL">(visualization);
  const [speed, setSpeed] = useState<string>(() => closestSpeedValue(tempoScale));
  const [playing, setPlaying] = useState(false);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const cubeSize = puzzleToCubeSize(puzzle);
  const useModern3D = cubeSize !== null && vizMode === "3D" && isWebGLSupported();
  const useModern2D = cubeSize !== null && vizMode === "2D";
  const useModernPlayer = useModern3D || useModern2D;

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

  // Mount / update cubing.js TwistyPlayer when NOT using our custom ModernCube3D / ModernCube2D
  useEffect(() => {
    if (useModernPlayer) {
      playerRef.current = null;
      if (containerRef.current) containerRef.current.innerHTML = "";
      return;
    }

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
          hintFacelets: "none",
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
        el.hintFacelets = "none";
        el.experimentalSetupAnchor = setupAnchor;
        el.experimentalSetupAlg = setupAlg || "";
        el.alg = alg;
        el.tempoScale = parseFloat(speed);
      }

      if (vizMode === "3D") {
        void enhanceTwisty3DAppearance(el);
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
  }, [useModernPlayer, puzzle, setupAlg, alg, vizMode, setupAnchor, background, speed, jumpToEnd]);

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

  const handleModernTimeline = useCallback(
    (info: { playing: boolean; atStart: boolean; atEnd: boolean; current: number; duration: number }) => {
      setPlaying(info.playing);
      setAtStart(info.atStart);
      setAtEnd(info.atEnd);
      durationRef.current = info.duration;
      if (scrubberRef.current) {
        scrubberRef.current.max = String(info.duration || 1);
        scrubberRef.current.value = String(info.current);
      }
    },
    [],
  );

  const showControls = !hideToolbar && controlPanel !== "none";
  const hasAlg = Boolean(alg.trim());

  const handleTogglePlay = () => {
    if (!hasAlg) return;
    if (useModernPlayer) {
      modernRef.current?.togglePlay();
      return;
    }
    const el = playerRef.current;
    if (!el) return;
    if (el.controller?.togglePlay) {
      el.controller.togglePlay();
    } else if (playing) {
      el.pause?.();
    } else {
      el.play?.();
    }
  };

  const handleJumpStart = () => {
    if (useModernPlayer) {
      modernRef.current?.jumpToStart();
      return;
    }
    const el = playerRef.current;
    if (!el) return;
    if (el.controller?.jumpToStart) el.controller.jumpToStart({ flash: false });
    else el.jumpToStart?.();
  };

  const handleResetCube = () => {
    handleJumpStart();
    if (useModernPlayer) {
      modernRef.current?.resetCamera();
    }
  };

  const handleJumpEnd = () => {
    if (useModernPlayer) {
      modernRef.current?.jumpToEnd();
      return;
    }
    const el = playerRef.current;
    if (!el) return;
    if (el.controller?.jumpToEnd) el.controller.jumpToEnd({ flash: false });
    else el.jumpToEnd?.();
  };

  const handleStep = (direction: 1 | -1) => {
    if (!hasAlg) return;
    if (useModernPlayer) {
      modernRef.current?.step(direction);
      return;
    }
    const el = playerRef.current;
    if (!el) return;
    el.controller?.animationController?.play({
      direction,
      untilBoundary: "move",
    });
  };

  const handleScrub = (val: number) => {
    if (!hasAlg) return;
    if (useModernPlayer) {
      modernRef.current?.seek(val);
      return;
    }
    const el = playerRef.current;
    if (!el) return;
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
      <div className="relative min-h-[210px] flex-1 w-full overflow-hidden bg-[radial-gradient(circle_at_50%_45%,rgba(16,185,129,0.09),transparent_68%)]">
        {useModernPlayer && cubeSize !== null ? (
          <div key={useModern3D ? `modern-3d-${cubeSize}` : `modern-2d-${cubeSize}`} className="absolute inset-0">
            {useModern3D ? (
              <ModernCube3D
                ref={modernRef}
                size={cubeSize}
                setupAlg={setupAlg}
                alg={alg}
                setupAnchor={setupAnchor}
                tempoScale={parseFloat(speed)}
                jumpToEnd={jumpToEnd}
                onTimelineChange={handleModernTimeline}
              />
            ) : (
              <ModernCube2D
                ref={modernRef}
                size={cubeSize}
                setupAlg={setupAlg}
                alg={alg}
                setupAnchor={setupAnchor}
                tempoScale={parseFloat(speed)}
                jumpToEnd={jumpToEnd}
                onTimelineChange={handleModernTimeline}
              />
            )}
            {showControls && (
              <div className="pointer-events-auto absolute bottom-2.5 right-2.5 flex items-center gap-1 rounded-lg border border-zinc-800/90 bg-zinc-950/80 p-0.5 backdrop-blur-xs">
                <button
                  type="button"
                  onClick={() => modernRef.current?.zoomBy(1.1)}
                  title="Zoom out"
                  aria-label="Zoom out"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => modernRef.current?.zoomBy(-1.1)}
                  title="Zoom in"
                  aria-label="Zoom in"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => modernRef.current?.resetCamera()}
                  title="Reset view"
                  aria-label="Reset view"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        ) : (
          <div key="twisty-fallback-stage" ref={containerRef} className="absolute inset-0" />
        )}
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

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <button
              type="button"
              disabled={!hasAlg || atStart}
              onClick={handleResetCube}
              title="Reset cube to initial state"
              aria-label="Reset cube"
              className={`inline-flex h-7 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-35 ${
                !atStart
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                  : "border-zinc-800 bg-zinc-950 text-zinc-400"
              }`}
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              disabled={!hasAlg || atStart}
              onClick={handleJumpStart}
              title="Jump to start"
              aria-label="Reset to start"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-200 transition hover:border-zinc-700 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={!hasAlg || atStart}
              onClick={() => handleStep(-1)}
              title="Step backward"
              aria-label="Step backward"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-200 transition hover:border-zinc-700 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={!hasAlg}
              onClick={handleTogglePlay}
              title={playing ? "Pause" : atEnd ? "Replay" : "Play"}
              aria-label={playing ? "Pause" : "Play"}
              className="inline-flex h-7 items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 text-xs font-semibold text-zinc-950 shadow-sm shadow-emerald-500/20 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{playing ? "Pause" : atEnd ? "Replay" : "Play"}</span>
            </button>
            <button
              type="button"
              disabled={!hasAlg || atEnd}
              onClick={() => handleStep(1)}
              title="Step forward"
              aria-label="Step forward"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-200 transition hover:border-zinc-700 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={!hasAlg || atEnd}
              onClick={handleJumpEnd}
              title="Jump to end"
              aria-label="Jump to end"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-200 transition hover:border-zinc-700 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
