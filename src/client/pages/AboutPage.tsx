import { Link } from "react-router";
import { Award, Box, Code2, ExternalLink, Github, Heart, Mail, ShieldCheck } from "lucide-react";

export function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header */}
      <section className="rounded-2xl border border-zinc-800/80 bg-gradient-to-br from-zinc-900 via-zinc-900/80 to-emerald-950/30 p-6">
        <div className="flex items-center gap-3">
          <img
            src="/favicon.svg"
            alt=""
            aria-hidden="true"
            className="h-10 w-10 rounded-xl ring-1 ring-zinc-800"
          />
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              About Re<span className="text-emerald-400">cube</span>
            </h1>
            <p className="text-sm text-zinc-400">
              Open-source speedcubing study, algorithm explorer, and 3D reconstruction platform.
            </p>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-zinc-300">
          <strong>Recube</strong> is an independent, ad-free, open-source project built to help speedcubers study
          real competition solves in interactive 3D, compare solutions on identical scrambles, and discover which
          OLL, PLL, and ZBLL algorithms top cubers actually use in competition.
        </p>
      </section>

      {/* Data Sources & Credits */}
      <section className="space-y-4 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
          <Heart className="h-4 w-4 text-emerald-400" />
          Data Sources &amp; Credits
        </h2>

        <div className="space-y-3 text-sm text-zinc-300">
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 font-semibold text-white">
                <Box className="h-4 w-4 text-emerald-400" />
                reco.nz &amp; Community Reconstructors
              </h3>
              <a
                href="https://reco.nz"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs text-emerald-400 hover:underline"
              >
                reco.nz <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
              Historical solve reconstructions are credited to{" "}
              <a href="https://reco.nz" target="_blank" rel="noreferrer" className="text-zinc-200 underline">
                reco.nz
              </a>{" "}
              (created and maintained by Stewy) and the individual speedcubing community reconstructors who
              transcribed each solve. Every imported solve retains its original reconstructor credit and links
              directly back to its source page on reco.nz.
            </p>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 font-semibold text-white">
                <Award className="h-4 w-4 text-sky-400" />
                World Cube Association (WCA)
              </h3>
              <a
                href="https://www.worldcubeassociation.org"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs text-sky-400 hover:underline"
              >
                worldcubeassociation.org <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
              Official competition metadata, podium results, round attempts, solver WCA IDs, countries, and avatars
              are retrieved via the public WCA API. Recube is an independent community project and is not affiliated
              with or endorsed by the World Cube Association.
            </p>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4">
            <h3 className="flex items-center gap-2 font-semibold text-white">
              <Code2 className="h-4 w-4 text-amber-400" />
              Community Contributions &amp; Open-Source Libraries
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
              New reconstructions can be submitted directly by cubers through the{" "}
              <Link to="/recons/new" className="text-emerald-400 underline">
                Reconstruction Studio
              </Link>
              . Powered by{" "}
              <a
                href="https://js.cubing.net/cubing/"
                target="_blank"
                rel="noreferrer"
                className="text-zinc-200 underline"
              >
                cubing.js
              </a>{" "}
              and{" "}
              <a
                href="https://github.com/cubing/icons"
                target="_blank"
                rel="noreferrer"
                className="text-zinc-200 underline"
              >
                @cubing/icons
              </a>
              . Curated algorithm references draw from standard speedcubing community resources including{" "}
              <a href="https://speedcubedb.com" target="_blank" rel="noreferrer" className="text-zinc-200 underline">
                SpeedCubeDB
              </a>
              ,{" "}
              <a href="https://www.speedsolving.com/wiki/" target="_blank" rel="noreferrer" className="text-zinc-200 underline">
                SpeedSolving Wiki
              </a>
              ,{" "}
              <a href="https://www.speedcubingtips.eu/" target="_blank" rel="noreferrer" className="text-zinc-200 underline">
                SpeedCubingTips
              </a>
              , and{" "}
              <a href="https://cfop.gg" target="_blank" rel="noreferrer" className="text-zinc-200 underline">
                cfop.gg
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      {/* Contact & Data Removal */}
      <section className="space-y-3 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          Contact, Attribution &amp; Data Removal
        </h2>
        <p className="text-sm leading-relaxed text-zinc-300">
          We respect the work of every reconstructor, competitor, and data maintainer in the speedcubing community.
          If you are a data owner, reconstructor, or cuber and would like any solve, attribution, or link updated
          or removed, please reach out and we will handle it promptly.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a
            href="https://github.com/warapolj/recube/issues/new/choose"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400"
          >
            <Github className="h-4 w-4" />
            Send Feedback / Report Bug
          </a>
          <a
            href="https://github.com/warapolj/recube/blob/main/CONTRIBUTING.md"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-zinc-800"
          >
            <Code2 className="h-4 w-4 text-emerald-400" />
            Contribute (PR Guide)
          </a>
          <a
            href="mailto:warapolj.dev@gmail.com?subject=Recube%20Data%20%2F%20Attribution%20Request"
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-zinc-800"
          >
            <Mail className="h-4 w-4" />
            warapolj.dev@gmail.com
          </a>
        </div>
      </section>
    </div>
  );
}
