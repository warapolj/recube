import { useMemo } from "react";
import { Cube3x3, invertAlg } from "../../shared/cubing/cube3x3";

interface LastLayerDiagramProps {
  alg: string;
  mode?: "OLL" | "PLL" | "FULL" | "F2L";
  className?: string;
}

// Standard WCA color scheme (Yellow on U: U=Yellow, R=Red, F=Blue, D=White, L=Orange, B=Green)
const FACE_COLORS: Record<number, string> = {
  0: "#facc15", // U - Yellow
  1: "#ef4444", // R - Red
  2: "#3b82f6", // F - Blue
  3: "#f4f4f5", // D - White
  4: "#f97316", // L - Orange
  5: "#22c55e", // B - Green
};

const MUTED_COLOR = "#3f3f46"; // zinc-700 for non-U stickers in OLL mode

function polyPoints(pts: Array<[number, number]>): string {
  return pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
}

function IsometricF2LCube({
  stickers,
  alg,
  className,
}: {
  stickers: ArrayLike<number>;
  alg: string;
  className: string;
}) {
  const colorOf = (idx: number) => FACE_COLORS[stickers[idx]] ?? MUTED_COLOR;

  // Isometric projection centered in 100x100 viewBox:
  // U face: origin (50, 6), +col = (+13, +7.5), +row = (-13, +7.5)
  const uPt = (r: number, c: number): [number, number] => [
    50 + c * 13 - r * 13,
    6 + c * 7.5 + r * 7.5,
  ];
  // F face: origin (11, 28.5), +col = (+13, +7.5), +row = (0, +14.5)
  const fPt = (r: number, c: number): [number, number] => [
    11 + c * 13,
    28.5 + c * 7.5 + r * 14.5,
  ];
  // R face: origin (50, 51), +col = (+13, -7.5), +row = (0, +14.5)
  const rPt = (r: number, c: number): [number, number] => [
    50 + c * 13,
    51 - c * 7.5 + r * 14.5,
  ];

  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label={`3D cube diagram for ${alg}`}>
      {/* U face (indices 0..8) */}
      {[0, 1, 2].flatMap((r) =>
        [0, 1, 2].map((c) => (
          <polygon
            key={`u-${r}-${c}`}
            points={polyPoints([uPt(r, c), uPt(r, c + 1), uPt(r + 1, c + 1), uPt(r + 1, c)])}
            fill={colorOf(r * 3 + c)}
            stroke="#18181b"
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
        )),
      )}

      {/* F face (indices 18..26) */}
      {[0, 1, 2].flatMap((r) =>
        [0, 1, 2].map((c) => (
          <polygon
            key={`f-${r}-${c}`}
            points={polyPoints([fPt(r, c), fPt(r, c + 1), fPt(r + 1, c + 1), fPt(r + 1, c)])}
            fill={colorOf(18 + r * 3 + c)}
            stroke="#18181b"
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
        )),
      )}

      {/* R face (indices 9..17) */}
      {[0, 1, 2].flatMap((r) =>
        [0, 1, 2].map((c) => (
          <polygon
            key={`r-${r}-${c}`}
            points={polyPoints([rPt(r, c), rPt(r, c + 1), rPt(r + 1, c + 1), rPt(r + 1, c)])}
            fill={colorOf(9 + r * 3 + c)}
            stroke="#18181b"
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
        )),
      )}
    </svg>
  );
}

export function LastLayerDiagram({ alg, mode = "FULL", className = "h-20 w-20" }: LastLayerDiagramProps) {
  const stickers = useMemo(() => {
    const cube = new Cube3x3();
    if (alg.trim()) {
      cube.applyAlg(invertAlg(alg));
    }
    return cube.stickers;
  }, [alg]);

  if (mode === "F2L") {
    return <IsometricF2LCube stickers={stickers} alg={alg} className={className} />;
  }

  const uColor = stickers[4];
  const colorOf = (idx: number) => {
    const val = stickers[idx];
    if (mode === "OLL") {
      return val === uColor ? FACE_COLORS[0] : MUTED_COLOR;
    }
    return FACE_COLORS[val] ?? MUTED_COLOR;
  };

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
