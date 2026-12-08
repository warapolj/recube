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
  // key: `${event}::${wca_id}` -> list of rounds with attempts
  roundsBySolver: Record<
    string,
    Array<{ round_type_id: string; round_name: string; round_order: number; pos: number; attempts: number[] }>
  >;
}

async function getWcaCompetitionData(
  env: Env,
  compId: string,
  relevantSolverWcaIds: Set<string>
): Promise<CachedWcaCompData | null> {
  const cacheKey = `wca:comp_results_v1:${compId}`;
  const cached = await env.CACHE.get<CachedWcaCompData>(cacheKey, "json");
  if (cached) return cached;

  try {
    const res = await fetch(
      `https://www.worldcubeassociation.org/api/v0/competitions/${encodeURIComponent(compId)}/results`,
      { headers: { Accept: "application/json", "User-Agent": "recube/0.2" } }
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

      if (r.wca_id && relevantSolverWcaIds.has(r.wca_id)) {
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
    await env.CACHE.put(cacheKey, JSON.stringify(payload), { expirationTtl: 604800 }); // 7 days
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

competitionsRoutes.get("/", async (c) => {
  const type = (c.req.query("type") || "all").toLowerCase();
  const q = c.req.query("q")?.trim() || "";
  const sort = c.req.query("sort") || "solves_desc";
  const page = Math.max(1, parseInt(c.req.query("page") || "1", 10));
  const limit = Math.min(100, Math.max(1, parseInt(c.req.query("limit") || "36", 10)));
  const offset = (page - 1) * limit;

  const kvKey = `api:comps:v1:${type}|${q}|${sort}|${page}|${limit}`;
  const cachedResp = await c.env.CACHE.get(kvKey, "json");
  if (cachedResp) return c.json(cachedResp);

  const baseCte = `
    WITH grouped AS (
      SELECT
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
      GROUP BY COALESCE(s.competition_id, NULLIF(TRIM(s.competition_name), ''), 'Unofficial')
    )
  `;

  const where: string[] = [];
  const params: unknown[] = [];
  if (type === "official") where.push("is_official = 1");
  else if (type === "non-official") where.push("is_official = 0");

  if (q) {
    where.push("(competition_name LIKE ? OR competition_id LIKE ? OR city LIKE ? OR country_iso2 LIKE ?)");
    const like = `%${q}%`;
    params.push(like, like, like, like);
  }

  const whereSql = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";
  const orderBy =
    sort === "date_desc"
      ? "COALESCE(latest_date, '') DESC, solve_count DESC"
      : "solve_count DESC, COALESCE(latest_date, '') DESC";

  const [countsRow, totalRow, itemsRes] = await Promise.all([
    c.env.DB.prepare(
      `${baseCte}
       SELECT
         COUNT(*) AS all_count,
         SUM(CASE WHEN is_official = 1 THEN 1 ELSE 0 END) AS official_count,
         SUM(CASE WHEN is_official = 0 THEN 1 ELSE 0 END) AS non_official_count
       FROM grouped`
    ).first<{ all_count: number; official_count: number; non_official_count: number }>(),
    c.env.DB.prepare(`${baseCte} SELECT COUNT(*) AS total FROM grouped ${whereSql}`)
      .bind(...params)
      .first<{ total: number }>(),
    c.env.DB.prepare(
      `${baseCte}
       SELECT * FROM grouped
       ${whereSql}
       ORDER BY ${orderBy}
       LIMIT ? OFFSET ?`
    )
      .bind(...params, limit, offset)
      .all<CompetitionSummaryRow>(),
  ]);

  const payload = {
    items: itemsRes.results,
    total: totalRow?.total ?? 0,
    page,
    limit,
    counts: {
      all: countsRow?.all_count ?? 0,
      official: countsRow?.official_count ?? 0,
      non_official: countsRow?.non_official_count ?? 0,
    },
  };
  await c.env.CACHE.put(kvKey, JSON.stringify(payload), { expirationTtl: 1800 });
  return c.json(payload);
});

competitionsRoutes.get("/:key", async (c) => {
  const key = decodeURIComponent(c.req.param("key")).trim();
  const event = c.req.query("event")?.trim() || "";
  const sort = c.req.query("sort") || "time_asc";

  const isUnofficialBucket = key.toLowerCase() === "unofficial";

  const matchWhere = isUnofficialBucket
    ? "(s.competition_id IS NULL AND (s.competition_name IS NULL OR TRIM(s.competition_name) = ''))"
    : "(s.competition_id = ? OR s.competition_name = ?)";
  const matchParams = isUnofficialBucket ? [] : [key, key];

  const extraWhere = event ? " AND s.event = ?" : "";
  const extraParams = event ? [event] : [];

  let orderBy = "CASE WHEN s.is_dnf = 1 OR s.time_centis IS NULL THEN 1 ELSE 0 END, s.time_centis ASC";
  if (sort === "date_desc") orderBy = "s.solve_date DESC, s.id DESC";
  else if (sort === "tps_desc") orderBy = "COALESCE(s.tps, 0) DESC";

  const [compMeta, eventsRes, solvesRes] = await Promise.all([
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
      `SELECT s.event, COUNT(*) AS count
       FROM solves s
       WHERE ${matchWhere}
       GROUP BY s.event
       ORDER BY count DESC`
    )
      .bind(...matchParams)
      .all<{ event: string; count: number }>(),
    c.env.DB.prepare(
      `SELECT
         s.*,
         sc.scramble_text,
         p.avatar_url AS solver_avatar,
         p.country_iso2 AS solver_country,
         (SELECT COUNT(*) FROM solves s2 WHERE s2.scramble_id = s.scramble_id) AS sibling_count
       FROM solves s
       JOIN scrambles sc ON sc.id = s.scramble_id
       LEFT JOIN wca_persons p ON p.wca_id = s.solver_wca_id
       WHERE ${matchWhere}${extraWhere}
       ORDER BY ${orderBy}
       LIMIT 400`
    )
      .bind(...matchParams, ...extraParams)
      .all<SolveRecord>(),
  ]);

  if (solvesRes.results.length === 0 && !compMeta) {
    return c.json({ error: "Competition not found" }, 404);
  }

  const first = solvesRes.results[0];
  const compId = compMeta?.id ?? first?.competition_id ?? null;

  // Fetch & cache WCA official podiums + round/attempt mapping if this is an official WCA comp
  let podiums: CompetitionPodiumEntry[] = [];
  const podiumByEventAndWca = new Map<string, number>();

  const enrichedSolves = solvesRes.results.map((s) => ({
    ...s,
    round_name: null as string | null,
    round_order: 99,
    attempt_num: null as number | null,
    podium_pos: null as number | null,
  }));

  if (compId) {
    const solverWcaIds = new Set(
      solvesRes.results.map((s) => s.solver_wca_id).filter((id): id is string => Boolean(id))
    );
    const wcaData = await getWcaCompetitionData(c.env, compId, solverWcaIds);

    if (wcaData) {
      // Load avatars for podium medalists from our local wca_persons table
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

      // Count how many recons each medalist has in this competition+event
      const reconCounts = new Map<string, number>();
      for (const s of solvesRes.results) {
        if (s.solver_wca_id) {
          const k = `${s.event}::${s.solver_wca_id}`;
          reconCounts.set(k, (reconCounts.get(k) ?? 0) + 1);
        }
      }

      const relevantEvents = new Set(eventsRes.results.map((e) => e.event));
      podiums = wcaData.podiums
        .filter((p) => (event ? p.event === event : relevantEvents.has(p.event)))
        .map((p) => {
          const k = `${p.event}::${p.wca_id}`;
          podiumByEventAndWca.set(k, p.pos);
          return {
            ...p,
            avatar_url: avatarMap.get(p.wca_id) ?? null,
            recon_count: reconCounts.get(k) ?? 0,
          };
        });

      // Match each solve's time_centis against WCA official round attempts!
      for (const s of enrichedSolves) {
        if (!s.solver_wca_id) continue;
        const k = `${s.event}::${s.solver_wca_id}`;
        s.podium_pos = podiumByEventAndWca.get(k) ?? null;

        const rounds = wcaData.roundsBySolver[k];
        if (!rounds || !s.time_centis) continue;

        // Sort finals first so if a time happened in Final and R1, prefer Final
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

      // Propagate matched round/attempt across solves sharing the exact same scramble_id!
      const scrambleRoundMap = new Map<number, { round_name: string; round_order: number; attempt_num: number | null }>();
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

  const uniqueScrambles = new Set(enrichedSolves.map((s) => s.scramble_id)).size;
  const uniqueSolvers = new Set(enrichedSolves.map((s) => s.solver_name)).size;

  return c.json({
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
      scramble_count: uniqueScrambles,
      solver_count: uniqueSolvers,
    },
    events: eventsRes.results,
    podiums,
    solves: enrichedSolves,
  });
});
