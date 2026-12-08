import { useEffect, useRef } from "react";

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
  const playerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    ensureTwistyLoaded().then(() => {
      if (cancelled || !containerRef.current) return;

      let el = playerRef.current as (HTMLElement & { jumpToEnd?: () => void }) | null;
      if (!el) {
        el = document.createElement("twisty-player") as unknown as HTMLElement & { jumpToEnd?: () => void };
        el.style.width = "100%";
        el.style.height = "100%";
        containerRef.current.innerHTML = "";
        containerRef.current.appendChild(el);
        playerRef.current = el;
      }

      el.setAttribute("puzzle", puzzle);
      el.setAttribute("visualization", visualization);
      el.setAttribute("control-panel", controlPanel);
      el.setAttribute("background", background);
      el.setAttribute("experimental-setup-anchor", setupAnchor);
      el.setAttribute("tempo-scale", String(tempoScale));
      if (setupAlg) {
        el.setAttribute("experimental-setup-alg", setupAlg);
      } else {
        el.removeAttribute("experimental-setup-alg");
      }
      el.setAttribute("alg", alg);

      if (jumpToEnd && typeof el.jumpToEnd === "function") {
        setTimeout(() => {
          try {
            (el as unknown as { jumpToEnd: () => void }).jumpToEnd();
          } catch {
            // ignore
          }
        }, 50);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [puzzle, setupAlg, alg, visualization, setupAnchor, controlPanel, background, tempoScale, jumpToEnd]);

  return <div ref={containerRef} className={className} />;
}
