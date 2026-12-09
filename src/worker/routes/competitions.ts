import { Hono } from "hono";
import type { AppEnv } from "../index";
import type { SolveRecord } from "../../shared/types";

export const competitionsRoutes = new Hono<AppEnv>();

const WCA_EVENT_TO_LOCAL: Record<string, string> = {
  "333": "3x3",
  "333oh": "3x3oh",
  "222": "2x2",
  "444": "4x4",
  "555": "5x5",
  "666": "6x6",
  "777": "7x7",
  "333bf": "3x3bld",
  sq1: "sq1",
  pyram: "pyram",
  skewb: "skewb",
  minx: "megaminx",
};

const ROUND_LABELS: Record<string, { name: string; order: number }> = {
  f: { name: "Final", order: 1 },
  c: { name: "Final", order: 1 },
  "3": { name: "Semi Final", order: 2 },
  g: { name: "Semi Final", order: 2 },
  "2": { name: "Second Round", order: 3 },
  e: { name: "Second Round", order: 3 },
  "1": { name: "First Round", order: 4 },
  d: { name: "First Round", order: 4 },
  b: { name: "Qualification", order: 5 },
};

function formatCentis(centis: number): string {
  if (!centis || centis <= 0) return "";
  const totalSec = centis / 100;
  if (totalSec < 60) return totalSec.toFixed(2);
  const mins = Math.floor(totalSec / 60);
  const secs = (totalSec - mins * 60).toFixed(2).padStart(5, "0");
  return `${mins}:${secs}`;
}

async function getCacheVersion(kv: KVNamespace): Promise<string> {
  return (await kv.get("recube:cache_ver")) || "1";
}

interface WcaResultRow {
  pos: number;
  best: number;
  average: number;
  name: string;
  country_iso2: string;
  event_id: string;
  round_type_id: string;
  wca_id: string;
  attempts: number[];
  regional_single_record: string | null;
  regional_average_record: string | null;
}

export interface CompetitionPodiumEntry {
  event: string;
  pos: number;
  wca_id: string;
  name: string;
  country_iso2: string;
  avatar_url: string | null;
  best_display: string;
  average_display: string;
  single_record: string | null;
  average_record: string | null;
  recon_count: number;
}

interface CachedWcaCompData {
  podiums: Array<Omit<CompetitionPodiumEntry, "avatar_url" | "recon_count">>;
  roundsBySolver: Record<
    string,
    Array<{ round_type_id: string; round_name: string; round_order: number; pos: number; attempts: number[] }>
  >;
}

