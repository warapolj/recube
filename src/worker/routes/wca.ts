import { Hono } from "hono";
import type { AppEnv } from "../index";

export const wcaRoutes = new Hono<AppEnv>();

const WCA_API_BASE = "https://www.worldcubeassociation.org/api/v0";

wcaRoutes.get("/persons", async (c) => {
  const q = c.req.query("q")?.trim() || "";
  if (q.length < 2) return c.json({ items: [] });

  const cacheKey = `wca:persons:${q.toLowerCase()}`;
  const cached = await c.env.CACHE.get(cacheKey, "json");
  if (cached) return c.json({ items: cached, cached: true });

  try {
    const res = await fetch(
      `${WCA_API_BASE}/search/users?q=${encodeURIComponent(q)}&persons_table=true`,
      { headers: { Accept: "application/json", "User-Agent": "recube-app/0.1" } }
    );
    if (!res.ok) {
      return c.json({ items: [], error: `WCA API returned ${res.status}` });
    }
    const data = (await res.json()) as {
      result?: Array<{
        wca_id?: string;
        name: string;
        country_iso2?: string;
        avatar?: { thumb_url?: string };
      }>;
    };
    const items = (data.result ?? [])
      .filter((u) => u.wca_id)
      .slice(0, 15)
      .map((u) => ({
        wca_id: u.wca_id!,
        name: u.name,
        country_iso2: u.country_iso2 ?? null,
        avatar_url: u.avatar?.thumb_url ?? null,
      }));

    await c.env.CACHE.put(cacheKey, JSON.stringify(items), { expirationTtl: 86400 });
    return c.json({ items, cached: false });
  } catch (err) {
    return c.json({ items: [], error: String(err) });
  }
});

wcaRoutes.get("/competitions", async (c) => {
  const q = c.req.query("q")?.trim() || "";
  if (q.length < 2) {
    const local = await c.env.DB.prepare(
      "SELECT id, name, country_iso2, city, start_date, is_wca FROM wca_competitions ORDER BY start_date DESC LIMIT 20"
    ).all();
    return c.json({ items: local.results, source: "local" });
  }

  const cacheKey = `wca:comps:${q.toLowerCase()}`;
  const cached = await c.env.CACHE.get(cacheKey, "json");
  if (cached) return c.json({ items: cached, cached: true });

  try {
    const res = await fetch(
      `${WCA_API_BASE}/competitions?q=${encodeURIComponent(q)}&per_page=15`,
      { headers: { Accept: "application/json", "User-Agent": "recube-app/0.1" } }
    );
    if (!res.ok) {
      return c.json({ items: [], error: `WCA API returned ${res.status}` });
    }
    const data = (await res.json()) as Array<{
      id: string;
      name: string;
      country_iso2?: string;
      city?: string;
      start_date?: string;
      end_date?: string;
    }>;
    const items = data.slice(0, 15).map((comp) => ({
      id: comp.id,
      name: comp.name,
      country_iso2: comp.country_iso2 ?? null,
      city: comp.city ?? null,
      start_date: comp.start_date ?? null,
      end_date: comp.end_date ?? null,
      is_wca: 1,
    }));

    await c.env.CACHE.put(cacheKey, JSON.stringify(items), { expirationTtl: 21600 });
    return c.json({ items, cached: false });
  } catch (err) {
    return c.json({ items: [], error: String(err) });
  }
});
