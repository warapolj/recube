import { useLocation, useNavigate } from "react-router";
import { ArrowLeft } from "lucide-react";

interface BackButtonProps {
  fallbackTo: string;
  fallbackLabel?: string;
}

export function BackButton({ fallbackTo, fallbackLabel = "Back" }: BackButtonProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const hasHistory = location.key !== "default";

  const handleBack = () => {
    if (hasHistory) {
      navigate(-1);
    } else {
      navigate(fallbackTo);
    }
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800/80 bg-zinc-900/60 px-3 py-1.5 text-sm font-medium text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      <span>{hasHistory ? "Back" : fallbackLabel}</span>
    </button>
  );
}
