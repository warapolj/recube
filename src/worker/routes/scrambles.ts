import { Hono } from "hono";
import type { AppEnv } from "../index";
import type { ScrambleRecord, SolveRecord } from "../../shared/types";

export const scramblesRoutes = new Hono<AppEnv>();

async function getCacheVersion(kv: KVNamespace): Promise<string> {
  return (await kv.get("recube:cache_ver")) || "1";
}

scramblesRoutes.get("/", async (c) => {
  const event = c.req.query("event")?.trim() || "";
  const competition = c.req.query("competition")?.trim() || "";
  const q = c.req.query("q")?.trim() || "";
  const hasMultiple = c.req.query("has_multiple") === "1";
  const sort = c.req.query("sort") || "date_desc";
  const page = Math.max(1, parseInt(c.req.query("page") || "1", 10));
  const limit = Math.min(100, Math.max(1, parseInt(c.req.query("limit") || "30", 10)));
  const offset = (page - 1) * limit;

  const ver = await getCacheVersion(c.env.CACHE);
  const kvKey = `api:scrambles:${ver}:${event}|${competition}|${q.toLowerCase()}|${hasMultiple ? 1 : 0}|${sort}|${page}|${limit}`;
  const cached = await c.env.CACHE.get(kvKey, "json");
  if (cached) {
    c.header("Cache-Control", "public, max-age=120, s-maxage=600");
    return c.json(cached);
  }

  const where: string[] = [];
  const params: unknown[] = [];

  if (event) {
    where.push("sc.event = ?");
    params.push(event);
  }
  if (competition) {
    where.push("(sc.competition_name LIKE ? OR sc.competition_id = ?)");
    params.push(`%${competition}%`, competition);
  }
  if (q) {
    where.push("(sc.scramble_text LIKE ? OR sc.competition_name LIKE ? OR sc.round_name LIKE ?)");
    const like = `%${q}%`;
    params.push(like, like, like);
  }

  const whereSql = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";
  const havingSql = hasMultiple ? "HAVING COUNT(s.id) >= 2" : "";
  const orderSql =
    sort === "solves_desc"
      ? "ORDER BY solve_count DESC, COALESCE(latest_date, sc.created_at) DESC, sc.id DESC"
      : "ORDER BY COALESCE(latest_date, sc.created_at) DESC, sc.id DESC";

  const rows = await c.env.DB.prepare(
    `SELECT
       sc.*,
       COUNT(s.id) AS solve_count,
       MAX(s.solve_date) AS latest_date
     FROM scrambles sc
     LEFT JOIN solves s ON s.scramble_id = sc.id
     ${whereSql}
     GROUP BY sc.id
     ${havingSql}
     ${orderSql}
     LIMIT ? OFFSET ?`
  )
    .bind(...params, limit, offset)
    .all<ScrambleRecord>();

  const scrambleIds = rows.results.map((r) => r.id);
  const solversByScramble = new Map<
    number,
    Array<{ solver_name: string; solver_avatar: string | null; solver_country: string | null }>
  >();

  if (scrambleIds.length > 0) {
    const placeholders = scrambleIds.map(() => "?").join(", ");
    const solverRows = await c.env.DB.prepare(
      `SELECT DISTINCT s.scramble_id, s.solver_name, p.avatar_url AS solver_avatar, p.country_iso2 AS solver_country
       FROM solves s
       LEFT JOIN wca_persons p ON p.wca_id = s.solver_wca_id
       WHERE s.scramble_id IN (${placeholders})
       ORDER BY s.time_centis ASC`
    )
      .bind(...scrambleIds)
      .all<{
        scramble_id: number;
        solver_name: string;
        solver_avatar: string | null;
        solver_country: string | null;
      }>();

    for (const sr of solverRows.results) {
      const list = solversByScramble.get(sr.scramble_id) ?? [];
      if (!list.some((x) => x.solver_name === sr.solver_name)) {
        list.push({
          solver_name: sr.solver_name,
          solver_avatar: sr.solver_avatar,
          solver_country: sr.solver_country,
        });
      }
      solversByScramble.set(sr.scramble_id, list);
    }
  }

  const payload = {
    items: rows.results.map((r) => ({
      ...r,
      solvers: solversByScramble.get(r.id) ?? [],
    })),
    page,
    limit,
  };

  await c.env.CACHE.put(kvKey, JSON.stringify(payload), { expirationTtl: 1800 });
  c.header("Cache-Control", "public, max-age=120, s-maxage=600");
  return c.json(payload);
});

scramblesRoutes.get("/:id", async (c) => {
  const id = parseInt(c.req.param("id"), 10);
  if (Number.isNaN(id)) return c.json({ error: "Invalid scramble ID" }, 400);

  const ver = await getCacheVersion(c.env.CACHE);
  const kvKey = `api:scramble:${ver}:${id}`;
  const cached = await c.env.CACHE.get(kvKey, "json");
  if (cached) {
    c.header("Cache-Control", "public, max-age=120, s-maxage=600");
    return c.json(cached);
  }

  const [scramble, solves] = await Promise.all([
    c.env.DB.prepare("SELECT * FROM scrambles WHERE id = ?").bind(id).first<ScrambleRecord>(),
    c.env.DB.prepare(
      `SELECT s.*, p.avatar_url AS solver_avatar, p.country_iso2 AS solver_country
       FROM solves s
       LEFT JOIN wca_persons p ON p.wca_id = s.solver_wca_id
       WHERE s.scramble_id = ?
       ORDER BY COALESCE(s.time_centis, 999999) ASC`
    )
      .bind(id)
      .all<SolveRecord>(),
  ]);

  if (!scramble) return c.json({ error: "Scramble not found" }, 404);

  const payload = { scramble, solves: solves.results };
  await c.env.CACHE.put(kvKey, JSON.stringify(payload), { expirationTtl: 3600 });
  c.header("Cache-Control", "public, max-age=120, s-maxage=600");
  return c.json(payload);
});
