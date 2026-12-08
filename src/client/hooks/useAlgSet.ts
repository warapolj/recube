import { useEffect, useState } from "react";
import { type AlgSetId, type CuratedAlgCase, getCasesBySet } from "../../shared/cubing/algSets";

export interface CommunityAlgRow {
  id: number;
  set_id: string;
  group_name: string;
  case_name: string;
  alg: string;
  diagram_mode: "OLL" | "PLL" | "FULL" | "F2L";
  notes: string | null;
  author: string | null;
  created_at: string;
}

const staticSetCache = new Map<string, CuratedAlgCase[]>();
const mergedSetCache = new Map<string, CuratedAlgCase[]>();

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

function mergeCommunityIntoSet(
  setId: AlgSetId,
  base: CuratedAlgCase[],
  community: CommunityAlgRow[],
): CuratedAlgCase[] {
  if (community.length === 0) return base;

  const cloned: CuratedAlgCase[] = base.map((c) => ({ ...c, algs: [...c.algs] }));
  const byName = new Map<string, CuratedAlgCase>();
  for (const c of cloned) {
    byName.set(c.name.toLowerCase(), c);
  }

  const brandNew: CuratedAlgCase[] = [];
  for (const row of community) {
    const existing = byName.get(row.case_name.toLowerCase());
    if (existing) {
      if (!existing.algs.includes(row.alg)) {
        existing.algs.push(row.alg);
      }
      if (row.notes && !existing.notes) {
        existing.notes = row.notes;
      }
    } else {
      const created: CuratedAlgCase = {
        id: `community-${row.id}`,
        set: setId,
        group: row.group_name || "Community",
        name: row.case_name,
        algs: [row.alg],
        diagramMode: row.diagram_mode || "PLL",
        notes: row.notes || undefined,
        source: row.author ? `Community · ${row.author}` : "Community",
      };
      byName.set(created.name.toLowerCase(), created);
      brandNew.push(created);
    }
  }

  return [...brandNew, ...cloned];
}

export function invalidateAlgSetCache(setId?: string) {
  if (setId) {
    mergedSetCache.delete(setId);
  } else {
    mergedSetCache.clear();
  }
  window.dispatchEvent(new CustomEvent("recube-community-algs-updated", { detail: { setId } }));
}

export async function submitCommunityAlg(input: {
  set_id: string;
  case_name: string;
  alg: string;
  group_name?: string;
  notes?: string;
  author?: string;
}): Promise<CommunityAlgRow> {
  const res = await fetch("/api/algs/community", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = (await res.json()) as { item?: CommunityAlgRow; error?: string };
  if (!res.ok || !data.item) {
    throw new Error(data.error || `Failed to save algorithm (HTTP ${res.status})`);
  }
  invalidateAlgSetCache(input.set_id);
  return data.item;
}

/**
 * Loads the full algorithm dataset for a given setId, merged with public community
 * algorithms stored in D1 (visible to everyone).
 */
export function useAlgSet(setId: AlgSetId | "sheet") {
  const [version, setVersion] = useState(0);
  const [cases, setCases] = useState<CuratedAlgCase[]>(() => {
    if (setId === "sheet") return [];
    if (mergedSetCache.has(setId)) return mergedSetCache.get(setId)!;
    return getCasesBySet(setId);
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const onUpdated = (e: Event) => {
      const detail = (e as CustomEvent<{ setId?: string }>).detail;
      if (!detail?.setId || detail.setId === setId) {
        setVersion((v) => v + 1);
      }
    };
    window.addEventListener("recube-community-algs-updated", onUpdated);
    return () => window.removeEventListener("recube-community-algs-updated", onUpdated);
  }, [setId]);

  useEffect(() => {
    if (setId === "sheet") {
      setCases([]);
      setLoading(false);
      return;
    }

    if (mergedSetCache.has(setId)) {
      setCases(mergedSetCache.get(setId)!);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    const loadStatic = async (): Promise<CuratedAlgCase[]> => {
      if (!STATIC_JSON_SETS.has(setId)) return getCasesBySet(setId);
      if (staticSetCache.has(setId)) return staticSetCache.get(setId)!;
      try {
        const r = await fetch(`/algs/${setId}.json`);
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const data = (await r.json()) as CuratedAlgCase[];
        if (Array.isArray(data) && data.length > 0) {
          staticSetCache.set(setId, data);
          return data;
        }
      } catch {
        // fallback to bundled
      }
      return getCasesBySet(setId);
    };

    const loadCommunity = async (): Promise<CommunityAlgRow[]> => {
      try {
        const r = await fetch(`/api/algs/community?set=${encodeURIComponent(setId)}`);
        if (!r.ok) return [];
        const data = (await r.json()) as { items?: CommunityAlgRow[] };
        return Array.isArray(data.items) ? data.items : [];
      } catch {
        return [];
      }
    };

    Promise.all([loadStatic(), loadCommunity()]).then(([base, community]) => {
      if (cancelled) return;
      const merged = mergeCommunityIntoSet(setId, base, community);
      mergedSetCache.set(setId, merged);
      setCases(merged);
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [setId, version]);

  return { cases, loading };
}
