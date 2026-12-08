import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Dumbbell,
  Layers,
  Play,
  RotateCw,
  Sparkles,
} from "lucide-react";
import { TwistyCube } from "../components/TwistyCube";
import { LastLayerDiagram } from "../components/LastLayerDiagram";
import { getCasesBySet } from "../../shared/cubing/algSets";

type LearnTab = "notation" | "beginner" | "cfop";

interface NotationItem {
  move: string;
  label: string;
  desc: string;
  group: "Basic Faces" | "Modifiers" | "Wide & Slice" | "Rotations";
}

const NOTATION_ITEMS: NotationItem[] = [
  { move: "R", label: "Right", desc: "Turn the Right face 90° clockwise (as if looking at it).", group: "Basic Faces" },
  { move: "U", label: "Up", desc: "Turn the Top (Up) face 90° clockwise.", group: "Basic Faces" },
  { move: "F", label: "Front", desc: "Turn the Front face 90° clockwise.", group: "Basic Faces" },
  { move: "L", label: "Left", desc: "Turn the Left face 90° clockwise (towards you).", group: "Basic Faces" },
  { move: "D", label: "Down", desc: "Turn the Bottom (Down) face 90° clockwise.", group: "Basic Faces" },
  { move: "B", label: "Back", desc: "Turn the Back face 90° clockwise.", group: "Basic Faces" },

  { move: "R'", label: "Prime (CCW)", desc: "An apostrophe (') means counter-clockwise 90°.", group: "Modifiers" },
  { move: "U'", label: "Up Prime", desc: "Turn Top face 90° counter-clockwise.", group: "Modifiers" },
  { move: "R2", label: "Double Turn", desc: "A '2' means a 180° half-turn (direction doesn't matter).", group: "Modifiers" },
  { move: "U2", label: "Up Double", desc: "Turn Top face 180°.", group: "Modifiers" },

  { move: "r", label: "Wide Right (Rw)", desc: "Lowercase means turn two layers together (R + middle).", group: "Wide & Slice" },
  { move: "f", label: "Wide Front (Fw)", desc: "Turn the Front two layers together clockwise.", group: "Wide & Slice" },
  { move: "M'", label: "Middle Slice", desc: "Turn only the middle layer between L and R (M' goes up).", group: "Wide & Slice" },

  { move: "y", label: "Rotate y", desc: "Rotate the entire cube like a U turn (no layers scrambled).", group: "Rotations" },
  { move: "x", label: "Rotate x", desc: "Rotate the entire cube like an R turn.", group: "Rotations" },
  { move: "z", label: "Rotate z", desc: "Rotate the entire cube like an F turn.", group: "Rotations" },
];

interface BeginnerStep {
  number: number;
  title: string;
  goal: string;
  summary: string;
  tips: string[];
  demos: Array<{
    label: string;
    alg: string;
    setupAnchor?: "start" | "end";
    note: string;
  }>;
}

