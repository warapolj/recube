import { useMemo } from "react";
import { Cube3x3, invertAlg } from "../../shared/cubing/cube3x3";

interface LastLayerDiagramProps {
  alg: string;
  mode?: "OLL" | "PLL" | "FULL";
  className?: string;
}

// Standard WCA color scheme (Yellow on U for LL recognition: U=Yellow, R=Red, F=Blue, D=White, L=Orange, B=Green)
// Wait: Cube3x3 has 0=U, 1=R, 2=F, 3=D, 4=L, 5=B.
// With standard Yellow-top LL view:
const FACE_COLORS: Record<number, string> = {
  0: "#facc15", // U - Yellow
  1: "#ef4444", // R - Red
  2: "#3b82f6", // F - Blue
  3: "#f4f4f5", // D - White
  4: "#f97316", // L - Orange
  5: "#22c55e", // B - Green
};

const MUTED_COLOR = "#3f3f46"; // zinc-700 for non-U stickers in OLL mode

export function LastLayerDiagram({ alg, mode = "FULL", className = "h-20 w-20" }: LastLayerDiagramProps) {
  const stickers = useMemo(() => {
    const cube = new Cube3x3();
    if (alg.trim()) {
      cube.applyAlg(invertAlg(alg));
    }
    return cube.stickers;
  }, [alg]);

  const uColor = stickers[4];
  const colorOf = (idx: number) => {
    const val = stickers[idx];
    if (mode === "OLL") {
      return val === uColor ? FACE_COLORS[0] : MUTED_COLOR;
    }
    return FACE_COLORS[val] ?? MUTED_COLOR;
  };

  // Layout inside 100x100 viewBox:
  // Center 3x3 grid: x=14..86, y=14..86 (each cell 22x22, gap 2)
  // Top (B): indices 47, 46, 45 (left to right when looking at U face from above)
  // Bottom (F): indices 18, 19, 20 (left to right)
  // Left (L): indices 36, 37, 38 (top to bottom)
  // Right (R): indices 11, 10, 9 (top to bottom)
  const cellCoords = [14, 39, 64];
  const cellSize = 22;
  const barThickness = 7;

  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label={`Last layer diagram for ${alg}`}>
      {/* B side bars (top) */}
      {[47, 46, 45].map((idx, i) => (
        <rect
          key={`b-${idx}`}
          x={cellCoords[i]}
          y={4}
          width={cellSize}
          height={barThickness}
          rx={2}
          fill={colorOf(idx)}
        />
      ))}

      {/* F side bars (bottom) */}
      {[18, 19, 20].map((idx, i) => (
        <rect
          key={`f-${idx}`}
          x={cellCoords[i]}
          y={89}
          width={cellSize}
          height={barThickness}
          rx={2}
          fill={colorOf(idx)}
        />
      ))}

      {/* L side bars (left) */}
      {[36, 37, 38].map((idx, i) => (
        <rect
          key={`l-${idx}`}
          x={4}
          y={cellCoords[i]}
          width={barThickness}
          height={cellSize}
          rx={2}
          fill={colorOf(idx)}
        />
      ))}

      {/* R side bars (right) */}
      {[11, 10, 9].map((idx, i) => (
        <rect
          key={`r-${idx}`}
          x={89}
          y={cellCoords[i]}
          width={barThickness}
          height={cellSize}
          rx={2}
          fill={colorOf(idx)}
        />
      ))}

      {/* U face 3x3 grid */}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
        const row = Math.floor(i / 3);
        const col = i % 3;
        return (
          <rect
            key={`u-${i}`}
            x={cellCoords[col]}
            y={cellCoords[row]}
            width={cellSize}
            height={cellSize}
            rx={3.5}
            fill={colorOf(i)}
            stroke="#18181b"
            strokeWidth={1.5}
          />
        );
      })}
    </svg>
  );
}
