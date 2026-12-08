import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight, BookOpen, Dumbbell, Play, RotateCw } from "lucide-react";
import { TwistyCube } from "../components/TwistyCube";
import { PageHeader, PillTabs } from "../components/ui";

type PuzzleId = "3x3x3" | "2x2x2" | "4x4x4" | "5x5x5" | "pyraminx" | "skewb" | "megaminx" | "square1";

interface NotationItem {
  move: string;
  label: string;
  desc: string;
  group: string;
}

interface PuzzleNotationGuide {
  id: PuzzleId;
  name: string;
  iconClass: string;
  subtitle: string;
  items: NotationItem[];
}

const PUZZLE_GUIDES: PuzzleNotationGuide[] = [
  {
    id: "3x3x3",
    name: "3x3x3",
    iconClass: "event-333",
    subtitle: "Standard WCA 3x3 face turns, modifiers, wide/slice moves, and whole-cube rotations.",
    items: [
      { move: "R", label: "Right", desc: "Turn the Right face 90° clockwise (as if looking directly at it).", group: "Basic Faces" },
      { move: "U", label: "Up", desc: "Turn the Top (Up) face 90° clockwise.", group: "Basic Faces" },
      { move: "F", label: "Front", desc: "Turn the Front face 90° clockwise.", group: "Basic Faces" },
      { move: "L", label: "Left", desc: "Turn the Left face 90° clockwise (towards you).", group: "Basic Faces" },
      { move: "D", label: "Down", desc: "Turn the Bottom (Down) face 90° clockwise.", group: "Basic Faces" },
      { move: "B", label: "Back", desc: "Turn the Back face 90° clockwise.", group: "Basic Faces" },

      { move: "R'", label: "Prime (CCW)", desc: "An apostrophe (') means 90° counter-clockwise.", group: "Modifiers" },
      { move: "U'", label: "Up Prime", desc: "Turn the Top face 90° counter-clockwise.", group: "Modifiers" },
      { move: "R2", label: "Double Turn", desc: "A '2' means a 180° half-turn.", group: "Modifiers" },
      { move: "U2", label: "Up Double", desc: "Turn the Top face 180°.", group: "Modifiers" },

      { move: "r", label: "Wide Right (Rw)", desc: "Lowercase (or Rw) turns the outer 2 layers together.", group: "Wide & Slice" },
      { move: "f", label: "Wide Front (Fw)", desc: "Turn the Front 2 layers together clockwise.", group: "Wide & Slice" },
      { move: "u", label: "Wide Up (Uw)", desc: "Turn the Top 2 layers together clockwise.", group: "Wide & Slice" },
      { move: "M'", label: "M Slice", desc: "Middle layer between L and R (M follows L; M' pushes up).", group: "Wide & Slice" },
      { move: "E", label: "E Slice", desc: "Equatorial middle layer between U and D (follows D).", group: "Wide & Slice" },
      { move: "S", label: "S Slice", desc: "Standing middle layer between F and B (follows F).", group: "Wide & Slice" },

      { move: "x", label: "Rotate x", desc: "Rotate the entire cube on the R axis (same direction as R).", group: "Cube Rotations" },
      { move: "y", label: "Rotate y", desc: "Rotate the entire cube on the U axis (same direction as U).", group: "Cube Rotations" },
      { move: "z", label: "Rotate z", desc: "Rotate the entire cube on the F axis (same direction as F).", group: "Cube Rotations" },
    ],
  },
  {
    id: "2x2x2",
    name: "2x2x2",
    iconClass: "event-222",
    subtitle: "2x2 uses the same outer face moves and rotations as 3x3 (mostly R, U, and F).",
    items: [
      { move: "R", label: "Right", desc: "Turn the Right face 90° clockwise.", group: "Basic Faces" },
      { move: "U", label: "Up", desc: "Turn the Top face 90° clockwise.", group: "Basic Faces" },
      { move: "F", label: "Front", desc: "Turn the Front face 90° clockwise.", group: "Basic Faces" },
      { move: "R'", label: "Right Prime", desc: "Turn the Right face 90° counter-clockwise.", group: "Modifiers" },
      { move: "U'", label: "Up Prime", desc: "Turn the Top face 90° counter-clockwise.", group: "Modifiers" },
      { move: "F'", label: "Front Prime", desc: "Turn the Front face 90° counter-clockwise.", group: "Modifiers" },
      { move: "R2", label: "Right Double", desc: "Turn the Right face 180°.", group: "Modifiers" },
      { move: "U2", label: "Up Double", desc: "Turn the Top face 180°.", group: "Modifiers" },
      { move: "x", label: "Rotate x", desc: "Rotate the entire 2x2 like an R move.", group: "Cube Rotations" },
      { move: "y", label: "Rotate y", desc: "Rotate the entire 2x2 like a U move.", group: "Cube Rotations" },
      { move: "z", label: "Rotate z", desc: "Rotate the entire 2x2 like an F move.", group: "Cube Rotations" },
    ],
  },
  {
    id: "4x4x4",
    name: "4x4x4",
    iconClass: "event-444",
    subtitle: "Big-cube WCA notation: outer faces, 2-layer wide moves (Rw), and inner single slices (2R).",
    items: [
      { move: "R", label: "Outer Right", desc: "Turn only the outermost Right layer 90° clockwise.", group: "Outer Faces" },
      { move: "U", label: "Outer Up", desc: "Turn only the outermost Top layer 90° clockwise.", group: "Outer Faces" },
      { move: "F", label: "Outer Front", desc: "Turn only the outermost Front layer 90° clockwise.", group: "Outer Faces" },

      { move: "Rw", label: "Wide Right (2 layers)", desc: "Turn the 2 rightmost layers together 90° clockwise.", group: "Wide (2-Layer)" },
      { move: "Rw'", label: "Wide Right Prime", desc: "Turn the 2 rightmost layers 90° counter-clockwise.", group: "Wide (2-Layer)" },
      { move: "Rw2", label: "Wide Right Double", desc: "Turn the 2 rightmost layers 180°.", group: "Wide (2-Layer)" },
      { move: "Uw", label: "Wide Up (2 layers)", desc: "Turn the top 2 layers together (used in edge pairing).", group: "Wide (2-Layer)" },
      { move: "Fw", label: "Wide Front (2 layers)", desc: "Turn the front 2 layers together clockwise.", group: "Wide (2-Layer)" },
      { move: "Lw", label: "Wide Left (2 layers)", desc: "Turn the 2 leftmost layers together clockwise.", group: "Wide (2-Layer)" },

      { move: "2R", label: "Inner Right Slice", desc: "Turn ONLY the 2nd slice from the right (used in parity algs).", group: "Inner Slices" },
      { move: "2R2", label: "Inner Right Double", desc: "Turn only the inner right slice 180° (PLL parity trigger).", group: "Inner Slices" },
      { move: "2U", label: "Inner Up Slice", desc: "Turn only the 2nd slice from the top.", group: "Inner Slices" },

      { move: "x", label: "Rotate x", desc: "Rotate the whole 4x4 cube like R.", group: "Cube Rotations" },
      { move: "y", label: "Rotate y", desc: "Rotate the whole 4x4 cube like U.", group: "Cube Rotations" },
      { move: "z", label: "Rotate z", desc: "Rotate the whole 4x4 cube like F.", group: "Cube Rotations" },
    ],
  },
  {
    id: "5x5x5",
    name: "5x5x5",
    iconClass: "event-555",
    subtitle: "5x5 extends big-cube notation with 3-layer wide moves (3Rw, 3Uw, 3Fw).",
    items: [
      { move: "R", label: "Outer Right", desc: "Turn only the outermost Right layer.", group: "Outer Faces" },
      { move: "U", label: "Outer Up", desc: "Turn only the outermost Top layer.", group: "Outer Faces" },
      { move: "Rw", label: "2-Layer Right", desc: "Turn the 2 rightmost layers together.", group: "2-Layer Wide" },
      { move: "Uw", label: "2-Layer Up", desc: "Turn the 2 top layers together.", group: "2-Layer Wide" },
      { move: "Fw", label: "2-Layer Front", desc: "Turn the 2 front layers together.", group: "2-Layer Wide" },
      { move: "3Rw", label: "3-Layer Right", desc: "Turn the 3 rightmost layers together (past the center).", group: "3-Layer Wide" },
      { move: "3Uw", label: "3-Layer Up", desc: "Turn the 3 top layers together.", group: "3-Layer Wide" },
      { move: "3Fw", label: "3-Layer Front", desc: "Turn the 3 front layers together.", group: "3-Layer Wide" },
      { move: "x", label: "Rotate x", desc: "Rotate the entire 5x5 cube on the R axis.", group: "Cube Rotations" },
      { move: "y", label: "Rotate y", desc: "Rotate the entire 5x5 cube on the U axis.", group: "Cube Rotations" },
    ],
  },
  {
    id: "pyraminx",
    name: "Pyraminx",
    iconClass: "event-pyram",
    subtitle: "Uppercase letters turn the main corner layers (120°); lowercase letters turn only the small tips.",
    items: [
      { move: "R", label: "Right Layer", desc: "Turn the Right vertex + layer 120° clockwise.", group: "Main Layers" },
      { move: "R'", label: "Right Prime", desc: "Turn the Right layer 120° counter-clockwise.", group: "Main Layers" },
      { move: "L", label: "Left Layer", desc: "Turn the Left vertex + layer 120° clockwise.", group: "Main Layers" },
      { move: "L'", label: "Left Prime", desc: "Turn the Left layer 120° counter-clockwise.", group: "Main Layers" },
      { move: "U", label: "Up Layer", desc: "Turn the Top vertex + layer 120° clockwise.", group: "Main Layers" },
      { move: "U'", label: "Up Prime", desc: "Turn the Top layer 120° counter-clockwise.", group: "Main Layers" },
      { move: "B", label: "Back Layer", desc: "Turn the Back vertex + layer 120° clockwise.", group: "Main Layers" },
      { move: "B'", label: "Back Prime", desc: "Turn the Back layer 120° counter-clockwise.", group: "Main Layers" },

      { move: "r", label: "Right Tip", desc: "Turn only the small Right tip 120° clockwise.", group: "Tips" },
      { move: "l", label: "Left Tip", desc: "Turn only the small Left tip 120° clockwise.", group: "Tips" },
      { move: "u", label: "Up Tip", desc: "Turn only the small Top tip 120° clockwise.", group: "Tips" },
      { move: "b", label: "Back Tip", desc: "Turn only the small Back tip 120° clockwise.", group: "Tips" },
    ],
  },
  {
    id: "skewb",
    name: "Skewb",
    iconClass: "event-skewb",
    subtitle: "WCA FCN (Fixed Corner Notation) turns 120° around the R, L, U, and B corners.",
    items: [
      { move: "R", label: "Right Corner", desc: "Turn the bottom-right-back corner axis 120° clockwise.", group: "Corner Turns" },
      { move: "R'", label: "Right Prime", desc: "Turn the R corner axis 120° counter-clockwise.", group: "Corner Turns" },
      { move: "L", label: "Left Corner", desc: "Turn the bottom-left-front corner axis 120° clockwise.", group: "Corner Turns" },
      { move: "L'", label: "Left Prime", desc: "Turn the L corner axis 120° counter-clockwise.", group: "Corner Turns" },
      { move: "U", label: "Up Corner", desc: "Turn the top-back-left corner axis 120° clockwise.", group: "Corner Turns" },
      { move: "U'", label: "Up Prime", desc: "Turn the U corner axis 120° counter-clockwise.", group: "Corner Turns" },
      { move: "B", label: "Back Corner", desc: "Turn the back-bottom-left corner axis 120° clockwise.", group: "Corner Turns" },
      { move: "B'", label: "Back Prime", desc: "Turn the B corner axis 120° counter-clockwise.", group: "Corner Turns" },
      { move: "y", label: "Rotate y", desc: "Rotate the whole Skewb horizontally.", group: "Cube Rotations" },
      { move: "x", label: "Rotate x", desc: "Tilt the whole Skewb up.", group: "Cube Rotations" },
    ],
  },
  {
    id: "megaminx",
    name: "Megaminx",
    iconClass: "event-minx",
    subtitle: "WCA Pochmann scramble notation (R++, D++, U) plus standard face turns (72° per turn).",
    items: [
      { move: "R++", label: "Pochmann R++", desc: "Turn the right side of the Megaminx 144° clockwise (2 steps).", group: "WCA Scramble" },
      { move: "R--", label: "Pochmann R--", desc: "Turn the right side 144° counter-clockwise (2 steps).", group: "WCA Scramble" },
      { move: "D++", label: "Pochmann D++", desc: "Turn the bottom side 144° clockwise (2 steps).", group: "WCA Scramble" },
      { move: "D--", label: "Pochmann D--", desc: "Turn the bottom side 144° counter-clockwise (2 steps).", group: "WCA Scramble" },
      { move: "U", label: "Up (72° CW)", desc: "Turn the Top pentagon face 72° clockwise.", group: "Face Turns" },
      { move: "U'", label: "Up Prime (72° CCW)", desc: "Turn the Top pentagon face 72° counter-clockwise.", group: "Face Turns" },
      { move: "R", label: "Right Face", desc: "Turn the Front-Right face 72° clockwise.", group: "Face Turns" },
      { move: "R'", label: "Right Prime", desc: "Turn the Front-Right face 72° counter-clockwise.", group: "Face Turns" },
      { move: "F", label: "Front Face", desc: "Turn the Front face 72° clockwise.", group: "Face Turns" },
      { move: "F'", label: "Front Prime", desc: "Turn the Front face 72° counter-clockwise.", group: "Face Turns" },
    ],
  },
  {
    id: "square1",
    name: "Square-1",
    iconClass: "event-sq1",
    subtitle: "(Top, Bottom) turns in 30° increments (edge = 1, corner = 2), followed by / to slice the right half 180°.",
    items: [
      { move: "/", label: "Slice (/)", desc: "Rotate the entire right half of the Square-1 by 180°.", group: "Core Moves" },
      { move: "(1, 0) /", label: "Top +30° then Slice", desc: "Turn Top layer 30° clockwise (1 edge), then slice.", group: "Top Layer" },
      { move: "(-1, 0) /", label: "Top -30° then Slice", desc: "Turn Top layer 30° counter-clockwise, then slice.", group: "Top Layer" },
      { move: "(3, 0) /", label: "Top +90° then Slice", desc: "Turn Top layer 90° clockwise (1 corner + 1 edge), then slice.", group: "Top Layer" },
      { move: "(6, 0) /", label: "Top 180° then Slice", desc: "Turn Top layer 180°, then slice.", group: "Top Layer" },
      { move: "(0, 1) /", label: "Bottom +30° then Slice", desc: "Turn Bottom layer 30° clockwise, then slice.", group: "Bottom Layer" },
      { move: "(0, -1) /", label: "Bottom -30° then Slice", desc: "Turn Bottom layer 30° counter-clockwise, then slice.", group: "Bottom Layer" },
      { move: "(0, 3) /", label: "Bottom +90° then Slice", desc: "Turn Bottom layer 90° clockwise, then slice.", group: "Bottom Layer" },
      { move: "(3, -3) /", label: "Both Layers + Slice", desc: "Turn Top +90° and Bottom -90° simultaneously, then slice.", group: "Combined" },
    ],
  },
];

