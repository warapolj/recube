import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import {
  invertMovesNxN,
  parseMovesNxN,
  simulateNxNStickers,
} from "../../shared/cubing/moveParserNxN";
import type { ModernCube3DHandle } from "./ModernCube3D";

export interface ModernCube2DProps {
  /** Cube order N for an NxNxN puzzle (2..7, default 3) */
  size?: number;
  setupAlg?: string;
  alg?: string;
  setupAnchor?: "start" | "end";
  tempoScale?: number;
  jumpToEnd?: boolean;
  onTimelineChange?: (info: {
    playing: boolean;
    atStart: boolean;
    atEnd: boolean;
    current: number;
    duration: number;
  }) => void;
}

// Identical rich matte-satin speedcube palette as ModernCube3D
// Face order: 0=U, 1=R, 2=F, 3=D, 4=L, 5=B
const STICKER_HEX: Record<number, string> = {
  0: "#f1f5f9", // U: Crisp Pure White
  1: "#d91c1c", // R: Saturated Crimson Red
  2: "#00b84c", // F: Vivid Emerald Green
  3: "#f5c400", // D: Rich Speedcube Yellow
  4: "#ff5e00", // L: Bright Speedcube Orange
  5: "#0052e0", // B: Deep Cobalt Blue
};

// Standard unfolded NxN net positions (grid col, grid row)
const NET_FACES: Array<{ faceIdx: number; label: string; col: number; row: number }> = [
  { faceIdx: 0, label: "U", col: 1, row: 0 },
  { faceIdx: 4, label: "L", col: 0, row: 1 },
  { faceIdx: 2, label: "F", col: 1, row: 1 },
  { faceIdx: 1, label: "R", col: 2, row: 1 },
  { faceIdx: 5, label: "B", col: 3, row: 1 },
  { faceIdx: 3, label: "D", col: 1, row: 2 },
];

const FACE_SIZE = 104;
const PAD = 6;
const FACE_GAP = 10;
const SVG_W = FACE_SIZE * 4 + FACE_GAP * 3 + 24; // 470
const SVG_H = FACE_SIZE * 3 + FACE_GAP * 2 + 24; // 356

