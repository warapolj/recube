import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { Bookmark, BookmarkCheck, Dumbbell, ExternalLink, X } from "lucide-react";
import {
  ALG_PUZZLES,
  type AlgSetMeta,
  type CuratedAlgCase,
  getSetupForCase,
} from "../../shared/cubing/algSets";
import { useAlgSheet } from "../hooks/useAlgSheet";
import { LastLayerDiagram } from "./LastLayerDiagram";
import { TwistyCube } from "./TwistyCube";

interface AlgCaseDrawerProps {
  algCase: CuratedAlgCase | null;
  setMeta: AlgSetMeta | null;
  onClose: () => void;
  showTrainButton?: boolean;
  onOpenReconCase?: (category: string, caseName: string) => void;
  onSelectAlg?: (algIdx: number) => void;
}

export function AlgCaseDrawer({
  algCase,
  setMeta,
  onClose,
  showTrainButton = true,
  onOpenReconCase,
  onSelectAlg,
}: AlgCaseDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selectedAlgIdx, setSelectedAlgIdx] = useState(0);
  const { isPinned, togglePin } = useAlgSheet();

  useEffect(() => {
    setSelectedAlgIdx(0);
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (algCase) {
      if (!dialog.open) dialog.showModal();
    } else {
      if (dialog.open) dialog.close();
    }
  }, [algCase]);

  const puzzleId = setMeta?.puzzle ?? "3x3x3";
  const puzzleInfo = ALG_PUZZLES.find((p) => p.id === puzzleId) ?? ALG_PUZZLES[0];

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-label={algCase ? `${algCase.name} algorithm details` : "Algorithm details"}
      className="fixed inset-0 m-0 ml-auto h-dvh max-h-dvh w-full max-w-xl border-l border-zinc-800 bg-zinc-950 p-0 text-zinc-100 shadow-2xl backdrop:bg-black/65 backdrop:backdrop-blur-xs open:flex open:flex-col"
    >
      {algCase && (
        <>
          <div className="flex items-start justify-between gap-4 border-b border-zinc-800/90 bg-zinc-900/80 p-5">
            <div className="flex items-center gap-3.5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 p-1">
                {algCase.diagramMode !== "NONE" ? (
                  <LastLayerDiagram
                    alg={algCase.algs[selectedAlgIdx] ?? algCase.algs[0]}
                    mode={algCase.diagramMode}
                    className="h-full w-full"
                  />
                ) : (
                  <span className={`cubing-icon ${puzzleInfo.iconClass} text-3xl text-emerald-400`} />
                )}
              </div>
              <div>
                <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-300">
                  {setMeta?.name ?? algCase.set.toUpperCase()} · {algCase.group}
                </span>
                <h3 className="mt-1 text-xl font-bold text-white">{algCase.name}</h3>
                {algCase.source && (
                  <p className="text-[11px] text-zinc-500">Reference: {algCase.source}</p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close detail"
              className="rounded-lg border border-zinc-700 p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain p-5">
            {/* Interactive 3D Preview */}
            <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
              <TwistyCube
                key={`${algCase.id}-${selectedAlgIdx}`}
                puzzle={puzzleId}
                alg={algCase.algs[selectedAlgIdx] ?? algCase.algs[0]}
                setupAnchor="end"
                tempoScale={1.3}
                className="h-80 w-full"
              />
            </div>

            {/* Setup Scramble */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Setup Scramble
              </div>
              <code className="mt-1 block select-all font-mono text-xs text-zinc-200">
                {getSetupForCase(algCase, false)}
              </code>
            </div>

            {/* Algorithm Variants */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Algorithms ({algCase.algs.length})
              </h4>
              {algCase.algs.map((alg, idx) => {
                const pinId = `${algCase.id}-${idx}`;
                const pinned = isPinned(pinId);
                const isPlaying = idx === selectedAlgIdx;
                return (
                  <div
                    key={alg}
                    onClick={() => {
                      setSelectedAlgIdx(idx);
                      onSelectAlg?.(idx);
                    }}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 transition ${
                      isPlaying
                        ? "border-emerald-500/60 bg-emerald-500/10"
                        : "border-zinc-800 bg-zinc-900/60 hover:border-zinc-700"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                        <span>{idx === 0 ? "Primary" : `Alternative ${idx}`}</span>
                        {isPlaying && (
                          <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] text-emerald-300">
                            3D Active
                          </span>
                        )}
                      </div>
                      <code className="mt-0.5 block break-words font-mono text-sm font-semibold text-emerald-400">
                        {alg}
                      </code>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePin({
                          id: pinId,
                          name: algCase.name,
                          category: setMeta?.shortName ?? algCase.set.toUpperCase(),
                          alg,
                          diagramMode: algCase.diagramMode,
                          proCategory: algCase.proCategory,
                          proCaseName: algCase.proCaseName,
                        });
                      }}
                      className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                        pinned
                          ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
                          : "border-zinc-700 bg-zinc-950 text-zinc-300 hover:bg-zinc-800"
                      }`}
                    >
                      {pinned ? (
                        <BookmarkCheck className="h-3.5 w-3.5" />
                      ) : (
                        <Bookmark className="h-3.5 w-3.5" />
                      )}
                      {pinned ? "Pinned" : "Pin"}
                    </button>
                  </div>
                );
              })}
            </div>

            {algCase.notes && (
              <p className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-3 text-xs text-zinc-300">
                {algCase.notes}
              </p>
            )}

            {/* Actions: Train this exact case or View Pro Usage */}
            <div className="flex flex-wrap gap-2 pt-2">
              {showTrainButton && setMeta && (
                <Link
                  to={`/trainer?set=${encodeURIComponent(setMeta.id)}&case=${encodeURIComponent(algCase.id)}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-400"
                >
                  <Dumbbell className="h-3.5 w-3.5" />
                  Train this case in Trainer
                </Link>
              )}
              {algCase.proCategory && algCase.proCaseName && (
                onOpenReconCase ? (
                  <button
                    type="button"
                    onClick={() => {
                      const cat = algCase.proCategory!;
                      const name = algCase.proCaseName!;
                      onClose();
                      onOpenReconCase(cat, name);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                  >
                    View Pro Usage in Recons
                    <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <Link
                    to={`/algs?tab=recon&category=${encodeURIComponent(algCase.proCategory)}&case=${encodeURIComponent(algCase.proCaseName)}`}
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                  >
                    View Pro Usage in Recons
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                )
              )}
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}
