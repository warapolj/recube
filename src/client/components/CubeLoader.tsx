interface CubeLoaderProps {
  label?: string;
  size?: "sm" | "md";
  className?: string;
}

const C = {
  Y: "#facc15", // Yellow (U)
  W: "#f4f4f5", // White (D)
  G: "#10b981", // Green (F)
  B: "#3b82f6", // Blue (B)
  R: "#ef4444", // Red (R)
  O: "#f97316", // Orange (L)
};

function SideStrip({ colors, transform }: { colors: [string, string, string]; transform: string }) {
  return (
    <div className="rubik-face" style={{ transform }}>
      {colors.map((bg, i) => (
        <span key={i} className="rubik-sticker" style={{ backgroundColor: bg }} />
      ))}
    </div>
  );
}

function CapGrid({ colors, transform }: { colors: string[]; transform: string }) {
  return (
    <div className="rubik-face-cap" style={{ transform }}>
      {colors.map((bg, i) => (
        <span key={i} className="rubik-sticker" style={{ backgroundColor: bg }} />
      ))}
    </div>
  );
}

export function CubeLoader({ label = "Loading...", size = "md", className = "py-14" }: CubeLoaderProps) {
  const half = 23; // half of 46px
  const capOffset = 7.5; // half of 15px layer height

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-4 ${className}`}
    >
      <div className="relative flex items-center justify-center">
        {/* Subtle emerald ambient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-16 w-16 rounded-full bg-emerald-500/20 blur-xl"
        />
        <div className={`rubik-scene ${size === "sm" ? "rubik-scene-sm" : ""}`}>
          <div className="rubik-cube">
            {/* TOP LAYER (U) */}
            <div className="rubik-layer rubik-layer-top">
              <CapGrid
                colors={[C.Y, C.Y, C.G, C.Y, C.Y, C.Y, C.O, C.Y, C.Y]}
                transform={`rotateX(90deg) translateZ(${capOffset}px)`}
              />
              <SideStrip colors={[C.G, C.G, C.R]} transform={`translateZ(${half}px)`} />
              <SideStrip colors={[C.R, C.R, C.B]} transform={`rotateY(90deg) translateZ(${half}px)`} />
              <SideStrip colors={[C.B, C.B, C.O]} transform={`rotateY(180deg) translateZ(${half}px)`} />
              <SideStrip colors={[C.O, C.O, C.G]} transform={`rotateY(-90deg) translateZ(${half}px)`} />
            </div>

            {/* MIDDLE LAYER (E) */}
            <div className="rubik-layer rubik-layer-mid">
              <SideStrip colors={[C.G, C.G, C.G]} transform={`translateZ(${half}px)`} />
              <SideStrip colors={[C.R, C.R, C.R]} transform={`rotateY(90deg) translateZ(${half}px)`} />
              <SideStrip colors={[C.B, C.B, C.B]} transform={`rotateY(180deg) translateZ(${half}px)`} />
              <SideStrip colors={[C.O, C.O, C.O]} transform={`rotateY(-90deg) translateZ(${half}px)`} />
            </div>

            {/* BOTTOM LAYER (D) */}
            <div className="rubik-layer rubik-layer-bot">
              <CapGrid
                colors={[C.W, C.W, C.W, C.W, C.W, C.W, C.W, C.W, C.W]}
                transform={`rotateX(-90deg) translateZ(${capOffset}px)`}
              />
              <SideStrip colors={[C.O, C.G, C.G]} transform={`translateZ(${half}px)`} />
              <SideStrip colors={[C.G, C.R, C.R]} transform={`rotateY(90deg) translateZ(${half}px)`} />
              <SideStrip colors={[C.R, C.B, C.B]} transform={`rotateY(180deg) translateZ(${half}px)`} />
              <SideStrip colors={[C.B, C.O, C.O]} transform={`rotateY(-90deg) translateZ(${half}px)`} />
            </div>
          </div>
        </div>
      </div>

      {label && (
        <span className="text-xs font-medium tracking-wide text-zinc-400">
          {label}
        </span>
      )}
    </div>
  );
}
