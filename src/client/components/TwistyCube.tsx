import { useEffect, useRef, useState } from "react";
import { Pause, Play, SkipBack, SkipForward } from "lucide-react";

interface TwistyPlayerElement extends HTMLElement {
  play?: () => void;
  pause?: () => void;
  togglePlay?: (play?: boolean) => void;
  jumpToStart?: () => void;
  jumpToEnd?: () => void;
  experimentalModel?: {
    playingInfo?: {
      addFreshListener: (cb: (info: { playing: boolean }) => void) => void;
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
}

const SPEED_OPTIONS = [0.5, 1, 1.5, 2, 3];

let twistyLoaded = false;
async function ensureTwistyLoaded() {
  if (!twistyLoaded) {
    twistyLoaded = true;
    await import("cubing/twisty");
  }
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
}: TwistyCubeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<TwistyPlayerElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(tempoScale);

  useEffect(() => {
    setSpeed(tempoScale);
  }, [tempoScale]);

  useEffect(() => {
    let cancelled = false;
    ensureTwistyLoaded().then(() => {
      if (cancelled || !containerRef.current) return;

      let el = playerRef.current;
      if (!el) {
        el = document.createElement("twisty-player") as unknown as TwistyPlayerElement;
        el.style.width = "100%";
        el.style.height = "100%";
        containerRef.current.innerHTML = "";
        containerRef.current.appendChild(el);
        playerRef.current = el;

        try {
          el.experimentalModel?.playingInfo?.addFreshListener((info) => {
            if (!cancelled) setPlaying(Boolean(info?.playing));
          });
        } catch {
          // ignore if model listener unavailable
        }
      }

      el.setAttribute("puzzle", puzzle);
      el.setAttribute("visualization", visualization);
      // Always hide cubing.js shadow-DOM bar; we render a consistent dark-mode toolbar below
      el.setAttribute("control-panel", "none");
      el.setAttribute("background", background);
      el.setAttribute("experimental-setup-anchor", setupAnchor);
      el.setAttribute("tempo-scale", String(speed));
      if (setupAlg) {
        el.setAttribute("experimental-setup-alg", setupAlg);
      } else {
        el.removeAttribute("experimental-setup-alg");
      }
      el.setAttribute("alg", alg);

      if (jumpToEnd && typeof el.jumpToEnd === "function") {
        setTimeout(() => {
          try {
            el?.jumpToEnd?.();
          } catch {
            // ignore
          }
        }, 50);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [puzzle, setupAlg, alg, visualization, setupAnchor, background, speed, jumpToEnd]);

  const hasAnimatableAlg = Boolean(alg.trim());
  const showBar = controlPanel !== "none" && visualization === "3D";

  const handleTogglePlay = () => {
    const el = playerRef.current;
    if (!el) return;
    if (playing) {
      el.pause?.();
    } else {
      el.play?.();
    }
  };

  const handleJumpStart = () => {
    const el = playerRef.current;
    el?.pause?.();
    el?.jumpToStart?.();
  };

  const handleJumpEnd = () => {
    const el = playerRef.current;
    el?.pause?.();
    el?.jumpToEnd?.();
  };

  const cycleSpeed = () => {
    const idx = SPEED_OPTIONS.findIndex((s) => Math.abs(s - speed) < 0.05);
    const next = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    setSpeed(next);
  };

  return (
    <div className={`flex flex-col ${className}`}>
      <div ref={containerRef} className="min-h-0 flex-1 w-full" />
      {showBar && (
        <div className="flex items-center justify-between gap-2 border-t border-zinc-800/80 bg-zinc-900/70 px-3 py-1.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={!hasAnimatableAlg}
              onClick={handleJumpStart}
              title="Reset to start"
              aria-label="Reset to start"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-700/80 bg-zinc-950 text-zinc-300 transition hover:bg-zinc-800 hover:text-white disabled:opacity-40"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={!hasAnimatableAlg}
              onClick={handleTogglePlay}
              title={playing ? "Pause" : "Play"}
              aria-label={playing ? "Pause" : "Play"}
              className="inline-flex h-7 items-center gap-1.5 rounded-lg bg-emerald-500 px-3 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-40"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{playing ? "Pause" : "Play"}</span>
            </button>
            <button
              type="button"
              disabled={!hasAnimatableAlg}
              onClick={handleJumpEnd}
              title="Jump to end"
              aria-label="Jump to end"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-700/80 bg-zinc-950 text-zinc-300 transition hover:bg-zinc-800 hover:text-white disabled:opacity-40"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            disabled={!hasAnimatableAlg}
            onClick={cycleSpeed}
            title="Change playback speed"
            className="rounded-lg border border-zinc-700/80 bg-zinc-950 px-2 py-1 font-mono text-[11px] font-semibold text-zinc-300 transition hover:bg-zinc-800 hover:text-white disabled:opacity-40"
          >
            {speed}×
          </button>
        </div>
      )}
    </div>
  );
}
