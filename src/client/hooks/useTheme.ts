import { useCallback, useEffect, useState } from "react";

export type ResolvedTheme = "light" | "dark";
export type StoredTheme = ResolvedTheme | null;

const STORAGE_KEY = "color-scheme";

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "dark";
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function readStoredTheme(): StoredTheme {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    if (val === "light" || val === "dark") return val;
  } catch {
    // ignore storage errors
  }
  return null;
}

function syncMetaColorScheme(stored: StoredTheme) {
  if (typeof document === "undefined") return;
  let meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = "color-scheme";
    document.head.appendChild(meta);
  }
  meta.content = stored ?? "light dark";
}

/**
 * Modern two-state Dark / Light theme hook synced with `<meta name="color-scheme">`
 * and `localStorage`, supporting automatic system preference reversion and cross-tab sync.
 */
export function useTheme() {
  const [stored, setStored] = useState<StoredTheme>(() => readStoredTheme());
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(() => getSystemTheme());

  const resolvedTheme: ResolvedTheme = stored ?? systemTheme;

  // Keep <meta name="color-scheme"> synchronized
  useEffect(() => {
    syncMetaColorScheme(stored);
  }, [stored]);

  // Listen to OS prefers-color-scheme changes
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => {
      setSystemTheme(e.matches ? "dark" : "light");
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Stay in sync across browser tabs
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setStored(readStoredTheme());
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const toggleTheme = useCallback(() => {
    const currentSystem = getSystemTheme();
    const currentResolved = readStoredTheme() ?? currentSystem;
    const target: ResolvedTheme = currentResolved === "dark" ? "light" : "dark";

    // If target matches system preference, remove stored override so site follows OS again
    const nextStored: StoredTheme = target === currentSystem ? null : target;
    try {
      if (nextStored === null) {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, nextStored);
      }
    } catch {
      // still apply to page even if storage is blocked
    }
    syncMetaColorScheme(nextStored);
    setStored(nextStored);
  }, []);

  return {
    theme: resolvedTheme,
    storedTheme: stored,
    isDark: resolvedTheme === "dark",
    toggleTheme,
  };
}
