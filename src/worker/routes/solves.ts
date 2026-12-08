import { Hono } from "hono";
import type { AppEnv } from "../index";
import {
  computeScrambleHash,
  normalizeScrambleText,
  parseReconstruction,
  parseTimeToCentis,
} from "../../shared/cubing/parser";
import type { AlgOccurrenceRecord, SolveRecord } from "../../shared/types";

export const solvesRoutes = new Hono<AppEnv>();

solvesRoutes.get("/solvers", async (c) => {
  const q = c.req.query("q")?.trim() || "";
  const country = c.req.query("country")?.trim().toUpperCase() || "";
  const event = c.req.query("event")?.trim() || "";
  const method = c.req.query("method")?.trim() || "";
  const limit = Math.min(50, Math.max(1, parseInt(c.req.query("limit") || "30", 10)));
  const offset = Math.max(0, parseInt(c.req.query("offset") || "0", 10));

  const whereParts: string[] = [];
  const params: unknown[] = [];
  if (q) {
    whereParts.push("(s.solver_name LIKE ? OR s.solver_wca_id LIKE ?)");
    params.push(`%${q}%`, `%${q}%`);
  }
  if (country) {
    whereParts.push("UPPER(p.country_iso2) = ?");
    params.push(country);
  }
  if (event) {
    whereParts.push("s.event = ?");
    params.push(event);
  }
  if (method) {
    whereParts.push("LOWER(s.method) = LOWER(?)");
    params.push(method);
  }
  const whereSql = whereParts.length > 0 ? `WHERE ${whereParts.join(" AND ")}` : "";

  const [countRow, rows] = await Promise.all([
    c.env.DB.prepare(
      `SELECT COUNT(DISTINCT s.solver_name) as total
       FROM solves s
       LEFT JOIN wca_persons p ON p.wca_id = s.solver_wca_id
       ${whereSql}`
    )
      .bind(...params)
      .first<{ total: number }>(),
    c.env.DB.prepare(
      `SELECT s.solver_name, s.solver_wca_id, p.avatar_url AS solver_avatar, p.country_iso2 AS solver_country, COUNT(*) as count
       FROM solves s
       LEFT JOIN wca_persons p ON p.wca_id = s.solver_wca_id
       ${whereSql}
       GROUP BY s.solver_name
       ORDER BY count DESC, s.solver_name ASC
       LIMIT ? OFFSET ?`
    )
      .bind(...params, limit, offset)
      .all<{
        solver_name: string;
        solver_wca_id: string | null;
        solver_avatar: string | null;
        solver_country: string | null;
        count: number;
      }>(),
  ]);

  const total = countRow?.total ?? 0;
  return c.json({
    items: rows.results,
    total,
    offset,
    limit,
    has_more: offset + rows.results.length < total,
  });
});