export const ModernCube2D = forwardRef<ModernCube3DHandle, ModernCube2DProps>(function ModernCube2D(
  {
    size = 3,
    setupAlg = "",
    alg = "",
    setupAnchor = "start",
    tempoScale = 1.5,
    jumpToEnd = false,
    onTimelineChange,
  },
  ref,
) {
  const n = Math.max(2, Math.min(7, Math.floor(size)));
  const onTimelineChangeRef = useRef(onTimelineChange);
  onTimelineChangeRef.current = onTimelineChange;

  const tempoScaleRef = useRef(tempoScale);
  tempoScaleRef.current = tempoScale;

  const { setupMoves, algMoves } = useMemo(() => {
    const parsedSetup = parseMovesNxN(setupAlg, n);
    const parsedAlg = parseMovesNxN(alg, n);
    if (setupAnchor === "end") {
      return {
        setupMoves: [...parsedSetup, ...invertMovesNxN(parsedAlg)],
        algMoves: parsedAlg,
      };
    }
    return {
      setupMoves: parsedSetup,
      algMoves: parsedAlg,
    };
  }, [setupAlg, alg, setupAnchor, n]);

  const algMovesRef = useRef(algMoves);
  algMovesRef.current = algMoves;

  const [stepIdx, setStepIdx] = useState<number>(() => (jumpToEnd ? algMoves.length : 0));
  const [zoom, setZoom] = useState<number>(1);

  const stateRef = useRef({
    progress: jumpToEnd ? algMoves.length : 0,
    playing: false,
    playDir: 1 as 1 | -1,
  });

  const emitTimeline = () => {
    const st = stateRef.current;
    const dur = algMovesRef.current.length;
    onTimelineChangeRef.current?.({
      playing: st.playing,
      atStart: st.progress <= 0.0001,
      atEnd: dur === 0 || st.progress >= dur - 0.0001,
      current: Math.round(st.progress * 1000),
      duration: dur * 1000,
    });
  };

  useEffect(() => {
    const st = stateRef.current;
    st.playing = false;
    st.progress = jumpToEnd ? algMoves.length : 0;
    setStepIdx(jumpToEnd ? algMoves.length : 0);
    emitTimeline();
  }, [setupMoves, algMoves, jumpToEnd, n]);

  useImperativeHandle(
    ref,
    () => ({
      play() {
        const st = stateRef.current;
        const dur = algMovesRef.current.length;
        if (dur === 0) return;
        if (st.progress >= dur - 0.0001) {
          st.progress = 0;
          setStepIdx(0);
        }
        st.playDir = 1;
        st.playing = true;
        emitTimeline();
      },
      pause() {
        const st = stateRef.current;
        st.playing = false;
        emitTimeline();
      },
      togglePlay() {
        const st = stateRef.current;
        if (st.playing) {
          st.playing = false;
          emitTimeline();
        } else {
          const dur = algMovesRef.current.length;
          if (dur === 0) return;
          if (st.progress >= dur - 0.0001) {
            st.progress = 0;
            setStepIdx(0);
          }
          st.playDir = 1;
          st.playing = true;
          emitTimeline();
        }
      },
      jumpToStart() {
        const st = stateRef.current;
        st.playing = false;
        st.progress = 0;
        setStepIdx(0);
        emitTimeline();
      },
      jumpToEnd() {
        const st = stateRef.current;
        const dur = algMovesRef.current.length;
        st.playing = false;
        st.progress = dur;
        setStepIdx(dur);
        emitTimeline();
      },
      step(direction: 1 | -1) {
        const st = stateRef.current;
        const dur = algMovesRef.current.length;
        if (dur === 0) return;
        const next =
          direction === 1
            ? Math.min(dur, Math.floor(st.progress + 0.0001) + 1)
            : Math.max(0, Math.ceil(st.progress - 0.0001) - 1);
        st.playing = false;
        st.progress = next;
        setStepIdx(next);
        emitTimeline();
      },
      seek(timelineMs: number) {
        const st = stateRef.current;
        const dur = algMovesRef.current.length;
        st.playing = false;
        const next = Math.max(0, Math.min(dur, timelineMs / 1000));
        st.progress = next;
        setStepIdx(Math.round(next));
        emitTimeline();
      },
      zoomBy(delta: number) {
        setZoom((z) => Math.max(0.65, Math.min(1.65, z - delta * 0.12)));
      },
      resetCamera() {
        setZoom(1);
      },
    }),
    [],
  );

  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let lastStep = -1;
    let lastEmitTs = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dtSec = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;

      const st = stateRef.current;
      const dur = algMovesRef.current.length;
      if (!st.playing || dur === 0) return;

      st.progress += dtSec * 2.4 * Math.max(0.25, tempoScaleRef.current) * st.playDir;

      let stopped = false;
      if (st.progress >= dur) {
        st.progress = dur;
        st.playing = false;
        stopped = true;
      } else if (st.progress <= 0) {
        st.progress = 0;
        st.playing = false;
        stopped = true;
      }

      const discrete = Math.min(dur, Math.max(0, Math.round(st.progress)));
      if (discrete !== lastStep) {
        lastStep = discrete;
        setStepIdx(discrete);
      }

      if (stopped || now - lastEmitTs > 40) {
        lastEmitTs = now;
        emitTimeline();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const stickers = useMemo(() => {
    const limit = Math.min(stepIdx, algMoves.length);
    return simulateNxNStickers(n, [...setupMoves, ...algMoves.slice(0, limit)]);
  }, [n, setupMoves, algMoves, stepIdx]);

  const gap = n <= 3 ? 4 : n <= 5 ? 3 : 2;
  const tileSize = (FACE_SIZE - PAD * 2 - gap * (n - 1)) / n;
  const tileRadius = Math.max(2.5, Math.min(8, tileSize * 0.22));
  const faceArea = n * n;

  return (
    <div
      data-modern-cube-2d={`${n}x${n}x${n}`}
      onWheel={(e) => {
        e.preventDefault();
        setZoom((z) => Math.max(0.65, Math.min(1.65, z - Math.sign(e.deltaY) * 0.1)));
      }}
      onDoubleClick={() => setZoom(1)}
      className="flex h-full w-full items-center justify-center overflow-hidden p-3 select-none"
    >
      <svg
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        role="img"
        aria-label={`2D ${n}x${n} cube net`}
        style={{ transform: `scale(${zoom})`, transition: "transform 160ms ease-out" }}
        className="max-h-full max-w-full drop-shadow-[0_10px_24px_rgba(0,0,0,0.45)]"
      >
        <defs>
          <linearGradient id="recube-2d-satin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.16" />
            <stop offset="45%" stopColor="#ffffff" stopOpacity="0.02" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.14" />
          </linearGradient>
        </defs>

        {NET_FACES.map(({ faceIdx, label, col, row }) => {
          const fx = 12 + col * (FACE_SIZE + FACE_GAP);
          const fy = 12 + row * (FACE_SIZE + FACE_GAP);
          return (
            <g key={label} transform={`translate(${fx}, ${fy})`}>
              <rect
                x={0}
                y={0}
                width={FACE_SIZE}
                height={FACE_SIZE}
                rx={11}
                fill="#111318"
                stroke="#27272a"
                strokeWidth={1.25}
              />
              {Array.from({ length: faceArea }).map((_, idx) => {
                const r = Math.floor(idx / n);
                const c = idx % n;
                const tx = PAD + c * (tileSize + gap);
                const ty = PAD + r * (tileSize + gap);
                const colorIdx = stickers[faceIdx * faceArea + idx];
                const fill = STICKER_HEX[colorIdx] ?? "#3f3f46";
                return (
                  <g key={idx}>
                    <rect
                      x={tx}
                      y={ty}
                      width={tileSize}
                      height={tileSize}
                      rx={tileRadius}
                      fill={fill}
                    />
                    <rect
                      x={tx}
                      y={ty}
                      width={tileSize}
                      height={tileSize}
                      rx={tileRadius}
                      fill="url(#recube-2d-satin)"
                    />
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
    </div>
  );
});
