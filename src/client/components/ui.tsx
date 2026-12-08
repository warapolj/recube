import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { Box, GitCompareArrows, Plus, Search, Trophy } from "lucide-react";

/** Consistent page header with optional eyebrow badge, title, subtitle, and right action slot. */
export function PageHeader({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow?: ReactNode;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        {eyebrow && (
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
            {eyebrow}
          </div>
        )}
        <h1 className="text-2xl font-bold tracking-tight text-white">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-zinc-400">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0 self-start sm:self-auto">{action}</div>}
    </div>
  );
}

export interface PillTabItem<T extends string = string> {
  id: T;
  label: string;
  icon?: ReactNode;
  badge?: string | number;
  to?: string;
}

/** Consistent pill tab bar (supports button mode or router Link mode). */
export function PillTabs<T extends string = string>({
  items,
  activeId,
  onChange,
  variant = "primary",
  className = "",
}: {
  items: PillTabItem<T>[];
  activeId: T;
  onChange?: (id: T) => void;
  variant?: "primary" | "compact";
  className?: string;
}) {
  const sizeClass =
    variant === "compact" ? "rounded-lg px-3 py-1.5 text-xs" : "rounded-xl px-4 py-2 text-sm";

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {items.map((item) => {
        const active = item.id === activeId;
        const cls = `inline-flex items-center gap-2 font-semibold transition ${sizeClass} ${
          active
            ? "bg-emerald-500 text-zinc-950"
            : "bg-zinc-900 text-zinc-300 ring-1 ring-zinc-800 hover:bg-zinc-800 hover:text-white"
        }`;

        const inner = (
          <>
            {item.icon}
            <span>{item.label}</span>
            {item.badge !== undefined && (
              <span className={active ? "opacity-80" : "opacity-65"}>({item.badge})</span>
            )}
          </>
        );

        if (item.to) {
          return (
            <Link key={item.id} to={item.to} aria-current={active ? "page" : undefined} className={cls}>
              {inner}
            </Link>
          );
        }

        return (
          <button key={item.id} type="button" onClick={() => onChange?.(item.id)} className={cls}>
            {inner}
          </button>
        );
      })}
    </div>
  );
}

/** Consistent search input with magnifying glass icon. */
export function SearchInput({
  value,
  onChange,
  placeholder = "Search...",
  className = "w-full sm:w-72",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-zinc-800 bg-zinc-950/90 py-2 pl-9 pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500/70 focus:outline-none"
      />
    </div>
  );
}

/** Consistent compact metric card. */
export function StatCard({
  label,
  value,
  valueClassName = "text-white",
}: {
  label: string;
  value: ReactNode;
  valueClassName?: string;
}) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-3 text-center">
      <div className="text-[11px] uppercase tracking-wider text-zinc-500">{label}</div>
      <div className={`mt-0.5 font-mono text-lg font-bold ${valueClassName}`}>{value}</div>
    </div>
  );
}

/** Sub-navigation bar shared across all Recons pages (Solves, Competitions, Scrambles, New Recon). */
export function ReconsSubNav() {
  const location = useLocation();
  const activeId =
    location.pathname.startsWith("/competitions") || location.pathname.startsWith("/competition/")
      ? "competitions"
      : location.pathname.startsWith("/scrambles") || location.pathname.startsWith("/scramble/")
        ? "scrambles"
        : location.pathname === "/new"
          ? "new"
          : "solves";

  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 pb-3">
      <PillTabs
        activeId={activeId}
        variant="compact"
        items={[
          { id: "solves", label: "Solves", to: "/recons", icon: <Box className="h-3.5 w-3.5" /> },
          {
            id: "competitions",
            label: "Competitions",
            to: "/competitions",
            icon: <Trophy className="h-3.5 w-3.5" />,
          },
          {
            id: "scrambles",
            label: "Scrambles",
            to: "/scrambles",
            icon: <GitCompareArrows className="h-3.5 w-3.5" />,
          },
        ]}
      />
      <Link
        to="/new"
        aria-current={activeId === "new" ? "page" : undefined}
        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 shadow-sm shadow-emerald-500/20 transition hover:bg-emerald-400"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        <span>New Recon</span>
      </Link>
    </div>
  );
}
