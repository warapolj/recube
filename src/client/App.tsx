import { BrowserRouter, Link, Navigate, Outlet, Route, Routes, useLocation, useParams } from "react-router";
import { Navbar } from "./components/Navbar";
import { ReconsSubNav } from "./components/ui";
import { SolvesPage } from "./pages/SolvesPage";
import { SolveDetailPage } from "./pages/SolveDetailPage";
import { NewReconPage } from "./pages/NewReconPage";
import { ScramblesPage } from "./pages/ScramblesPage";
import { ScrambleDetailPage } from "./pages/ScrambleDetailPage";
import { AlgsPage } from "./pages/AlgsPage";
import { CompetitionsPage } from "./pages/CompetitionsPage";
import { CompetitionDetailPage } from "./pages/CompetitionDetailPage";
import { AboutPage } from "./pages/AboutPage";
import { LearnPage } from "./pages/LearnPage";
import { TrainerPage } from "./pages/TrainerPage";
import { HomePage } from "./pages/HomePage";

function ReconsLayout() {
  return (
    <div>
      <ReconsSubNav />
      <Outlet />
    </div>
  );
}

function LegacyRedirect({ toPrefix }: { toPrefix: string }) {
  const { id, key } = useParams();
  const { search } = useLocation();
  const suffix = id ? `/${encodeURIComponent(id)}` : key ? `/${encodeURIComponent(key)}` : "";
  return <Navigate to={`${toPrefix}${suffix}${search}`} replace />;
}

export function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-dvh flex-col bg-zinc-950 text-zinc-100">
        <Navbar />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          <Routes>
            <Route path="/" element={<HomePage />} />

            {/* Recons section (Solves, Competitions, Scrambles, New Recon) */}
            <Route path="/recons" element={<ReconsLayout />}>
              <Route index element={<SolvesPage />} />
              <Route path="new" element={<NewReconPage />} />
              <Route path="solve/:id" element={<SolveDetailPage />} />
              <Route path="competitions" element={<CompetitionsPage />} />
              <Route path="competitions/:key" element={<CompetitionDetailPage />} />
              <Route path="scrambles" element={<ScramblesPage />} />
              <Route path="scrambles/:id" element={<ScrambleDetailPage />} />
            </Route>

            {/* Backward-compatible redirects from legacy Recons paths */}
            <Route path="/new" element={<LegacyRedirect toPrefix="/recons/new" />} />
            <Route path="/solve/:id" element={<LegacyRedirect toPrefix="/recons/solve" />} />
            <Route path="/competitions" element={<LegacyRedirect toPrefix="/recons/competitions" />} />
            <Route path="/competition/:key" element={<LegacyRedirect toPrefix="/recons/competitions" />} />
            <Route path="/scrambles" element={<LegacyRedirect toPrefix="/recons/scrambles" />} />
            <Route path="/scramble/:id" element={<LegacyRedirect toPrefix="/recons/scrambles" />} />

            <Route path="/algs" element={<AlgsPage />} />
            <Route path="/trainer" element={<TrainerPage />} />
            <Route path="/learn" element={<LearnPage />} />
            <Route path="/about" element={<AboutPage />} />
          </Routes>
        </main>
        <footer className="border-t border-zinc-900 py-6 text-center text-xs text-zinc-500">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-4 gap-y-2 px-4">
            <span>
              Recube — Open-source speedcubing study &amp; algorithm explorer. Credits to{" "}
              <a
                href="https://reco.nz"
                target="_blank"
                rel="noreferrer"
                className="text-zinc-400 underline hover:text-emerald-400"
              >
                reco.nz
              </a>{" "}
              &amp;{" "}
              <a
                href="https://www.worldcubeassociation.org"
                target="_blank"
                rel="noreferrer"
                className="text-zinc-400 underline hover:text-emerald-400"
              >
                WCA
              </a>
              .
            </span>
            <span className="text-zinc-700">·</span>
            <Link to="/about" className="text-zinc-400 underline hover:text-emerald-400">
              About &amp; Credits
            </Link>
            <a
              href="https://github.com/warapolj/recube/issues/new/choose"
              target="_blank"
              rel="noreferrer"
              className="text-zinc-400 underline hover:text-emerald-400"
            >
              Feedback / Issues
            </a>
            <a
              href="https://github.com/warapolj/recube"
              target="_blank"
              rel="noreferrer"
              className="text-zinc-400 underline hover:text-emerald-400"
            >
              GitHub / Contribute
            </a>
            <a href="mailto:warapolj.dev@gmail.com" className="text-zinc-400 underline hover:text-emerald-400">
              Contact
            </a>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}
