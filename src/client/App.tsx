import { BrowserRouter, Route, Routes } from "react-router";
import { Navbar } from "./components/Navbar";
import { SolvesPage } from "./pages/SolvesPage";
import { SolveDetailPage } from "./pages/SolveDetailPage";
import { NewReconPage } from "./pages/NewReconPage";
import { ScramblesPage } from "./pages/ScramblesPage";
import { ScrambleDetailPage } from "./pages/ScrambleDetailPage";
import { AlgsPage } from "./pages/AlgsPage";
import { CompetitionsPage } from "./pages/CompetitionsPage";
import { CompetitionDetailPage } from "./pages/CompetitionDetailPage";

export function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-dvh flex-col bg-zinc-950 text-zinc-100">
        <Navbar />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          <Routes>
            <Route path="/" element={<SolvesPage />} />
            <Route path="/solve/:id" element={<SolveDetailPage />} />
            <Route path="/new" element={<NewReconPage />} />
            <Route path="/scrambles" element={<ScramblesPage />} />
            <Route path="/scramble/:id" element={<ScrambleDetailPage />} />
            <Route path="/algs" element={<AlgsPage />} />
            <Route path="/competitions" element={<CompetitionsPage />} />
            <Route path="/competition/:key" element={<CompetitionDetailPage />} />
          </Routes>
        </main>
        <footer className="border-t border-zinc-900 py-6 text-center text-xs text-zinc-500">
          <div className="mx-auto max-w-7xl px-4">
            recube — Open-source speedcubing reconstructions &amp; algorithm explorer on Cloudflare Workers + D1.
            Historical reconstructions credited to{" "}
            <a href="https://reco.nz" target="_blank" rel="noreferrer" className="text-zinc-400 underline hover:text-emerald-400">
              reco.nz
            </a>{" "}
            &amp; community reconstructors.
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}
