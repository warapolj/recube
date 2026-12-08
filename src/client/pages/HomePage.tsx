import { Link } from "react-router";
import {
  ArrowRight,
  BookOpen,
  Box,
  CheckCircle2,
  Dumbbell,
  GitCompareArrows,
  Globe,
  Layers,
  ShieldCheck,
  Trophy,
  Zap,
} from "lucide-react";
import { TwistyCube } from "../components/TwistyCube";
import { RecubeShowcaseReel } from "../components/RecubeShowcaseReel";

const FEATURES = [
  {
    title: "Multi-Puzzle Algorithm Library",
    badge: "1,500+ Cases",
    desc: "Browse complete algorithm sets for 3x3 (OLL, PLL, F2L, COLL, CMLL, WV, SV, ELL, ZBLS, ZBLL), 2x2 (Ortega, CLL, EG), 4x4 Parity, Pyraminx, Skewb, Megaminx, and Square-1 — plus real algorithms extracted from pro competition solves.",
    to: "/algs",
    cta: "Explore Algorithms",
    icon: Layers,
    accent: "text-emerald-400 bg-emerald-500/10 border-emerald-500/25",
  },
  {
    title: "Interactive Alg Trainer & Quiz",
    badge: "Timer + Stats",
    desc: "Drill any subset with randomized setup scrambles and pre-AUF, time executions with a Spacebar/touch hold-to-start timer, track Ao5 and slowest cases, test recognition speed in Quiz mode, and build your personal Alg Sheet.",
    to: "/trainer",
    cta: "Start Training",
    icon: Dumbbell,
    accent: "text-amber-400 bg-amber-500/10 border-amber-500/25",
  },
  {
    title: "3D Solve Reconstructions",
    badge: "12,900+ Solves",
    desc: "Replay world-class competition solves move-by-move in interactive 3D or 2D, compare how different top cubers solved the exact same WCA scramble, and browse official competition podiums.",
    to: "/recons",
    cta: "Browse Recons",
    icon: Box,
    accent: "text-sky-400 bg-sky-500/10 border-sky-500/25",
  },
  {
    title: "3D Notation & Rotations Guide",
    badge: "8 WCA Puzzles",
    desc: "Learn outer turns, wide moves, slices, and cube rotations for 3x3, 2x2, 4x4, 5x5, Pyraminx, Skewb, Megaminx, and Square-1 with live interactive 3D playback.",
    to: "/learn",
    cta: "Open Notation Guide",
    icon: BookOpen,
    accent: "text-fuchsia-400 bg-fuchsia-500/10 border-fuchsia-500/25",
  },
];

const BENEFITS = [
  {
    icon: Zap,
    title: "Learn Faster, Visually",
    desc: "Every algorithm and reconstruction comes with an interactive 3D/2D player with speed control, step-by-step scrubbing, and instant 2D/isometric diagrams.",
  },
  {
    icon: GitCompareArrows,
    title: "Bridge Theory & Real Competition",
    desc: "Don't just memorize sheets — jump directly from any OLL/PLL case to see which exact variations top WCA pros actually execute under competition pressure.",
  },
  {
    icon: Globe,
    title: "Open Community Knowledge",
    desc: "Submit new reconstructions or share favorite algorithms directly to the public database so the entire speedcubing community benefits.",
  },
  {
    icon: ShieldCheck,
    title: "100% Free & Ad-Free",
    desc: "Built as an independent open-source study tool with zero ads, zero paywalls, and instant offline-friendly training tools.",
  },
];

export function HomePage() {
  return (
    <div className="space-y-12 pb-6">
      {/* Hero */}
      <section className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-zinc-800/80 bg-gradient-to-br from-zinc-900/90 via-zinc-950 to-emerald-950/30 p-6 sm:p-10 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            <span className="cubing-icon event-333 text-sm" aria-hidden="true" />
            Open-Source Speedcubing Study &amp; Training Platform
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Study, train, and master cubing with{" "}
            <span className="text-emerald-400">Recube</span>
          </h1>

          <p className="max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">
            <strong>Recube</strong> brings together <strong>1,500+ multi-puzzle algorithms</strong>, an interactive{" "}
            <strong>Algorithm Trainer &amp; Recognition Quiz</strong>,{" "}
            <strong>12,900+ 3D solve reconstructions</strong>, and a{" "}
            <strong>3D WCA Notation Guide</strong> — all in one fast, ad-free workspace.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/algs"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-zinc-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
            >
              <Layers className="h-4 w-4" />
              Explore Algorithms
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/trainer"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-5 py-3 text-sm font-semibold text-zinc-100 transition hover:bg-zinc-800"
            >
              <Dumbbell className="h-4 w-4 text-emerald-400" />
              Open Trainer
            </Link>
            <Link
              to="/recons"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-950/70 px-4 py-3 text-sm font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-white"
            >
              <Trophy className="h-4 w-4 text-amber-400" />
              Browse Recons
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4">
            {[
              { value: "1,500+", label: "Algorithms" },
              { value: "7", label: "WCA Puzzles" },
              { value: "12,900+", label: "3D Recons" },
              { value: "100%", label: "Free & Ad-Free" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl border border-zinc-800/80 bg-zinc-950/60 px-3 py-2.5">
                <div className="font-mono text-lg font-bold text-white">{stat.value}</div>
                <div className="text-[11px] text-zinc-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Interactive 3D Hero Demo */}
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl shadow-black/50">
            <TwistyCube
              puzzle="3x3x3"
              alg="R U R' U' R' F R2 U' R' U' R U R' F'"
              setupAnchor="end"
              tempoScale={1.5}
              className="h-80 w-full"
              headerLeft={<span className="font-semibold text-zinc-200">T Perm — Press Play!</span>}
            />
          </div>
        </div>
      </section>

      {/* Product Promo Reel (Short-form Showcase) */}
      <RecubeShowcaseReel />

      {/* Core Modules */}
      <section className="space-y-5">
        <div>
          <h2 className="text-xl font-bold text-white sm:text-2xl">Everything you need to improve</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Four focused tools designed to work seamlessly together — from learning notation to drilling ZBLL.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {FEATURES.map(({ title, badge, desc, to, cta, icon: Icon, accent }) => (
            <Link
              key={title}
              to={to}
              className="group flex flex-col justify-between rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-6 transition hover:border-emerald-500/40 hover:bg-zinc-900/70"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${accent}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 font-mono text-xs font-semibold text-zinc-300">
                    {badge}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-white group-hover:text-emerald-300">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{desc}</p>
              </div>
              <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-400">
                {cta}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Why Recube */}
      <section className="rounded-3xl border border-zinc-800/80 bg-zinc-900/30 p-6 sm:p-8">
        <h2 className="text-xl font-bold text-white">Why speedcubers use Recube</h2>
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="space-y-2">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/25">
                <Icon className="h-4 w-4" />
              </div>
              <h3 className="text-sm font-semibold text-white">{title}</h3>
              <p className="text-xs leading-relaxed text-zinc-400">{desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 pt-5 text-xs text-zinc-400">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              No account required
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Works on desktop &amp; mobile
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Community-contributed algorithms &amp; recons
            </span>
          </div>
          <Link to="/about" className="font-semibold text-emerald-400 hover:underline">
            About &amp; Data Credits →
          </Link>
        </div>
      </section>
    </div>
  );
}