export function LearnPage() {
  const [puzzleId, setPuzzleId] = useState<PuzzleId>("3x3x3");
  const guide = PUZZLE_GUIDES.find((g) => g.id === puzzleId) ?? PUZZLE_GUIDES[0];
  const [selectedMove, setSelectedMove] = useState<NotationItem>(guide.items[0]);
  const [replayNonce, setReplayNonce] = useState(0);

  const handlePuzzleChange = (nextId: PuzzleId) => {
    setPuzzleId(nextId);
    const nextGuide = PUZZLE_GUIDES.find((g) => g.id === nextId) ?? PUZZLE_GUIDES[0];
    setSelectedMove(nextGuide.items[0]);
    setReplayNonce((n) => n + 1);
  };

  const groups = Array.from(new Set(guide.items.map((i) => i.group)));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={
          <>
            <BookOpen className="h-3.5 w-3.5" />
            Interactive 3D Notation Guide
          </>
        }
        title="Cube Notation & Rotations"
        subtitle="Click any move or rotation across WCA puzzles to watch it animate in interactive 3D."
        action={
          <Link
            to="/trainer"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400"
          >
            <Dumbbell className="h-4 w-4" />
            Open Alg Trainer
            <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />

      {/* Puzzle Selector */}
      <div className="border-b border-zinc-800 pb-3">
        <PillTabs<PuzzleId>
          variant="compact"
          activeId={puzzleId}
          onChange={handlePuzzleChange}
          items={PUZZLE_GUIDES.map((g) => ({
            id: g.id,
            label: g.name,
            icon: <span className={`cubing-icon ${g.iconClass} text-sm`} aria-hidden="true" />,
          }))}
        />
      </div>

      <p className="text-sm text-zinc-400">{guide.subtitle}</p>

      {/* Notation Grid + Live 3D Player */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          {groups.map((group) => (
            <section key={group} className="space-y-2.5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">{group}</h2>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {guide.items
                  .filter((n) => n.group === group)
                  .map((item) => {
                    const active = selectedMove.move === item.move;
                    return (
                      <button
                        key={item.move}
                        type="button"
                        onClick={() => {
                          setSelectedMove(item);
                          setReplayNonce((n) => n + 1);
                        }}
                        className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                          active
                            ? "border-emerald-500 bg-emerald-500/10"
                            : "border-zinc-800 bg-zinc-900/50 hover:border-zinc-700 hover:bg-zinc-900"
                        }`}
                      >
                        <span className="flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-950 px-2 font-mono text-sm font-bold text-emerald-400 ring-1 ring-zinc-800">
                          {item.move}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-white">{item.label}</div>
                          <div className="text-[11px] text-zinc-500">Click to preview</div>
                        </div>
                      </button>
                    );
                  })}
              </div>
            </section>
          ))}
        </div>

        <div className="lg:col-span-5">
          <div className="sticky top-20 space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-300">
                  {guide.name} · {selectedMove.group}
                </span>
                <h3 className="mt-1 text-xl font-bold text-white">
                  <span className="font-mono text-emerald-400">{selectedMove.move}</span> — {selectedMove.label}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReplayNonce((n) => n + 1)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
              >
                <RotateCw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>

            <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
              <TwistyCube
                key={`${guide.id}-${selectedMove.move}-${replayNonce}`}
                puzzle={guide.id}
                alg={selectedMove.move}
                setupAnchor="start"
                tempoScale={1.1}
                className="h-72 w-full"
              />
            </div>

            <p className="text-sm leading-relaxed text-zinc-300">{selectedMove.desc}</p>

            <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3.5 text-xs text-zinc-400">
              <strong className="text-zinc-200">Tip:</strong> Press Play (
              <Play className="inline h-3 w-3" />) on the 3D player to animate the move, or drag the puzzle to inspect it from any angle.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
