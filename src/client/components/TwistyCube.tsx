import { type ReactNode, useEffect, useRef, useState } from "react";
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
  experimentalModel?: {
    twistySceneModel?: {
      colorSchemeRequest?: {
        set: (scheme: "auto" | "light" | "dark") => void;
      };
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
  /** Hide the top toolbar (2D/3D toggle + speed dropdown) if needed */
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

// Cache the actual import Promise (NOT a boolean) so React StrictMode double-mounts
// always await full custom-element registration before creating TwistyPlayer.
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
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<TwistyPlayerInstance | null>(null);

  const [vizMode, setVizMode] = useState<"3D" | "2D" | "experimental-2D-LL">(visualization);
  const [speed, setSpeed] = useState<string>(() => closestSpeedValue(tempoScale));

  useEffect(() => {
    setVizMode(visualization);
  }, [visualization]);

  useEffect(() => {
    setSpeed(closestSpeedValue(tempoScale));
  }, [tempoScale]);

  useEffect(() => {
    let cancelled = false;

    loadTwistyModule().then(({ TwistyPlayer }) => {
      if (cancelled || !containerRef.current) return;

      let el = playerRef.current;
      if (!el) {
        el = new TwistyPlayer({
          puzzle: puzzle as never,
          visualization: vizMode as never,
          controlPanel,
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
        try {
          el.experimentalModel?.twistySceneModel?.colorSchemeRequest?.set("dark");
        } catch {
          // ignore if cubing internals change
        }
      } else {
        el.puzzle = puzzle;
        el.visualization = vizMode;
        el.controlPanel = controlPanel;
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
  }, [puzzle, setupAlg, alg, vizMode, setupAnchor, controlPanel, background, speed, jumpToEnd]);

  // Clean up element ref on unmount so StrictMode / remounts start cleanly
  useEffect(() => {
    return () => {
      playerRef.current = null;
      if (containerRef.current) {
        containerRef.current.innerHTML = "";
      }
    };
  }, []);

  const showToolbar = !hideToolbar && controlPanel !== "none";

  return (
    <div className={`flex min-h-[300px] flex-col ${className}`}>
      {showToolbar && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 bg-zinc-900/60 px-3 py-1.5">
          <div className="flex min-w-0 items-center gap-2 text-xs font-medium text-zinc-400">
            {headerLeft ?? <span>Interactive Player</span>}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setVizMode((m) => (m === "3D" ? "2D" : "3D"))}
              aria-label="Toggle 2D or 3D view"
              className="rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-xs font-semibold text-zinc-200 transition hover:bg-zinc-800"
            >
              {vizMode === "2D" ? "2D" : "3D"}
            </button>
            <ModernSelect
              ariaLabel="Playback speed"
              size="sm"
              className="w-20"
              value={speed}
              onChange={setSpeed}
              options={SPEED_OPTIONS}
            />
          </div>
        </div>
      )}

      {/* Explicit positioned box gives twisty-player a definite height (required by its contain: size CSS) */}
      <div className="relative min-h-[256px] flex-1 w-full">
        <div ref={containerRef} className="absolute inset-0" />
      </div>
    </div>
  );
}