solvesRoutes.get("/", async (c) => {
  const event = c.req.query("event")?.trim() || "";
  const solverParam = c.req.query("solver")?.trim() || "";
  const country = c.req.query("country")?.trim().toUpperCase() || "";
  const method = c.req.query("method")?.trim() || "";
  const competition = c.req.query("competition")?.trim() || "";
  const q = c.req.query("q")?.trim() || "";
  const sort = c.req.query("sort") || "date_desc";
  const page = Math.max(1, parseInt(c.req.query("page") || "1", 10));
  const limit = Math.min(100, Math.max(1, parseInt(c.req.query("limit") || "30", 10)));
  const offset = (page - 1) * limit;

  // Serve cached response from KV to stay well within Cloudflare D1 Free Tier (5M rows read/day)
  const kvKey = `api:solves:v1:${event}|${solverParam}|${country}|${method}|${competition}|${q}|${sort}|${page}|${limit}`;
  const cachedResp = await c.env.CACHE.get(kvKey, "json");
  if (cachedResp) {
    return c.json(cachedResp);
  }

  const solversList = solverParam
    ? solverParam
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const buildFilter = (exclude?: "event" | "country" | "method" | "solver") => {
    const w: string[] = [];
    const p: unknown[] = [];

    if (event && exclude !== "event") {
      w.push("s.event = ?");
      p.push(event);
    }
    if (exclude !== "solver") {
      if (solversList.length === 1) {
        w.push("(s.solver_name LIKE ? OR s.solver_wca_id = ?)");
        p.push(`%${solversList[0]}%`, solversList[0]);
      } else if (solversList.length > 1) {
        const placeholders = solversList.map(() => "?").join(", ");
        w.push(`s.solver_name IN (${placeholders})`);
        p.push(...solversList);
      }
    }
    if (country && exclude !== "country") {
      w.push("UPPER(p.country_iso2) = ?");
      p.push(country);
    }
    if (method && exclude !== "method") {
      w.push("LOWER(s.method) = LOWER(?)");
      p.push(method);
    }
    if (competition) {
      w.push("(s.competition_name LIKE ? OR s.competition_id = ?)");
      p.push(`%${competition}%`, competition);
    }
    if (q) {
      w.push(
        "(s.solver_name LIKE ? OR s.solver_wca_id LIKE ? OR s.competition_name LIKE ? OR sc.scramble_text LIKE ? OR s.reconstruction_raw LIKE ? OR s.reconstructor LIKE ?)"
      );
      const like = `%${q}%`;
      p.push(like, like, like, like, like, like);
    }

    return {
      whereSql: w.length > 0 ? `WHERE ${w.join(" AND ")}` : "",
      params: p,
    };
  };

  const mainFilter = buildFilter();
  const whereSql = mainFilter.whereSql;
  const params = mainFilter.params;

  let orderBy = "s.solve_date DESC, s.id DESC";
  if (sort === "time_asc") orderBy = "CASE WHEN s.is_dnf = 1 OR s.time_centis IS NULL THEN 1 ELSE 0 END, s.time_centis ASC";
  else if (sort === "tps_desc") orderBy = "COALESCE(s.tps, 0) DESC";
  else if (sort === "stm_asc") orderBy = "COALESCE(s.stm, 9999) ASC";

  const countRow = await c.env.DB.prepare(
    `SELECT COUNT(*) as total
     FROM solves s
     JOIN scrambles sc ON sc.id = s.scramble_id
     LEFT JOIN wca_persons p ON p.wca_id = s.solver_wca_id
     ${whereSql}`
  )
    .bind(...params)
    .first<{ total: number }>();

  const rows = await c.env.DB.prepare(
    `SELECT
       s.*,
       sc.scramble_text,
       p.avatar_url AS solver_avatar,
       p.country_iso2 AS solver_country,
       (SELECT COUNT(*) FROM solves s2 WHERE s2.scramble_id = s.scramble_id) AS sibling_count
     FROM solves s
     JOIN scrambles sc ON sc.id = s.scramble_id
     LEFT JOIN wca_persons p ON p.wca_id = s.solver_wca_id
     ${whereSql}
     ORDER BY ${orderBy}
     LIMIT ? OFFSET ?`
  )
    .bind(...params, limit, offset)
    .all<SolveRecord>();

  const eventsFilter = buildFilter("event");
  const methodsFilter = buildFilter("method");
  const solversFilter = buildFilter("solver");
  const countriesFilter = buildFilter("country");

  const methodWhereSql = methodsFilter.whereSql
    ? `${methodsFilter.whereSql} AND s.method IS NOT NULL AND s.method != ''`
    : "WHERE s.method IS NOT NULL AND s.method != ''";
  const countryWhereSql = countriesFilter.whereSql
    ? `${countriesFilter.whereSql} AND p.country_iso2 IS NOT NULL AND TRIM(p.country_iso2) != ''`
    : "WHERE p.country_iso2 IS NOT NULL AND TRIM(p.country_iso2) != ''";

  const [eventsFacet, methodsFacet, solversFacet, countriesFacet, totalSolversRow] = await Promise.all([
    c.env.DB.prepare(
      `SELECT s.event, COUNT(*) as count
       FROM solves s
       JOIN scrambles sc ON sc.id = s.scramble_id
       LEFT JOIN wca_persons p ON p.wca_id = s.solver_wca_id
       ${eventsFilter.whereSql}
       GROUP BY s.event
       ORDER BY count DESC`
    )
      .bind(...eventsFilter.params)
      .all<{ event: string; count: number }>(),
    c.env.DB.prepare(
      `SELECT s.method, COUNT(*) as count
       FROM solves s
       JOIN scrambles sc ON sc.id = s.scramble_id
       LEFT JOIN wca_persons p ON p.wca_id = s.solver_wca_id
       ${methodWhereSql}
       GROUP BY s.method
       ORDER BY count DESC`
    )
      .bind(...methodsFilter.params)
      .all<{ method: string; count: number }>(),
    c.env.DB.prepare(
      `SELECT s.solver_name, s.solver_wca_id, p.avatar_url AS solver_avatar, p.country_iso2 AS solver_country, COUNT(*) as count
       FROM solves s
       JOIN scrambles sc ON sc.id = s.scramble_id
       LEFT JOIN wca_persons p ON p.wca_id = s.solver_wca_id
       ${solversFilter.whereSql}
       GROUP BY s.solver_name
       ORDER BY count DESC
       LIMIT 40`
    )
      .bind(...solversFilter.params)
      .all<{
        solver_name: string;
        solver_wca_id: string | null;
        solver_avatar: string | null;
        solver_country: string | null;
        count: number;
      }>(),
    c.env.DB.prepare(
      `SELECT UPPER(p.country_iso2) AS country, COUNT(*) as count
       FROM solves s
       JOIN scrambles sc ON sc.id = s.scramble_id
       JOIN wca_persons p ON p.wca_id = s.solver_wca_id
       ${countryWhereSql}
       GROUP BY UPPER(p.country_iso2)
       ORDER BY count DESC`
    )
      .bind(...countriesFilter.params)
      .all<{ country: string; count: number }>(),
    c.env.DB.prepare(
      `SELECT COUNT(DISTINCT s.solver_name) as count
       FROM solves s
       JOIN scrambles sc ON sc.id = s.scramble_id
       LEFT JOIN wca_persons p ON p.wca_id = s.solver_wca_id
       ${solversFilter.whereSql}`
    )
      .bind(...solversFilter.params)
      .first<{ count: number }>(),
  ]);

  const payload = {
    items: rows.results,
    total: countRow?.total ?? 0,
    total_solvers: totalSolversRow?.count ?? solversFacet.results.length,
    page,
    limit,
    facets: {
      events: eventsFacet.results,
      methods: methodsFacet.results,
      solvers: solversFacet.results,
      countries: countriesFacet.results,
    },
  };

  await c.env.CACHE.put(kvKey, JSON.stringify(payload), { expirationTtl: 1800 }); // 30 min KV cache
  return c.json(payload);
});

