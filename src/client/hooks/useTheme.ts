import { useCallback, useEffect, useState } from "react";

export type ThemeMode = "light" | "dark";

const STORAGE_KEY = "color-scheme";

function readInitialTheme(): ThemeMode {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    if (val === "light" || val === "dark") return val;
  } catch {
    // ignore storage errors
  }
  return "dark";
}

function syncMetaColorScheme(mode: ThemeMode) {
  if (typeof document === "undefined") return;
  let meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = "color-scheme";
    document.head.appendChild(meta);
  }
  meta.content = mode;
}

/**
 * Dark / Light theme hook defaulting to Dark mode, synced with `<meta name="color-scheme">`,
 * persisted in `localStorage`, and synchronized across browser tabs.
 */
export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>(() => readInitialTheme());

  useEffect(() => {
    syncMetaColorScheme(theme);
  }, [theme]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setTheme(readInitialTheme());
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: ThemeMode = prev === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // still apply to page even if storage is blocked
      }
      syncMetaColorScheme(next);
      return next;
    });
  }, []);

  return {
    theme,
    isDark: theme === "dark",
    toggleTheme,
  };
}
