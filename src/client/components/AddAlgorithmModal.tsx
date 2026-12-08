import { useState } from "react";
import { Globe, Plus, X } from "lucide-react";
import { ALG_SETS, type AlgSetId } from "../../shared/cubing/algSets";
import { type CommunityAlgRow, submitCommunityAlg } from "../hooks/useAlgSet";
import { ModernSelect } from "./ModernSelect";
import { TwistyCube } from "./TwistyCube";

interface AddAlgorithmModalProps {
  open: boolean;
  defaultSet?: AlgSetId;
  defaultCaseName?: string;
  onClose: () => void;
  onCreated?: (item: CommunityAlgRow) => void;
}

export function AddAlgorithmModal({
  open,
  defaultSet = "pll",
  defaultCaseName = "",
  onClose,
  onCreated,
}: AddAlgorithmModalProps) {
  const [setId, setSetId] = useState<string>(defaultSet);
  const [caseName, setCaseName] = useState(defaultCaseName);
  const [alg, setAlg] = useState("");
  const [groupName, setGroupName] = useState("Community");
  const [notes, setNotes] = useState("");
  const [author, setAuthor] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caseName.trim() || !alg.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const created = await submitCommunityAlg({
        set_id: setId,
        case_name: caseName.trim(),
        alg: alg.trim(),
        group_name: groupName.trim() || "Community",
        notes: notes.trim() || undefined,
        author: author.trim() || undefined,
      });
      onCreated?.(created);
      setCaseName("");
      setAlg("");
      setNotes("");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save algorithm");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-modal-open="true"
      aria-label="Add Public Algorithm"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center overscroll-contain bg-black/75 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-zinc-800 bg-zinc-900/80 p-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
              <Globe className="h-3.5 w-3.5" />
              Public Community Database
            </div>
            <h2 className="mt-0.5 text-lg font-bold text-white">Add Algorithm</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg border border-zinc-700 p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-3.5 overflow-y-auto p-5">
          <p className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-3 py-2 text-xs text-zinc-300">
            Algorithms added here are saved directly to the shared database and are{" "}
            <strong className="text-emerald-300">publicly visible to everyone</strong> in Algorithms and Trainer.
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">Algorithm Set</label>
              <ModernSelect
                value={setId}
                onChange={setSetId}
                ariaLabel="Algorithm set"
                options={ALG_SETS.map((s) => ({ value: s.id, label: s.name }))}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">Case Name</label>
              <input
                type="text"
                value={caseName}
                onChange={(e) => setCaseName(e.target.value)}
                placeholder="e.g. Jb Perm or OLL 27"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500 focus:outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-400">Algorithm</label>
            <input
              type="text"
              value={alg}
              onChange={(e) => setAlg(e.target.value)}
              placeholder="e.g. R U R' F' R U R' U' R' F R2 U' R'"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500 focus:outline-none"
              required
            />
          </div>

          {alg.trim().length >= 3 && (
            <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
              <TwistyCube
                puzzle={ALG_SETS.find((s) => s.id === setId)?.puzzle ?? "3x3x3"}
                alg={alg.trim()}
                setupAnchor="end"
                tempoScale={1.3}
                className="h-72 w-full"
              />
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">Subgroup (optional)</label>
              <input
                type="text"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="Community"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">Your Name / WCA ID (optional)</label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="e.g. Max Park"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-400">Fingertrick / Notes (optional)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Regripless OH alg"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              {submitting ? "Saving..." : "Save Publicly"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