const BEGINNER_STEPS: BeginnerStep[] = [
  {
    number: 1,
    title: "The White Cross",
    goal: "Form a white plus (+) on the bottom with matching side centers.",
    summary:
      "Start by putting 4 white edges around the yellow center (the 'Daisy'), then match each edge's side color to its center and turn that face 180° (F2) down to the white center.",
    tips: [
      "Hold the white center on the bottom (D) and yellow on top (U) for the rest of the solve.",
      "Always check that the side colors of the 4 white edges match the Red, Blue, Orange, and Green centers.",
    ],
    demos: [
      {
        label: "Insert Front Edge",
        alg: "F2",
        setupAnchor: "end",
        note: "Once the side color matches the Front center, F2 drops the white edge into place.",
      },
      {
        label: "Flip Flipped Edge",
        alg: "F' U L' U'",
        setupAnchor: "end",
        note: "If a white edge is stuck flipped in the front, pop it out and align it cleanly.",
      },
    ],
  },
  {
    number: 2,
    title: "White Corners (First Layer)",
    goal: "Complete the entire white face and the bottom row of all 4 sides.",
    summary:
      "Find a corner piece with white in the top layer, place it directly above where it belongs (front-right), and repeat the 4-move 'Sexy Move' (R U R' U') until the white sticker faces down.",
    tips: [
      "The 4-move trigger R U R' U' is the most important muscle memory in cubing — it takes 1, 3, or 5 repetitions.",
      "If a white corner is stuck in the bottom layer in the wrong spot, do R U R' U' once to pop it up.",
    ],
    demos: [
      {
        label: "Right Trigger (1×)",
        alg: "R U R' U'",
        setupAnchor: "end",
        note: "White sticker facing right? One trigger inserts it directly.",
      },
      {
        label: "White Facing Up (3×)",
        alg: "R U R' U' R U R' U' R U R' U'",
        setupAnchor: "end",
        note: "White sticker facing up? Repeat the 4-move trigger 3 times.",
      },
    ],
  },
  {
    number: 3,
    title: "Second Layer Edges",
    goal: "Solve the 4 middle-layer edges (no yellow on these pieces).",
    summary:
      "Match a non-yellow top edge with its center to form an upside-down 'T'. Check whether it needs to go to the Right slot or the Left slot, then run the matching insert.",
    tips: [
      "Move the top edge AWAY from the slot it wants to enter first!",
      "If an edge is already in a middle slot but flipped or wrong, insert any yellow edge into that slot to pop it out.",
    ],
    demos: [
      {
        label: "Insert to Right Slot",
        alg: "U R U' R' U' F' U F",
        setupAnchor: "end",
        note: "Edge matches Front center and needs to go to the Front-Right slot.",
      },
      {
        label: "Insert to Left Slot",
        alg: "U' L' U L U F U' F'",
        setupAnchor: "end",
        note: "Edge matches Front center and needs to go to the Front-Left slot.",
      },
    ],
  },
  {
    number: 4,
    title: "Yellow Cross",
    goal: "Orient all 4 yellow edges on top to make a yellow cross.",
    summary:
      "Ignore the corners for now. Look only at the yellow center and 4 edges: you'll see a Dot, an L-shape (hold in back-left), or a horizontal Line. Run F R U R' U' F' until you get the cross.",
    tips: [
      "Dot → run once → L-shape → hold L in back-left → run once → Line → hold horizontal → run once → Cross!",
      "Shortcut: for the L-shape in front-right, wide f R U R' U' f' solves the cross in 1 step.",
    ],
    demos: [
      {
        label: "Line → Cross",
        alg: "F R U R' U' F'",
        setupAnchor: "end",
        note: "Hold the yellow bar horizontally left-to-right.",
      },
      {
        label: "L-Shape → Cross (Shortcut)",
        alg: "f R U R' U' f'",
        setupAnchor: "end",
        note: "Hold the L-shape in the front-right corner.",
      },
    ],
  },
  {
    number: 5,
    title: "Align Yellow Edges",
    goal: "Match all 4 top edge side colors with their center pieces.",
    summary:
      "Turn U until at least 2 top edges match their side centers. Hold one solved edge in the Back and one on the Right (if they are opposite, hold one in Front and one in Back), then execute Sune.",
    tips: [
      "Sune (R U R' U R U2 R' U) cycles 3 edges counter-clockwise while keeping the Back edge fixed.",
      "If opposite edges match, do Sune once, then rotate U to find two adjacent matching edges and do Sune again.",
    ],
    demos: [
      {
        label: "Sune Edge Cycle",
        alg: "R U R' U R U2 R' U",
        setupAnchor: "end",
        note: "Hold matching edges in Back and Right.",
      },
    ],
  },
  {
    number: 6,
    title: "Position Yellow Corners",
    goal: "Put all 4 yellow corners in their correct spots (even if twisted).",
    summary:
      "Look for a corner that already has the right 3 colors for its spot. Hold that corner in Front-Right and run Niklas (U R U' L' U R' U' L) until all 4 corners are in the right positions.",
    tips: [
      "Colors don't need to face the right way yet — just check that the corner belongs between those 3 centers.",
      "If NO corner is in the right spot, run the algorithm from any angle once and one will appear.",
    ],
    demos: [
      {
        label: "Niklas Corner Cycle",
        alg: "U R U' L' U R' U' L",
        setupAnchor: "end",
        note: "Keeps the Front-Right corner fixed and cycles the other three.",
      },
    ],
  },
  {
    number: 7,
    title: "Orient Final Corners (Finish!)",
    goal: "Twist the yellow corners so the entire cube is solved!",
    summary:
      "Flip the cube upside-down (Yellow on Bottom, White on Top). Put an unsolved yellow corner in Front-Right and repeat R U R' U' until yellow faces down. Then turn ONLY the bottom layer (D) to bring the next unsolved corner to Front-Right.",
    tips: [
      "CRITICAL: Never rotate the whole cube during Step 7 — only turn D to bring the next corner into Front-Right!",
      "Don't panic when the top looks scrambled halfway through — it magically fixes itself once the last corner twists in!",
    ],
    demos: [
      {
        label: "Twist 2 Corners (Sune Finish)",
        alg: "R U R' U' R U R' U' D R U R' U' R U R' U' R U R' U' R U R' U' D'",
        setupAnchor: "end",
        note: "Watch how twisting corners in Front-Right with D turns restores the entire cube.",
      },
    ],
  },
];

