import { useEffect, useRef, useState } from "react";
import type { AlgPuzzleId } from "../../shared/cubing/algSets";
import { LastLayerDiagram } from "./LastLayerDiagram";

let twistyModPromise: Promise<typeof import("cubing/twisty")> | null = null;
function loadTwisty() {
  if (!twistyModPromise) {
    twistyModPromise = import("cubing/twisty");
  }
  return twistyModPromise;
}

interface PuzzlePreviewThumbProps {
  puzzle: AlgPuzzleId;
  alg: string;
  diagramMode: "OLL" | "PLL" | "FULL" | "F2L" | "NONE";
  className?: string;
}

/**
 * Unified colored puzzle preview thumbnail:
 * - 3x3x3: instant pure-SVG LastLayerDiagram (2D LL or isometric 3D F2L/ZBLS)
 * - 2x2x2, 4x4x4, Pyraminx, Skewb, Megaminx, Square-1:
 *   lazy-mounted pure-SVG TwistyPlayer (visualization="2D", 0 WebGL contexts!)
 */
export function PuzzlePreviewThumb({
  puzzle,
  alg,
  diagramMode,
  className = "h-full w-full",
}: PuzzlePreviewThumbProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const useInstant3x3 = puzzle === "3x3x3" && diagramMode !== "NONE";

  useEffect(() => {
    if (useInstant3x3) return;
    const node = hostRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { rootMargin: "120px" },
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [useInstant3x3]);

  useEffect(() => {
    if (useInstant3x3 || !visible || !hostRef.current) return;
    let cancelled = false;

    loadTwisty().then(({ TwistyPlayer }) => {
      if (cancelled || !hostRef.current) return;
      const el = new TwistyPlayer({
        puzzle: puzzle as never,
        alg,
        experimentalSetupAnchor: "end",
        visualization: "2D",
        controlPanel: "none",
        background: "none",
      });
      el.style.width = "100%";
      el.style.height = "100%";
      el.style.pointerEvents = "none";
      hostRef.current.innerHTML = "";
      hostRef.current.appendChild(el);
    });

    return () => {
      cancelled = true;
    };
  }, [useInstant3x3, visible, puzzle, alg]);

  if (useInstant3x3) {
    return <LastLayerDiagram alg={alg} mode={diagramMode} className={className} />;
  }

  return (
    <div ref={hostRef} className={`relative overflow-hidden ${className}`} aria-hidden="true" />
  );
}