async function getWcaCompetitionData(
  env: Env,
  compId: string,
  allowLiveFetch = true,
  relevantSolverWcaIds?: Set<string>
): Promise<CachedWcaCompData | null> {
  const cacheKey = `wca:comp_results_v1:${compId}`;
  const cached = await env.CACHE.get<CachedWcaCompData>(cacheKey, "json");
  if (cached) return cached;
  if (!allowLiveFetch) return null;

  try {
    const res = await fetch(
      `https://www.worldcubeassociation.org/api/v0/competitions/${encodeURIComponent(compId)}/results`,
      {
        headers: { Accept: "application/json", "User-Agent": "recube/0.2" },
        signal: AbortSignal.timeout(8000),
      }
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as WcaResultRow[];

    const podiums: CachedWcaCompData["podiums"] = [];
    const roundsBySolver: CachedWcaCompData["roundsBySolver"] = {};

    for (const r of rows) {
      const localEvent = WCA_EVENT_TO_LOCAL[r.event_id];
      if (!localEvent) continue;

      if ((r.round_type_id === "f" || r.round_type_id === "c") && r.pos >= 1 && r.pos <= 3 && r.best > 0) {
        podiums.push({
          event: localEvent,
          pos: r.pos,
          wca_id: r.wca_id,
          name: r.name,
          country_iso2: r.country_iso2,
          best_display: formatCentis(r.best),
          average_display: formatCentis(r.average),
          single_record: r.regional_single_record,
          average_record: r.regional_average_record,
        });
      }

      if (r.wca_id && (!relevantSolverWcaIds || relevantSolverWcaIds.has(r.wca_id))) {
        const key = `${localEvent}::${r.wca_id}`;
        const roundInfo = ROUND_LABELS[r.round_type_id] ?? { name: `Round ${r.round_type_id}`, order: 9 };
        if (!roundsBySolver[key]) roundsBySolver[key] = [];
        roundsBySolver[key].push({
          round_type_id: r.round_type_id,
          round_name: roundInfo.name,
          round_order: roundInfo.order,
          pos: r.pos,
          attempts: Array.isArray(r.attempts) ? r.attempts : [],
        });
      }
    }

    podiums.sort((a, b) => a.event.localeCompare(b.event) || a.pos - b.pos);
    const payload: CachedWcaCompData = { podiums, roundsBySolver };
    await env.CACHE.put(cacheKey, JSON.stringify(payload), { expirationTtl: 604800 });
    return payload;
  } catch {
    return null;
  }
}

interface CompetitionSummaryRow {
  comp_key: string;
  competition_id: string | null;
  competition_name: string;
  is_official: number;
  country_iso2: string | null;
  city: string | null;
  start_date: string | null;
  solve_count: number;
  scramble_count: number;
  solver_count: number;
  latest_date: string | null;
  events_csv: string | null;
}

/**
 * GET /api/competitions
 * Fetches the full grouped list ONCE into KV (TTL 6h), then performs ALL
 * filtering, searching, sorting, counting, and pagination in JS (< 1ms, 0 D1 reads!).
 */
competitionsRoutes.get("/", async (c) => {
  const type = (c.req.query("type") || "all").toLowerCase();
  const q = c.req.query("q")?.trim().toLowerCase() || "";
  const sort = c.req.query("sort") || "date_desc";
  const page = Math.max(1, parseInt(c.req.query("page") || "1", 10));
  const limit = Math.min(100, Math.max(1, parseInt(c.req.query("limit") || "36", 10)));
  const offset = (page - 1) * limit;

  const ver = await getCacheVersion(c.env.CACHE);
  const allKvKey = `api:comps_all:${ver}`;
  let allComps = await c.env.CACHE.get<CompetitionSummaryRow[]>(allKvKey, "json");

  if (!allComps) {
    const res = await c.env.DB.prepare(
      `SELECT
         COALESCE(s.competition_id, NULLIF(TRIM(s.competition_name), ''), 'Unofficial') AS comp_key,
         s.competition_id AS competition_id,
         COALESCE(wc.name, NULLIF(TRIM(s.competition_name), ''), 'Unofficial / Practice') AS competition_name,
         CASE WHEN s.competition_id IS NOT NULL THEN 1 ELSE 0 END AS is_official,
         wc.country_iso2 AS country_iso2,
         wc.city AS city,
         wc.start_date AS start_date,
         COUNT(*) AS solve_count,
         COUNT(DISTINCT s.scramble_id) AS scramble_count,
         COUNT(DISTINCT s.solver_name) AS solver_count,
         MAX(COALESCE(wc.start_date, s.solve_date)) AS latest_date,
         GROUP_CONCAT(DISTINCT s.event) AS events_csv
       FROM solves s
       LEFT JOIN wca_competitions wc ON wc.id = s.competition_id
       GROUP BY COALESCE(s.competition_id, NULLIF(TRIM(s.competition_name), ''), 'Unofficial')`
    ).all<CompetitionSummaryRow>();
    allComps = res.results;
    await c.env.CACHE.put(allKvKey, JSON.stringify(allComps), { expirationTtl: 21600 }); // 6h cache
  }

  let officialCount = 0;
  let nonOfficialCount = 0;
  for (const comp of allComps) {
    if (comp.is_official === 1) officialCount++;
    else nonOfficialCount++;
  }

  let filtered = allComps;
  if (type === "official") filtered = filtered.filter((x) => x.is_official === 1);
  else if (type === "non-official") filtered = filtered.filter((x) => x.is_official === 0);

  if (q) {
    filtered = filtered.filter(
      (x) =>
        x.competition_name.toLowerCase().includes(q) ||
        (x.competition_id && x.competition_id.toLowerCase().includes(q)) ||
        (x.city && x.city.toLowerCase().includes(q)) ||
        (x.country_iso2 && x.country_iso2.toLowerCase().includes(q))
    );
  }

  const sorted = [...filtered].sort((a, b) => {
    if (sort === "date_desc") {
      const d = (b.latest_date || "").localeCompare(a.latest_date || "");
      return d !== 0 ? d : b.solve_count - a.solve_count;
    }
    const cDiff = b.solve_count - a.solve_count;
    return cDiff !== 0 ? cDiff : (b.latest_date || "").localeCompare(a.latest_date || "");
  });

  const items = sorted.slice(offset, offset + limit);

  c.header("Cache-Control", "public, max-age=120, s-maxage=600");
  return c.json({
    items,
    total: sorted.length,
    page,
    limit,
    counts: {
      all: allComps.length,
      official: officialCount,
      non_official: nonOfficialCount,
    },
  });
});

interface CachedCompDetail {
  competition: {
    key: string;
    id: string | null;
    name: string;
    is_official: boolean;
    country_iso2: string | null;
    city: string | null;
    start_date: string | null;
    end_date: string | null;
    solve_count: number;
    scramble_count: number;
    solver_count: number;
  };
  events: Array<{ event: string; count: number }>;
  podiums: CompetitionPodiumEntry[];
  solves: Array<
    SolveRecord & {
      round_name: string | null;
      round_order: number;
      attempt_num: number | null;
      podium_pos: number | null;
    }
  >;
}

/**
 * GET /api/competitions/:key
 * Caches the full enriched competition bundle in KV (TTL 2h) and filters/sorts
 * by event/sort in JS so switching tabs or views costs 0 D1 reads!
 */
competitionsRoutes.get("/:key", async (c) => {
  const key = decodeURIComponent(c.req.param("key")).trim();
  const event = c.req.query("event")?.trim() || "";
  const sort = c.req.query("sort") || "time_asc";

  const ver = await getCacheVersion(c.env.CACHE);
  const detailKvKey = `api:comp_detail:${ver}:${key}`;
  let bundle = await c.env.CACHE.get<CachedCompDetail>(detailKvKey, "json");

  if (!bundle) {
    const isUnofficialBucket = key.toLowerCase() === "unofficial";
    const matchWhere = isUnofficialBucket
      ? "(s.competition_id IS NULL AND (s.competition_name IS NULL OR TRIM(s.competition_name) = ''))"
      : "(s.competition_id = ? OR s.competition_name = ?)";
    const matchParams = isUnofficialBucket ? [] : [key, key];

    const [compMeta, solvesRes] = await Promise.all([
      isUnofficialBucket
        ? Promise.resolve(null)
        : c.env.DB.prepare("SELECT * FROM wca_competitions WHERE id = ? OR name = ? LIMIT 1")
            .bind(key, key)
            .first<{
              id: string;
              name: string;
              country_iso2: string | null;
              city: string | null;
              start_date: string | null;
              end_date: string | null;
            }>(),
      c.env.DB.prepare(
        `SELECT
           s.*,
           sc.scramble_text,
           p.avatar_url AS solver_avatar,
           p.country_iso2 AS solver_country
         FROM solves s
         JOIN scrambles sc ON sc.id = s.scramble_id
         LEFT JOIN wca_persons p ON p.wca_id = s.solver_wca_id
         WHERE ${matchWhere}
         ORDER BY CASE WHEN s.is_dnf = 1 OR s.time_centis IS NULL THEN 1 ELSE 0 END, s.time_centis ASC
         LIMIT 500`
      )
        .bind(...matchParams)
        .all<SolveRecord>(),
    ]);

    if (solvesRes.results.length === 0 && !compMeta) {
      return c.json({ error: "Competition not found" }, 404);
    }

    // Build event counts & scramble sibling counts in JS (0 extra D1 queries!)
    const eventCountMap = new Map<string, number>();
    const scrambleCountMap = new Map<number, number>();
    for (const s of solvesRes.results) {
      eventCountMap.set(s.event, (eventCountMap.get(s.event) ?? 0) + 1);
      scrambleCountMap.set(s.scramble_id, (scrambleCountMap.get(s.scramble_id) ?? 0) + 1);
    }
    const eventsList = Array.from(eventCountMap.entries())
      .map(([ev, count]) => ({ event: ev, count }))
      .sort((a, b) => b.count - a.count);

    const first = solvesRes.results[0];
    const compId = compMeta?.id ?? first?.competition_id ?? null;

    let podiums: CompetitionPodiumEntry[] = [];
    const podiumByEventAndWca = new Map<string, number>();

    const enrichedSolves = solvesRes.results.map((s) => ({
      ...s,
      sibling_count: scrambleCountMap.get(s.scramble_id) ?? 1,
      round_name: null as string | null,
      round_order: 99,
      attempt_num: null as number | null,
      podium_pos: null as number | null,
    }));

    if (compId) {
      // Cache-only check here so /api/competitions/:key NEVER blocks on external WCA API!
      const wcaData = await getWcaCompetitionData(c.env, compId, false);

      if (wcaData) {
        const podiumWcaIds = Array.from(new Set(wcaData.podiums.map((p) => p.wca_id)));
        const avatarMap = new Map<string, string | null>();
        if (podiumWcaIds.length > 0) {
          const placeholders = podiumWcaIds.map(() => "?").join(", ");
          const persons = await c.env.DB.prepare(
            `SELECT wca_id, avatar_url FROM wca_persons WHERE wca_id IN (${placeholders})`
          )
            .bind(...podiumWcaIds)
            .all<{ wca_id: string; avatar_url: string | null }>();
          for (const p of persons.results) {
            avatarMap.set(p.wca_id, p.avatar_url);
          }
        }

        const reconCounts = new Map<string, number>();
        for (const s of solvesRes.results) {
          if (s.solver_wca_id) {
            const k = `${s.event}::${s.solver_wca_id}`;
            reconCounts.set(k, (reconCounts.get(k) ?? 0) + 1);
          }
        }

        const relevantEvents = new Set(eventsList.map((e) => e.event));
        podiums = wcaData.podiums
          .filter((p) => relevantEvents.has(p.event))
          .map((p) => {
            const k = `${p.event}::${p.wca_id}`;
            podiumByEventAndWca.set(k, p.pos);
            return {
              ...p,
              avatar_url: avatarMap.get(p.wca_id) ?? null,
              recon_count: reconCounts.get(k) ?? 0,
            };
          });

        for (const s of enrichedSolves) {
          if (!s.solver_wca_id) continue;
          const k = `${s.event}::${s.solver_wca_id}`;
          s.podium_pos = podiumByEventAndWca.get(k) ?? null;

          const rounds = wcaData.roundsBySolver[k];
          if (!rounds || !s.time_centis) continue;

          const sortedRounds = [...rounds].sort((a, b) => a.round_order - b.round_order);
          for (const r of sortedRounds) {
            const idx = r.attempts.findIndex((a) => a === s.time_centis);
            if (idx >= 0) {
              s.round_name = r.round_name;
              s.round_order = r.round_order;
              s.attempt_num = idx + 1;
              break;
            }
          }
        }

        const scrambleRoundMap = new Map<
          number,
          { round_name: string; round_order: number; attempt_num: number | null }
        >();
        for (const s of enrichedSolves) {
          if (s.round_name && !scrambleRoundMap.has(s.scramble_id)) {
            scrambleRoundMap.set(s.scramble_id, {
              round_name: s.round_name,
              round_order: s.round_order,
              attempt_num: s.attempt_num,
            });
          }
        }
        for (const s of enrichedSolves) {
          if (!s.round_name) {
            const inferred = scrambleRoundMap.get(s.scramble_id);
            if (inferred) {
              s.round_name = inferred.round_name;
              s.round_order = inferred.round_order;
              s.attempt_num = inferred.attempt_num;
            }
          }
        }
      }
    }

    const uniqueSolvers = new Set(enrichedSolves.map((s) => s.solver_name)).size;
    bundle = {
      competition: {
        key,
        id: compId,
        name: isUnofficialBucket
          ? "Unofficial / Practice"
          : compMeta?.name ?? first?.competition_name ?? key,
        is_official: Boolean(compId),
        country_iso2: compMeta?.country_iso2 ?? null,
        city: compMeta?.city ?? null,
        start_date: compMeta?.start_date ?? first?.solve_date ?? null,
        end_date: compMeta?.end_date ?? null,
        solve_count: enrichedSolves.length,
        scramble_count: scrambleCountMap.size,
        solver_count: uniqueSolvers,
      },
      events: eventsList,
      podiums,
      solves: enrichedSolves,
    };

    await c.env.CACHE.put(detailKvKey, JSON.stringify(bundle), { expirationTtl: 7200 });
  }

  // Filter & sort in JS in < 0.2ms (0 D1 reads!)
  let solves = event ? bundle.solves.filter((s) => s.event === event) : bundle.solves;
  solves = [...solves].sort((a, b) => {
    if (sort === "date_desc") return (b.solve_date || "").localeCompare(a.solve_date || "") || b.id - a.id;
    if (sort === "tps_desc") return (b.tps ?? 0) - (a.tps ?? 0);
    const aDnf = a.is_dnf === 1 || a.time_centis === null ? 1 : 0;
    const bDnf = b.is_dnf === 1 || b.time_centis === null ? 1 : 0;
    if (aDnf !== bDnf) return aDnf - bDnf;
    return (a.time_centis ?? 999999) - (b.time_centis ?? 999999);
  });

  const podiums = event ? bundle.podiums.filter((p) => p.event === event) : bundle.podiums;
  const wcaLoaded = !bundle.competition.is_official || bundle.podiums.length > 0;

  c.header("Cache-Control", "public, max-age=120, s-maxage=600");
  return c.json({
    competition: bundle.competition,
    events: bundle.events,
    podiums,
    solves,
    wca_loaded: wcaLoaded,
  });
});

/**
 * GET /api/competitions/:key/wca
 * Non-blocking WCA API enrichment for official competitions (podiums + round/attempt mapping).
 * Fetched in the background by CompetitionDetailPage so the main page renders in <100ms.
 */
competitionsRoutes.get("/:key/wca", async (c) => {
  const key = decodeURIComponent(c.req.param("key")).trim();
  const ver = await getCacheVersion(c.env.CACHE);
  const detailKvKey = `api:comp_detail:${ver}:${key}`;
  const bundle = await c.env.CACHE.get<CachedCompDetail>(detailKvKey, "json");
  if (!bundle || !bundle.competition.id) {
    return c.json({ podiums: [], solve_enrichment: {} });
  }

  const compId = bundle.competition.id;
  const solverWcaIds = new Set(
    bundle.solves.map((s) => s.solver_wca_id).filter((id): id is string => Boolean(id))
  );
  const wcaData = await getWcaCompetitionData(c.env, compId, true, solverWcaIds);
  if (!wcaData) {
    return c.json({ podiums: [], solve_enrichment: {} });
  }

  const podiumWcaIds = Array.from(new Set(wcaData.podiums.map((p) => p.wca_id)));
  const avatarMap = new Map<string, string | null>();
  if (podiumWcaIds.length > 0) {
    const placeholders = podiumWcaIds.map(() => "?").join(", ");
    const persons = await c.env.DB.prepare(
      `SELECT wca_id, avatar_url FROM wca_persons WHERE wca_id IN (${placeholders})`
    )
      .bind(...podiumWcaIds)
      .all<{ wca_id: string; avatar_url: string | null }>();
    for (const p of persons.results) {
      avatarMap.set(p.wca_id, p.avatar_url);
    }
  }

  const reconCounts = new Map<string, number>();
  for (const s of bundle.solves) {
    if (s.solver_wca_id) {
      const k = `${s.event}::${s.solver_wca_id}`;
      reconCounts.set(k, (reconCounts.get(k) ?? 0) + 1);
    }
  }

  const relevantEvents = new Set(bundle.events.map((e) => e.event));
  const podiumByEventAndWca = new Map<string, number>();
  const podiums: CompetitionPodiumEntry[] = wcaData.podiums
    .filter((p) => relevantEvents.has(p.event))
    .map((p) => {
      const k = `${p.event}::${p.wca_id}`;
      podiumByEventAndWca.set(k, p.pos);
      return {
        ...p,
        avatar_url: avatarMap.get(p.wca_id) ?? null,
        recon_count: reconCounts.get(k) ?? 0,
      };
    });

  const solveEnrichment: Record<
    number,
    { round_name: string | null; round_order: number; attempt_num: number | null; podium_pos: number | null }
  > = {};

  for (const s of bundle.solves) {
    let round_name = s.round_name;
    let round_order = s.round_order;
    let attempt_num = s.attempt_num;
    let podium_pos = s.podium_pos;

    if (s.solver_wca_id) {
      const k = `${s.event}::${s.solver_wca_id}`;
      podium_pos = podiumByEventAndWca.get(k) ?? null;
      const rounds = wcaData.roundsBySolver[k];
      if (rounds && s.time_centis) {
        const sortedRounds = [...rounds].sort((a, b) => a.round_order - b.round_order);
        for (const r of sortedRounds) {
          const idx = r.attempts.findIndex((a) => a === s.time_centis);
          if (idx >= 0) {
            round_name = r.round_name;
            round_order = r.round_order;
            attempt_num = idx + 1;
            break;
          }
        }
      }
    }

    solveEnrichment[s.id] = { round_name, round_order, attempt_num, podium_pos };
  }

  // Propagate inferred round to sibling solves sharing the same scramble
  const scrambleRoundMap = new Map<
    number,
    { round_name: string; round_order: number; attempt_num: number | null }
  >();
  for (const s of bundle.solves) {
    const info = solveEnrichment[s.id];
    if (info?.round_name && !scrambleRoundMap.has(s.scramble_id)) {
      scrambleRoundMap.set(s.scramble_id, {
        round_name: info.round_name,
        round_order: info.round_order,
        attempt_num: info.attempt_num,
      });
    }
  }
  for (const s of bundle.solves) {
    const info = solveEnrichment[s.id];
    if (info && !info.round_name) {
      const inferred = scrambleRoundMap.get(s.scramble_id);
      if (inferred) {
        info.round_name = inferred.round_name;
        info.round_order = inferred.round_order;
        info.attempt_num = inferred.attempt_num;
      }
    }
  }

  // Update cached detail bundle so future requests get podiums/rounds in 0ms!
  const updatedBundle: CachedCompDetail = {
    ...bundle,
    podiums,
    solves: bundle.solves.map((s) => ({
      ...s,
      ...(solveEnrichment[s.id] ?? {}),
    })),
  };
  await c.env.CACHE.put(detailKvKey, JSON.stringify(updatedBundle), { expirationTtl: 7200 });

  c.header("Cache-Control", "public, max-age=300, s-maxage=3600");
  return c.json({ podiums, solve_enrichment: solveEnrichment });
});
