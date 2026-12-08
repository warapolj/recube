import { Hono } from "hono";
import type { AppEnv } from "../index";
import { getCanonicalAlgForCase } from "../../shared/cubing/recognizer";

export const algsRoutes = new Hono<AppEnv>();

async function getCacheVersion(kv: KVNamespace): Promise<string> {
  return (await kv.get("recube:cache_ver")) || "1";
}

algsRoutes.get("/", async (c) => {
  const category = c.req.query("category")?.trim().toUpperCase() || "";
  const solver = c.req.query("solver")?.trim() || "";
  const event = c.req.query("event")?.trim() || "";
  const q = c.req.query("q")?.trim() || "";

  const ver = await getCacheVersion(c.env.CACHE);
  const kvKey = `api:algs:${ver}:${category}|${solver.toLowerCase()}|${event}|${q.toLowerCase()}`;
  const cachedResp = await c.env.CACHE.get(kvKey, "json");
  if (cachedResp) {
    c.header("Cache-Control", "public, max-age=300, s-maxage=1800");
    return c.json(cachedResp);
  }

  // Single-pass grouped query + JS aggregation (replaces 3 full-table scans!)
  const where: string[] = [];
  const params: unknown[] = [];

  if (solver) {
    where.push("(solver_name LIKE ? OR solver_wca_id = ?)");
    params.push(`%${solver}%`, solver);
  }
  if (event) {
    where.push("event = ?");
    params.push(event);
  }
  const whereSql = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";

  const rawGroups = await c.env.DB.prepare(
    `SELECT
       category,
       case_name,
       normalized_alg,
       COUNT(*) as uses,
       GROUP_CONCAT(DISTINCT solver_name) as solvers_csv
     FROM alg_occurrences
     ${whereSql}
     GROUP BY category, case_name, normalized_alg
     ORDER BY uses DESC`
  )
    .bind(...params)
    .all<{
      category: string;
      case_name: string;
      normalized_alg: string;
      uses: number;
      solvers_csv: string | null;
    }>();

  // Aggregate categories & cases in JS in < 2ms
  const catStats = new Map<string, { count: number; caseSet: Set<string> }>();
  const caseMap = new Map<
    string,
    {
      category: string;
      case_name: string;
      total_uses: number;
      unique_algs: number;
      top_alg: string;
      top_alg_uses: number;
      solvers: Set<string>;
    }
  >();

  const qLower = q.toLowerCase();

  for (const r of rawGroups.results) {
    let cs = catStats.get(r.category);
    if (!cs) {
      cs = { count: 0, caseSet: new Set() };
      catStats.set(r.category, cs);
    }
    cs.count += r.uses;
    cs.caseSet.add(r.case_name);

    if (category && category !== "ALL" && r.category !== category) continue;
    if (
      qLower &&
      !r.case_name.toLowerCase().includes(qLower) &&
      !r.normalized_alg.toLowerCase().includes(qLower) &&
      !(r.solvers_csv || "").toLowerCase().includes(qLower)
    ) {
      continue;
    }

    const key = `${r.category}::${r.case_name}`;
    let entry = caseMap.get(key);
    if (!entry) {
      entry = {
        category: r.category,
        case_name: r.case_name,
        total_uses: 0,
        unique_algs: 0,
        top_alg: r.normalized_alg,
        top_alg_uses: r.uses,
        solvers: new Set(),
      };
      caseMap.set(key, entry);
    }
    entry.total_uses += r.uses;
    entry.unique_algs += 1;
    if (r.uses > entry.top_alg_uses) {
      entry.top_alg = r.normalized_alg;
      entry.top_alg_uses = r.uses;
    }
    if (r.solvers_csv) {
      for (const sv of r.solvers_csv.split(",")) {
        if (entry.solvers.size < 8) entry.solvers.add(sv);
      }
    }
  }

  const categories = Array.from(catStats.entries())
    .map(([cat, st]) => ({ category: cat, count: st.count, cases: st.caseSet.size }))
    .sort((a, b) => b.count - a.count);

  const items = Array.from(caseMap.values())
    .sort((a, b) => b.total_uses - a.total_uses || a.case_name.localeCompare(b.case_name))
    .slice(0, 120)
    .map((entry) => ({
      category: entry.category,
      case_name: entry.case_name,
      total_uses: entry.total_uses,
      unique_algs: entry.unique_algs,
      top_alg: entry.top_alg,
      top_alg_uses: entry.top_alg_uses,
      preview_alg: getCanonicalAlgForCase(entry.category, entry.case_name) ?? entry.top_alg,
      solvers: Array.from(entry.solvers),
    }));

  const payload = { categories, items };
  await c.env.CACHE.put(kvKey, JSON.stringify(payload), { expirationTtl: 7200 });
  c.header("Cache-Control", "public, max-age=300, s-maxage=1800");
  return c.json(payload);
});

algsRoutes.get("/:category/:caseName", async (c) => {
  const category = decodeURIComponent(c.req.param("category")).toUpperCase();
  const caseName = decodeURIComponent(c.req.param("caseName"));

  const ver = await getCacheVersion(c.env.CACHE);
  const kvKey = `api:alg_case:${ver}:${category}:${caseName}`;
  const cached = await c.env.CACHE.get(kvKey, "json");
  if (cached) {
    c.header("Cache-Control", "public, max-age=300, s-maxage=1800");
    return c.json(cached);
  }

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

  const payload = {
    category,
    case_name: caseName,
    preview_alg: previewAlg,
    total_uses: occurrences.results.length,
    variants,
  };

  await c.env.CACHE.put(kvKey, JSON.stringify(payload), { expirationTtl: 7200 });
  c.header("Cache-Control", "public, max-age=300, s-maxage=1800");
  return c.json(payload);
});
