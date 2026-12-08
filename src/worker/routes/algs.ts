import { Hono } from "hono";
import type { AppEnv } from "../index";
import { getCanonicalAlgForCase } from "../../shared/cubing/recognizer";

export const algsRoutes = new Hono<AppEnv>();

algsRoutes.get("/", async (c) => {
  const category = c.req.query("category")?.trim().toUpperCase() || "";
  const solver = c.req.query("solver")?.trim() || "";
  const event = c.req.query("event")?.trim() || "";
  const q = c.req.query("q")?.trim() || "";

  const kvKey = `api:algs:v1:${category}|${solver}|${event}|${q}`;
  const cachedResp = await c.env.CACHE.get(kvKey, "json");
  if (cachedResp) return c.json(cachedResp);

  const where: string[] = [];
  const params: unknown[] = [];

  if (category && category !== "ALL") {
    where.push("category = ?");
    params.push(category);
  }
  if (solver) {
    where.push("(solver_name LIKE ? OR solver_wca_id = ?)");
    params.push(`%${solver}%`, solver);
  }
  if (event) {
    where.push("event = ?");
    params.push(event);
  }
  if (q) {
    where.push("(case_name LIKE ? OR normalized_alg LIKE ? OR solver_name LIKE ?)");
    const like = `%${q}%`;
    params.push(like, like, like);
  }

  const whereSql = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";

  const [categoriesRes, casesRes] = await Promise.all([
    c.env.DB.prepare(
      "SELECT category, COUNT(*) as count, COUNT(DISTINCT case_name) as cases FROM alg_occurrences GROUP BY category ORDER BY count DESC"
    ).all<{ category: string; count: number; cases: number }>(),
    c.env.DB.prepare(
      `SELECT
         category,
         case_name,
         COUNT(*) as total_uses,
         COUNT(DISTINCT normalized_alg) as unique_algs,
         GROUP_CONCAT(DISTINCT solver_name) as solvers_csv
       FROM alg_occurrences
       ${whereSql}
       GROUP BY category, case_name
       ORDER BY total_uses DESC, case_name ASC
       LIMIT 120`
    )
      .bind(...params)
      .all<{
        category: string;
        case_name: string;
        total_uses: number;
        unique_algs: number;
        solvers_csv: string | null;
      }>(),
  ]);

  // Fetch top algorithm for each returned case
  const topAlgRows = await c.env.DB.prepare(
    `SELECT category, case_name, normalized_alg, COUNT(*) as uses
     FROM alg_occurrences
     ${whereSql}
     GROUP BY category, case_name, normalized_alg
     ORDER BY uses DESC`
  )
    .bind(...params)
    .all<{ category: string; case_name: string; normalized_alg: string; uses: number }>();

  const topMap = new Map<string, { alg: string; uses: number }>();
  for (const r of topAlgRows.results) {
    const key = `${r.category}::${r.case_name}`;
    if (!topMap.has(key)) {
      topMap.set(key, { alg: r.normalized_alg, uses: r.uses });
    }
  }

  const items = casesRes.results.map((row) => {
    const key = `${row.category}::${row.case_name}`;
    const top = topMap.get(key);
    const previewAlg = getCanonicalAlgForCase(row.category, row.case_name) ?? top?.alg ?? "";
    return {
      category: row.category,
      case_name: row.case_name,
      total_uses: row.total_uses,
      unique_algs: row.unique_algs,
      top_alg: top?.alg ?? "",
      top_alg_uses: top?.uses ?? 0,
      preview_alg: previewAlg,
      solvers: row.solvers_csv ? row.solvers_csv.split(",").slice(0, 8) : [],
    };
  });

  const payload = {
    categories: categoriesRes.results,
    items,
  };
  await c.env.CACHE.put(kvKey, JSON.stringify(payload), { expirationTtl: 3600 });
  return c.json(payload);
});

algsRoutes.get("/:category/:caseName", async (c) => {
  const category = decodeURIComponent(c.req.param("category")).toUpperCase();
  const caseName = decodeURIComponent(c.req.param("caseName"));

  const occurrences = await c.env.DB.prepare(
    `SELECT
       a.*,
       s.time_display,
       s.solve_date,
       s.competition_name,
       p.avatar_url AS solver_avatar
     FROM alg_occurrences a
     JOIN solves s ON s.id = a.solve_id
     LEFT JOIN wca_persons p ON p.wca_id = a.solver_wca_id
     WHERE a.category = ? AND a.case_name = ?
     ORDER BY s.solve_date DESC, a.id DESC`
  )
    .bind(category, caseName)
    .all<{
      id: number;
      solve_id: number;
      category: string;
      case_name: string;
      raw_alg: string;
      normalized_alg: string;
      pre_auf: string | null;
      post_auf: string | null;
      move_count: number | null;
      solver_name: string;
      solver_wca_id: string | null;
      solver_avatar: string | null;
      event: string;
      time_display: string;
      solve_date: string | null;
      competition_name: string | null;
    }>();

  // Group by normalized_alg, and within each variant group by solver
  const variantMap = new Map<
    string,
    {
      normalized_alg: string;
      uses: number;
      move_count: number;
      solvers: Map<
        string,
        {
          solver_name: string;
          solver_wca_id: string | null;
          solver_avatar: string | null;
          uses: number;
          solves: Array<{ id: number; time_display: string; raw_alg: string; competition_name: string | null }>;
        }
      >;
    }
  >();

  for (const occ of occurrences.results) {
    let v = variantMap.get(occ.normalized_alg);
    if (!v) {
      v = {
        normalized_alg: occ.normalized_alg,
        uses: 0,
        move_count: occ.move_count ?? 0,
        solvers: new Map(),
      };
      variantMap.set(occ.normalized_alg, v);
    }
    v.uses++;

    let sv = v.solvers.get(occ.solver_name);
    if (!sv) {
      sv = {
        solver_name: occ.solver_name,
        solver_wca_id: occ.solver_wca_id,
        solver_avatar: occ.solver_avatar,
        uses: 0,
        solves: [],
      };
      v.solvers.set(occ.solver_name, sv);
    }
    sv.uses++;
    if (sv.solves.length < 5) {
      sv.solves.push({
        id: occ.solve_id,
        time_display: occ.time_display,
        raw_alg: occ.raw_alg,
        competition_name: occ.competition_name,
      });
    }
  }

  const variants = Array.from(variantMap.values())
    .sort((a, b) => b.uses - a.uses)
    .map((v) => ({
      normalized_alg: v.normalized_alg,
      uses: v.uses,
      move_count: v.move_count,
      solvers: Array.from(v.solvers.values()).sort((a, b) => b.uses - a.uses),
    }));

  const previewAlg = getCanonicalAlgForCase(category, caseName) ?? variants[0]?.normalized_alg ?? "";

  return c.json({
    category,
    case_name: caseName,
    preview_alg: previewAlg,
    total_uses: occurrences.results.length,
    variants,
  });
});
