import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
  badge?: string | number;
  icon?: React.ReactNode;
}

interface ModernSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  ariaLabel?: string;
  icon?: React.ReactNode;
  size?: "sm" | "md";
  className?: string;
}

export function ModernSelect({
  value,
  onChange,
  options,
  placeholder = "Select...",
  ariaLabel,
  icon,
  size = "md",
  className = "",
}: ModernSelectProps) {
  const [open, setOpen] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState<number>(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleTriggerKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        const cur = options.findIndex((o) => o.value === value);
        setHighlightedIdx(cur >= 0 ? cur : 0);
      } else {
        setHighlightedIdx((prev) => {
          const next = e.key === "ArrowDown" ? prev + 1 : prev - 1;
          return (next + options.length) % options.length;
        });
      }
    } else if (e.key === "Enter" || e.key === " ") {
      if (open && highlightedIdx >= 0 && options[highlightedIdx]) {
        e.preventDefault();
        onChange(options[highlightedIdx].value);
        setOpen(false);
      }
    }
  };

  const padClass = size === "sm" ? "px-2.5 py-1 text-xs rounded-lg" : "px-3 py-2 text-sm rounded-xl";

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-controls={listboxId}
        aria-haspopup="listbox"
        onClick={() => {
          setOpen((v) => !v);
          const cur = options.findIndex((o) => o.value === value);
          setHighlightedIdx(cur >= 0 ? cur : 0);
        }}
        onKeyDown={handleTriggerKeyDown}
        className={`flex w-full items-center justify-between gap-2 border bg-zinc-950/90 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${padClass} ${
          open
            ? "border-emerald-500/70 ring-2 ring-emerald-500/20 text-white"
            : "border-zinc-800 text-zinc-200 hover:border-zinc-700 hover:bg-zinc-900/90"
        }`}
      >
        <span className="flex min-w-0 items-center gap-2 truncate">
          {(selected?.icon ?? icon) && (
            <span className="shrink-0 text-zinc-400">{selected?.icon ?? icon}</span>
          )}
          <span className="truncate font-medium">
            {selected ? selected.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-150 ${
            open ? "rotate-180 text-emerald-400" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          className="absolute left-0 right-0 z-50 mt-1.5 max-h-64 min-w-[10rem] overflow-y-auto rounded-xl border border-zinc-700/80 bg-zinc-900/95 p-1 shadow-2xl shadow-black/60 backdrop-blur-md"
        >
          {options.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isHighlighted = idx === highlightedIdx;
            return (
              <li
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightedIdx(idx)}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                  isSelected
                    ? "bg-emerald-500/15 font-medium text-emerald-300"
                    : isHighlighted
                    ? "bg-zinc-800 text-zinc-100"
                    : "text-zinc-300 hover:bg-zinc-800/80"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2 truncate">
                  {opt.icon && <span className="shrink-0">{opt.icon}</span>}
                  <span className="truncate">{opt.label}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1.5">
                  {opt.badge !== undefined && (
                    <span className="rounded-md bg-zinc-950/70 px-1.5 py-0.5 font-mono text-[11px] text-zinc-400">
                      {opt.badge}
                    </span>
                  )}
                  {isSelected && <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