solvesRoutes.get("/:id", async (c) => {
  const id = parseInt(c.req.param("id"), 10);
  if (Number.isNaN(id)) return c.json({ error: "Invalid solve ID" }, 400);

  const solve = await c.env.DB.prepare(
    `SELECT s.*, sc.scramble_text, sc.competition_id AS scramble_comp_id, sc.competition_name AS scramble_comp_name, sc.round_name AS scramble_round,
            p.avatar_url AS solver_avatar, p.country_iso2 AS solver_country
     FROM solves s
     JOIN scrambles sc ON sc.id = s.scramble_id
     LEFT JOIN wca_persons p ON p.wca_id = s.solver_wca_id
     WHERE s.id = ?`
  )
    .bind(id)
    .first<SolveRecord & { scramble_comp_id?: string | null; scramble_comp_name?: string | null; scramble_round?: string | null }>();

  if (!solve) return c.json({ error: "Solve not found" }, 404);

  const [siblings, algs] = await Promise.all([
    c.env.DB.prepare(
      `SELECT s.id, s.solver_name, s.solver_wca_id, p.avatar_url AS solver_avatar, p.country_iso2 AS solver_country, s.time_display, s.time_centis, s.method, s.stm, s.tps, s.solve_date, s.reconstructor
       FROM solves s
       LEFT JOIN wca_persons p ON p.wca_id = s.solver_wca_id
       WHERE s.scramble_id = ? AND s.id != ?
       ORDER BY COALESCE(s.time_centis, 999999) ASC`
    )
      .bind(solve.scramble_id, solve.id)
      .all(),
    c.env.DB.prepare("SELECT * FROM alg_occurrences WHERE solve_id = ? ORDER BY id ASC")
      .bind(solve.id)
      .all<AlgOccurrenceRecord>(),
  ]);

  return c.json({
    solve,
    siblings: siblings.results,
    algs: algs.results,
  });
});

