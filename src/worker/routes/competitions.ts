import { Hono } from "hono";
import type { AppEnv } from "../index";
import type { SolveRecord } from "../../shared/types";

export const competitionsRoutes = new Hono<AppEnv>();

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
  const type = (c.req.query("type") || "all").toLowerCase(); // all | official | non-official
  const q = c.req.query("q")?.trim() || "";
  const sort = c.req.query("sort") || "solves_desc";
  const page = Math.max(1, parseInt(c.req.query("page") || "1", 10));
  const limit = Math.min(100, Math.max(1, parseInt(c.req.query("limit") || "36", 10)));
  const offset = (page - 1) * limit;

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

  return c.json({
    items: itemsRes.results,
    total: totalRow?.total ?? 0,
    page,
    limit,
    counts: {
      all: countsRow?.all_count ?? 0,
      official: countsRow?.official_count ?? 0,
      non_official: countsRow?.non_official_count ?? 0,
    },
  });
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
       LIMIT 300`
    )
      .bind(...matchParams, ...extraParams)
      .all<SolveRecord>(),
  ]);

  if (solvesRes.results.length === 0 && !compMeta) {
    return c.json({ error: "Competition not found" }, 404);
  }

  const first = solvesRes.results[0];
  const uniqueScrambles = new Set(solvesRes.results.map((s) => s.scramble_id)).size;
  const uniqueSolvers = new Set(solvesRes.results.map((s) => s.solver_name)).size;

  return c.json({
    competition: {
      key,
      id: compMeta?.id ?? first?.competition_id ?? null,
      name: isUnofficialBucket
        ? "Unofficial / Practice"
        : compMeta?.name ?? first?.competition_name ?? key,
      is_official: Boolean(compMeta?.id || first?.competition_id),
      country_iso2: compMeta?.country_iso2 ?? null,
      city: compMeta?.city ?? null,
      start_date: compMeta?.start_date ?? first?.solve_date ?? null,
      end_date: compMeta?.end_date ?? null,
      solve_count: solvesRes.results.length,
      scramble_count: uniqueScrambles,
      solver_count: uniqueSolvers,
    },
    events: eventsRes.results,
    solves: solvesRes.results,
  });
});