export function LearnPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = (searchParams.get("tab") as LearnTab) || "beginner";
  const [selectedMove, setSelectedMove] = useState<NotationItem>(NOTATION_ITEMS[0]);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [activeDemoIdx, setActiveDemoIdx] = useState(0);
  const [replayNonce, setReplayNonce] = useState(0);

  const twoLookOll = getCasesBySet("2look-oll");
  const twoLookPll = getCasesBySet("2look-pll");

  const setTab = (nextTab: LearnTab) => {
    const next = new URLSearchParams(searchParams);
    next.set("tab", nextTab);
    setSearchParams(next, { replace: true });
  };

  const currentStep = BEGINNER_STEPS[activeStepIdx] ?? BEGINNER_STEPS[0];
  const currentDemo = currentStep.demos[activeDemoIdx] ?? currentStep.demos[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
            <BookOpen className="h-3.5 w-3.5" />
            Interactive 3D Guide
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-white">
            Learn to Solve the Rubik&apos;s Cube
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Master cube notation, the 7-step Beginner Method, and transition into CFOP with interactive 3D animations.
          </p>
        </div>

        <Link
          to="/trainer"
          className="inline-flex items-center gap-2 self-start rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 sm:self-auto"
        >
          <Dumbbell className="h-4 w-4" />
          Open Alg Trainer
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-zinc-800 pb-3">
        {[
          { id: "notation" as const, label: "1. Cube Notation", icon: Compass },
          { id: "beginner" as const, label: "2. Beginner Method (7 Steps)", icon: BookOpen },
          { id: "cfop" as const, label: "3. Next Step: CFOP (F2L + 2-Look)", icon: Sparkles },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === id
                ? "bg-emerald-500 text-zinc-950"
                : "bg-zinc-900 text-zinc-300 ring-1 ring-zinc-800 hover:bg-zinc-800"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: CUBE NOTATION */}
      {tab === "notation" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            {(["Basic Faces", "Modifiers", "Wide & Slice", "Rotations"] as const).map((group) => (
              <section key={group} className="space-y-2.5">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">{group}</h2>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {NOTATION_ITEMS.filter((n) => n.group === group).map((item) => {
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
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-950 font-mono text-lg font-bold text-emerald-400 ring-1 ring-zinc-800">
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
              <div className="flex items-center justify-between">
                <div>
                  <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-300">
                    {selectedMove.group}
                  </span>
                  <h3 className="mt-1 text-xl font-bold text-white">
                    <span className="font-mono text-emerald-400">{selectedMove.move}</span> — {selectedMove.label}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setReplayNonce((n) => n + 1)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>

              <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
                <TwistyCube
                  key={`${selectedMove.move}-${replayNonce}`}
                  alg={selectedMove.move}
                  setupAnchor="start"
                  tempoScale={1.2}
                  className="h-72 w-full"
                />
              </div>

              <p className="text-sm leading-relaxed text-zinc-300">{selectedMove.desc}</p>

              <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3.5 text-xs text-zinc-400">
                <strong className="text-zinc-200">Pro Tip:</strong> Press the Play button (<Play className="inline h-3 w-3" />) on the cube player below to watch the turn in slow motion, or drag the 3D cube to rotate your view.
              </div>

              <button
                type="button"
                onClick={() => setTab("beginner")}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400"
              >
                Ready! Start Beginner Method
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: BEGINNER METHOD */}
      {tab === "beginner" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Step Sidebar */}
          <div className="space-y-2 lg:col-span-4">
            {BEGINNER_STEPS.map((step, idx) => {
              const active = idx === activeStepIdx;
              return (
                <button
                  key={step.number}
                  type="button"
                  onClick={() => {
                    setActiveStepIdx(idx);
                    setActiveDemoIdx(0);
                  }}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                    active
                      ? "border-emerald-500 bg-emerald-500/10"
                      : "border-zinc-800/80 bg-zinc-900/40 hover:border-zinc-700 hover:bg-zinc-900/70"
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      active ? "bg-emerald-500 text-zinc-950" : "bg-zinc-800 text-zinc-300"
                    }`}
                  >
                    {step.number}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white">{step.title}</div>
                    <div className="mt-0.5 line-clamp-2 text-xs text-zinc-400">{step.goal}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Step Detail + Live 3D Player */}
          <div className="space-y-5 lg:col-span-8">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-emerald-500/15 px-3 py-0.5 text-xs font-semibold text-emerald-300">
                  Step {currentStep.number} of {BEGINNER_STEPS.length}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={activeStepIdx === 0}
                    onClick={() => {
                      setActiveStepIdx((i) => Math.max(0, i - 1));
                      setActiveDemoIdx(0);
                    }}
                    className="rounded-lg border border-zinc-700 px-3 py-1 text-xs font-medium text-zinc-300 hover:bg-zinc-800 disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={activeStepIdx === BEGINNER_STEPS.length - 1}
                    onClick={() => {
                      setActiveStepIdx((i) => Math.min(BEGINNER_STEPS.length - 1, i + 1));
                      setActiveDemoIdx(0);
                    }}
                    className="rounded-lg bg-emerald-500 px-3 py-1 text-xs font-semibold text-zinc-950 hover:bg-emerald-400 disabled:opacity-40"
                  >
                    Next Step
                  </button>
                </div>
              </div>

              <h2 className="mt-3 text-xl font-bold text-white">{currentStep.title}</h2>
              <p className="mt-1 text-sm font-medium text-emerald-300">{currentStep.goal}</p>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">{currentStep.summary}</p>

              {/* Demo Selector + 3D Cube */}
              <div className="mt-5 space-y-3">
                <div className="flex flex-wrap gap-2">
                  {currentStep.demos.map((demo, idx) => (
                    <button
                      key={demo.label}
                      type="button"
                      onClick={() => setActiveDemoIdx(idx)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        idx === activeDemoIdx
                          ? "bg-emerald-500 text-zinc-950"
                          : "bg-zinc-950 text-zinc-300 ring-1 ring-zinc-800 hover:bg-zinc-800"
                      }`}
                    >
                      {demo.label}
                    </button>
                  ))}
                </div>

                <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
                  <TwistyCube
                    key={`${currentStep.number}-${activeDemoIdx}-${currentDemo.alg}`}
                    alg={currentDemo.alg}
                    setupAnchor={currentDemo.setupAnchor ?? "end"}
                    tempoScale={1.2}
                    className="h-72 w-full sm:h-80"
                  />
                </div>

                <div className="flex flex-col justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-950/70 p-3.5 sm:flex-row sm:items-center">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-zinc-500">Algorithm</div>
                    <code className="mt-0.5 block font-mono text-base font-bold text-emerald-400">
                      {currentDemo.alg}
                    </code>
                  </div>
                  <p className="text-xs text-zinc-400 sm:max-w-xs sm:text-right">{currentDemo.note}</p>
                </div>
              </div>

              {/* Tips */}
              <div className="mt-5 space-y-2 rounded-xl border border-zinc-800/80 bg-zinc-950/50 p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Key Tips</h3>
                <ul className="space-y-1.5 text-xs leading-relaxed text-zinc-300">
                  {currentStep.tips.map((tip) => (
                    <li key={tip} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {activeStepIdx === BEGINNER_STEPS.length - 1 && (
              <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-semibold text-white">Solved your first cube? Ready to get faster!</h3>
                  <p className="text-xs text-zinc-300">
                    Move on to Intuitive F2L and 2-Look OLL / PLL to break under 30 seconds.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTab("cfop")}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-emerald-400"
                >
                  Explore CFOP
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: TRANSITION TO CFOP */}
      {tab === "cfop" && (
        <div className="space-y-8">
          {/* Intro to F2L */}
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <span className="rounded bg-sky-500/15 px-2 py-0.5 text-xs font-semibold text-sky-300">
                  CFOP Step 1 &amp; 2
                </span>
                <h2 className="mt-1 text-xl font-bold text-white">Intuitive F2L (First Two Layers)</h2>
                <p className="mt-1 text-sm text-zinc-400">
                  Instead of solving White Corners and Second Layer separately, pair each corner with its matching edge in the top layer and insert them together!
                </p>
              </div>
              <Link
                to="/trainer?set=f2l"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-zinc-800 px-3.5 py-2 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30 hover:bg-zinc-700"
              >
                <Dumbbell className="h-3.5 w-3.5" />
                Practice 41 F2L Cases
              </Link>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              {[
                {
                  title: "1. Basic Split Pair",
                  alg: "R U R'",
                  desc: "Corner and edge have different colors on top and pair up as you lift R.",
                },
                {
                  title: "2. Connected Pair Insert",
                  alg: "U R U' R'",
                  desc: "Corner and edge are already joined side-by-side — swing over and drop in.",
                },
                {
                  title: "3. White Sticker on Top",
                  alg: "R U2 R' U' R U R'",
                  desc: "Match the edge to its center, hide the edge, swing the corner on top of it, and insert!",
                },
              ].map((card) => (
                <div key={card.title} className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4">
                  <div className="text-sm font-semibold text-white">{card.title}</div>
                  <div className="my-2 overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950">
                    <TwistyCube
                      alg={card.alg}
                      setupAnchor="end"
                      tempoScale={1.2}
                      className="h-44 w-full"
                    />
                  </div>
                  <code className="font-mono text-xs font-bold text-emerald-400">{card.alg}</code>
                  <p className="mt-1 text-xs text-zinc-400">{card.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 2-Look OLL */}
          <section className="space-y-4">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                  <Layers className="h-5 w-5 text-amber-400" />
                  2-Look OLL (10 Algorithms)
                </h2>
                <p className="text-xs text-zinc-400">
                  Solve the entire yellow top face in 2 quick looks: Edges first (3 cases), then Corners (7 cases).
                </p>
              </div>
              <Link
                to="/trainer?set=2look-oll"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-400"
              >
                <Dumbbell className="h-3.5 w-3.5" />
                Train 2-Look OLL
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {twoLookOll.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center gap-3.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-3.5"
                >
                  <div className="h-16 w-16 shrink-0 rounded-lg border border-zinc-800 bg-zinc-950 p-1">
                    <LastLayerDiagram alg={c.algs[0]} mode="OLL" className="h-full w-full" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                      {c.group}
                    </div>
                    <div className="truncate text-sm font-semibold text-white">{c.name}</div>
                    <code className="mt-1 block truncate font-mono text-xs text-emerald-400">
                      {c.algs[0]}
                    </code>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 2-Look PLL */}
          <section className="space-y-4">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                  <Layers className="h-5 w-5 text-emerald-400" />
                  2-Look PLL (6 Algorithms)
                </h2>
                <p className="text-xs text-zinc-400">
                  Permute all last-layer corners first (2 cases), then cycle the remaining edges (4 cases).
                </p>
              </div>
              <Link
                to="/trainer?set=2look-pll"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-400"
              >
                <Dumbbell className="h-3.5 w-3.5" />
                Train 2-Look PLL
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {twoLookPll.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center gap-3.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-3.5"
                >
                  <div className="h-16 w-16 shrink-0 rounded-lg border border-zinc-800 bg-zinc-950 p-1">
                    <LastLayerDiagram alg={c.algs[0]} mode="PLL" className="h-full w-full" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                      {c.group}
                    </div>
                    <div className="truncate text-sm font-semibold text-white">{c.name}</div>
                    <code className="mt-1 block truncate font-mono text-xs text-emerald-400">
                      {c.algs[0]}
                    </code>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