solvesRoutes.post("/", async (c) => {
  const body = await c.req.json<{
    event: string;
    scramble_id?: number;
    scramble_text?: string;
    solver_name: string;
    solver_wca_id?: string | null;
    time_display: string;
    method?: string;
    solve_date?: string;
    competition_id?: string | null;
    competition_name?: string | null;
    round_name?: string | null;
    reconstructor?: string | null;
    video_url?: string | null;
    tags?: string[];
    reconstruction_raw: string;
  }>();

  if (!body.event || !body.solver_name?.trim() || !body.reconstruction_raw?.trim()) {
    return c.json({ error: "event, solver_name, and reconstruction_raw are required" }, 400);
  }

  let scrambleId = body.scramble_id;
  if (!scrambleId) {
    if (!body.scramble_text?.trim()) {
      return c.json({ error: "Either scramble_id or scramble_text is required" }, 400);
    }
    const cleanScramble = normalizeScrambleText(body.scramble_text);
    const hash = computeScrambleHash(body.event, cleanScramble);

    const existing = await c.env.DB.prepare(
      "SELECT id FROM scrambles WHERE event = ? AND canonical_hash = ?"
    )
      .bind(body.event, hash)
      .first<{ id: number }>();

    if (existing) {
      scrambleId = existing.id;
    } else {
      const inserted = await c.env.DB.prepare(
        `INSERT INTO scrambles (event, scramble_text, canonical_hash, competition_id, competition_name, round_name, source)
         VALUES (?, ?, ?, ?, ?, ?, 'user') RETURNING id`
      )
        .bind(
          body.event,
          cleanScramble,
          hash,
          body.competition_id || null,
          body.competition_name || null,
          body.round_name || null
        )
        .first<{ id: number }>();
      scrambleId = inserted!.id;
    }
  }

  const parsed = parseReconstruction(body.reconstruction_raw, body.event);
  const timeInfo = parseTimeToCentis(body.time_display || "DNF");
  const tps =
    timeInfo.centis && timeInfo.centis > 0 && parsed.totalStm > 0
      ? Number(((parsed.totalStm / timeInfo.centis) * 100).toFixed(2))
      : null;

  const solveDate = body.solve_date || new Date().toISOString().slice(0, 10);
  const tagsJson = JSON.stringify(Array.isArray(body.tags) ? body.tags : []);

  const created = await c.env.DB.prepare(
    `INSERT INTO solves (
      source, scramble_id, event, solver_name, solver_wca_id,
      time_centis, time_display, is_dnf, is_plus2, method,
      solve_date, competition_id, competition_name, reconstructor,
      video_url, tags, reconstruction_raw, stm, etm, tps
    ) VALUES (
      'user', ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?
    ) RETURNING id`
  )
    .bind(
      scrambleId,
      body.event,
      body.solver_name.trim(),
      body.solver_wca_id?.trim() || null,
      timeInfo.centis,
      timeInfo.display,
      timeInfo.isDnf ? 1 : 0,
      timeInfo.isPlus2 ? 1 : 0,
      body.method?.trim() || "CFOP",
      solveDate,
      body.competition_id?.trim() || null,
      body.competition_name?.trim() || null,
      body.reconstructor?.trim() || "Community",
      body.video_url?.trim() || null,
      tagsJson,
      body.reconstruction_raw.trim(),
      parsed.totalStm,
      parsed.totalEtm,
      tps
    )
    .first<{ id: number }>();

  const solveId = created!.id;

  if (parsed.detectedAlgs.length > 0) {
    const stmts = parsed.detectedAlgs.map((alg) =>
      c.env.DB.prepare(
        `INSERT INTO alg_occurrences (
          solve_id, category, case_name, raw_alg, normalized_alg,
          pre_auf, post_auf, move_count, solver_name, solver_wca_id, event
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        solveId,
        alg.category,
        alg.caseName,
        alg.rawAlg,
        alg.normalizedAlg,
        alg.preAuf || null,
        alg.postAuf || null,
        alg.moveCount,
        body.solver_name.trim(),
        body.solver_wca_id?.trim() || null,
        body.event
      )
    );
    await c.env.DB.batch(stmts);
  }

  return c.json(
    {
      id: solveId,
      scramble_id: scrambleId,
      stm: parsed.totalStm,
      etm: parsed.totalEtm,
      tps,
      detected_algs: parsed.detectedAlgs,
    },
    201
  );
});
