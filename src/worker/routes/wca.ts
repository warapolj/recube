import { Hono } from "hono";
import type { AppEnv } from "../index";

export const wcaRoutes = new Hono<AppEnv>();

const WCA_API_BASE = "https://www.worldcubeassociation.org/api/v0";

wcaRoutes.get("/persons", async (c) => {
  const q = c.req.query("q")?.trim() || "";
  if (q.length < 2) return c.json({ items: [] });

  const cacheKey = `wca:persons_v2:${q.toLowerCase()}`;
  const cached = await c.env.CACHE.get(cacheKey, "json");
  if (cached) return c.json({ items: cached, cached: true });

  type PersonItem = {
    wca_id: string;
    name: string;
    country_iso2: string | null;
    avatar_url: string | null;
  };

  const resultsMap = new Map<string, PersonItem>();

  try {
    // 1. Check local D1 wca_persons first (instant match for partial/exact WCA IDs & names!)
    const local = await c.env.DB.prepare(
      `SELECT wca_id, name, country_iso2, avatar_url
       FROM wca_persons
       WHERE wca_id LIKE ? OR name LIKE ?
       LIMIT 10`
    )
      .bind(`%${q}%`, `%${q}%`)
      .all<PersonItem>();
    for (const p of local.results) {
      if (p.wca_id) resultsMap.set(p.wca_id, p);
    }

    // 2. If exact 10-char WCA ID, also query WCA /persons/:id directly
    if (/^\d{4}[a-zA-Z]{4}\d{2}$/.test(q)) {
      const directRes = await fetch(`${WCA_API_BASE}/persons/${q.toUpperCase()}`, {
        headers: { Accept: "application/json", "User-Agent": "recube-app/0.2" },
        signal: AbortSignal.timeout(4500),
      });
      if (directRes.ok) {
        const direct = (await directRes.json()) as {
          person?: {
            wca_id: string;
            name: string;
            country_iso2?: string;
            avatar?: { thumb_url?: string };
          };
        };
        if (direct.person?.wca_id) {
          resultsMap.set(direct.person.wca_id, {
            wca_id: direct.person.wca_id,
            name: direct.person.name,
            country_iso2: direct.person.country_iso2 ?? null,
            avatar_url: direct.person.avatar?.thumb_url ?? null,
          });
        }
      }
    }

    // 3. Query WCA /search/users for broader matches
    const res = await fetch(
      `${WCA_API_BASE}/search/users?q=${encodeURIComponent(q)}&persons_table=true`,
      {
        headers: { Accept: "application/json", "User-Agent": "recube-app/0.2" },
        signal: AbortSignal.timeout(4500),
      }
    );
    if (res.ok) {
      const data = (await res.json()) as {
        result?: Array<{
          wca_id?: string;
          name: string;
          country_iso2?: string;
          avatar?: { thumb_url?: string };
        }>;
      };
      for (const u of (data.result ?? []).filter((u) => u.wca_id).slice(0, 15)) {
        if (!resultsMap.has(u.wca_id!)) {
          resultsMap.set(u.wca_id!, {
            wca_id: u.wca_id!,
            name: u.name,
            country_iso2: u.country_iso2 ?? null,
            avatar_url: u.avatar?.thumb_url ?? null,
          });
        }
      }
    }

    const items = Array.from(resultsMap.values()).slice(0, 15);
    await c.env.CACHE.put(cacheKey, JSON.stringify(items), { expirationTtl: 86400 });
    return c.json({ items, cached: false });
  } catch (err) {
    return c.json({ items: Array.from(resultsMap.values()), error: String(err) });
  }
});

wcaRoutes.get("/competitions", async (c) => {
  const q = c.req.query("q")?.trim() || "";
  const page = Math.max(1, parseInt(c.req.query("page") || "1", 10));
  const perPage = Math.min(30, Math.max(1, parseInt(c.req.query("per_page") || "20", 10)));

  if (q.length < 2) {
    const localCacheKey = `wca:comps_local:v1:${page}:${perPage}`;
    const cachedLocal = await c.env.CACHE.get(localCacheKey, "json");
    if (cachedLocal) return c.json(cachedLocal);

    const offset = (page - 1) * perPage;
    const local = await c.env.DB.prepare(
      "SELECT id, name, country_iso2, city, start_date, is_wca FROM wca_competitions ORDER BY start_date DESC LIMIT ? OFFSET ?"
    )
      .bind(perPage + 1, offset)
      .all();

    const hasMore = local.results.length > perPage;
    const items = local.results.slice(0, perPage);
    const payload = { items, page, has_more: hasMore, source: "local" };
    await c.env.CACHE.put(localCacheKey, JSON.stringify(payload), { expirationTtl: 21600 });
    return c.json(payload);
  }

  const cacheKey = `wca:comps_v2:${q.toLowerCase()}:${page}:${perPage}`;
  const cached = await c.env.CACHE.get(cacheKey, "json");
  if (cached) return c.json(cached);

  try {
    const res = await fetch(
      `${WCA_API_BASE}/competitions?q=${encodeURIComponent(q)}&page=${page}&per_page=${perPage}`,
      {
        headers: { Accept: "application/json", "User-Agent": "recube-app/0.2" },
        signal: AbortSignal.timeout(4500),
      }
    );
    if (!res.ok) {
      throw new Error(`WCA API returned ${res.status}`);
    }
    const data = (await res.json()) as Array<{
      id: string;
      name: string;
      country_iso2?: string;
      city?: string;
      start_date?: string;
      end_date?: string;
    }>;
    const items = data.slice(0, perPage).map((comp) => ({
      id: comp.id,
      name: comp.name,
      country_iso2: comp.country_iso2 ?? null,
      city: comp.city ?? null,
      start_date: comp.start_date ?? null,
      end_date: comp.end_date ?? null,
      is_wca: 1,
    }));

    const payload = {
      items,
      page,
      has_more: data.length >= perPage,
      cached: false,
    };
    await c.env.CACHE.put(cacheKey, JSON.stringify(payload), { expirationTtl: 21600 });
    return c.json(payload);
  } catch (err) {
    // Fallback to local D1 wca_competitions if WCA API times out or is unreachable
    const like = `%${q}%`;
    const local = await c.env.DB.prepare(
      "SELECT id, name, country_iso2, city, start_date, is_wca FROM wca_competitions WHERE name LIKE ? OR id LIKE ? OR city LIKE ? ORDER BY start_date DESC LIMIT ?"
    )
      .bind(like, like, like, perPage)
      .all();
    return c.json({
      items: local.results,
      page,
      has_more: false,
      source: "local-fallback",
      error: String(err),
    });
  }
});
