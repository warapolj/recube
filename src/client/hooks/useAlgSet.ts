import { useEffect, useState } from "react";
import { type AlgSetId, type CuratedAlgCase, getCasesBySet } from "../../shared/cubing/algSets";

const setCache = new Map<string, CuratedAlgCase[]>();

// Sets that live in public/algs/<id>.json (complete community-mapped datasets)
const STATIC_JSON_SETS = new Set<AlgSetId>([
  "oll",
  "pll",
  "f2l",
  "coll",
  "cmll",
  "wv",
  "sv",
  "ell",
  "zbls",
  "zbll",
]);

/**
 * Loads the full algorithm dataset for a given setId.
 * - 2-Look OLL / 2-Look PLL are instant from bundled `algSets.ts`.
 * - Full sets (OLL 57, PLL 21, F2L 41, COLL 40, CMLL 42, WV 27, SV 27, ELL 25, ZBLS 303, ZBLL 472)
 *   are lazy-loaded from `/algs/<setId>.json` and cached in memory (0 D1 reads!).
 */
export function useAlgSet(setId: AlgSetId | "sheet") {
  const [cases, setCases] = useState<CuratedAlgCase[]>(() => {
    if (setId === "sheet") return [];
    if (setCache.has(setId)) return setCache.get(setId)!;
    return getCasesBySet(setId);
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (setId === "sheet") {
      setCases([]);
      setLoading(false);
      return;
    }

    if (!STATIC_JSON_SETS.has(setId)) {
      setCases(getCasesBySet(setId));
      setLoading(false);
      return;
    }

    if (setCache.has(setId)) {
      setCases(setCache.get(setId)!);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    fetch(`/algs/${setId}.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<CuratedAlgCase[]>;
      })
      .then((data) => {
        if (cancelled) return;
        if (Array.isArray(data) && data.length > 0) {
          setCache.set(setId, data);
          setCases(data);
        } else {
          setCases(getCasesBySet(setId));
        }
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setCases(getCasesBySet(setId));
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [setId]);

  return { cases, loading };
}
