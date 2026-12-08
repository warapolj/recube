import { eventToWcaIconClass, formatEventLabel } from "../../shared/types";

export function EventIcon({ event, className = "text-sm" }: { event: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`cubing-icon ${eventToWcaIconClass(event)} inline-flex items-center leading-none ${className}`}
    />
  );
}

export function EventBadge({
  event,
  variant = "default",
  className = "",
}: {
  event: string;
  variant?: "default" | "accent" | "subtle";
  className?: string;
}) {
  const style =
    variant === "accent"
      ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30"
      : variant === "subtle"
      ? "bg-zinc-950 text-zinc-300 ring-1 ring-zinc-800"
      : "bg-zinc-800 text-zinc-200";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 font-mono text-xs font-medium ${style} ${className}`}
    >
      <EventIcon event={event} className="text-[13px]" />
      <span>{formatEventLabel(event)}</span>
    </span>
  );
}
