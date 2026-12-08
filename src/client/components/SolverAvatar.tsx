import { useState } from "react";

interface SolverAvatarProps {
  name: string;
  avatarUrl?: string | null;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<SolverAvatarProps["size"]>, string> = {
  xs: "h-4 w-4 text-[9px]",
  sm: "h-6 w-6 text-[10px]",
  md: "h-8 w-8 text-xs",
  lg: "h-12 w-12 text-base",
};

const BG_PALETTE = [
  "bg-emerald-500/20 text-emerald-300 ring-emerald-500/30",
  "bg-sky-500/20 text-sky-300 ring-sky-500/30",
  "bg-amber-500/20 text-amber-300 ring-amber-500/30",
  "bg-violet-500/20 text-violet-300 ring-violet-500/30",
  "bg-rose-500/20 text-rose-300 ring-rose-500/30",
  "bg-teal-500/20 text-teal-300 ring-teal-500/30",
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getColorClass(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  return BG_PALETTE[Math.abs(hash) % BG_PALETTE.length];
}

export function SolverAvatar({ name, avatarUrl, size = "sm", className = "" }: SolverAvatarProps) {
  const [imgError, setImgError] = useState(false);
  const isValidRealAvatar =
    Boolean(avatarUrl) &&
    !imgError &&
    !/missing_avatar/i.test(avatarUrl!);

  const sizeClass = SIZE_CLASSES[size];

  if (isValidRealAvatar) {
    return (
      <img
        src={avatarUrl!}
        alt={name}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`shrink-0 rounded-full object-cover ring-1 ring-zinc-700/80 ${sizeClass} ${className}`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ring-1 ${sizeClass} ${getColorClass(
        name
      )} ${className}`}
    >
      {getInitials(name)}
    </span>
  );
}
