import { Hono } from "hono";
import type { AppEnv } from "../index";
import type { ScrambleRecord, SolveRecord } from "../../shared/types";

export const scramblesRoutes = new Hono<AppEnv>();

scramblesRoutes.get("/", async (c) => {
  const event = c.req.query("event")?.trim() || "";
  const competition = c.req.query("competition")?.trim() || "";
  const q = c.req.query("q")?.trim() || "";
  const hasMultiple = c.req.query("has_multiple") === "1";
  const page = Math.max(1, parseInt(c.req.query("page") || "1", 10));
  const limit = Math.min(100, Math.max(1, parseInt(c.req.query("limit") || "30", 10)));
  const offset = (page - 1) * limit;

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

  const rows = await c.env.DB.prepare(
    `SELECT
       sc.*,
       COUNT(s.id) AS solve_count,
       GROUP_CONCAT(DISTINCT s.solver_name) AS solver_names
     FROM scrambles sc
     LEFT JOIN solves s ON s.scramble_id = sc.id
     ${whereSql}
     GROUP BY sc.id
     ${havingSql}
     ORDER BY solve_count DESC, sc.id DESC
     LIMIT ? OFFSET ?`
  )
    .bind(...params, limit, offset)
    .all<ScrambleRecord & { solver_names: string | null }>();

  return c.json({
    items: rows.results,
    page,
    limit,
  });
});

scramblesRoutes.get("/:id", async (c) => {
  const id = parseInt(c.req.param("id"), 10);
  if (Number.isNaN(id)) return c.json({ error: "Invalid scramble ID" }, 400);

  const scramble = await c.env.DB.prepare("SELECT * FROM scrambles WHERE id = ?")
    .bind(id)
    .first<ScrambleRecord>();

  if (!scramble) return c.json({ error: "Scramble not found" }, 404);

  const solves = await c.env.DB.prepare(
    `SELECT s.*, p.avatar_url AS solver_avatar, p.country_iso2 AS solver_country
     FROM solves s
     LEFT JOIN wca_persons p ON p.wca_id = s.solver_wca_id
     WHERE s.scramble_id = ?
     ORDER BY COALESCE(s.time_centis, 999999) ASC`
  )
    .bind(id)
    .all<SolveRecord>();

  return c.json({
    scramble,
    solves: solves.results,
  });
});
