import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { ArrowUpDown, Award, Calendar, MapPin, Search, Trophy, Users } from "lucide-react";
import { ModernSelect } from "../components/ModernSelect";
import { EventBadge } from "../components/EventBadge";
import { CubeLoader } from "../components/CubeLoader";
import { countryToFlag, countryToName } from "../../shared/countries";

interface CompetitionItem {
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

interface CompetitionsResponse {
  items: CompetitionItem[];
  total: number;
  page: number;
  limit: number;
  counts: {
    all: number;
    official: number;
    non_official: number;
  };
}

export function CompetitionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const type = searchParams.get("type") ?? "all";
  const q = searchParams.get("q") ?? "";
  const sort = searchParams.get("sort") ?? "date_desc";
  const page = parseInt(searchParams.get("page") ?? "1", 10);

  const [searchInput, setSearchInput] = useState(q);
  const [data, setData] = useState<CompetitionsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSearchInput(q);
  }, [q]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    const params = new URLSearchParams({ type, sort, page: String(page) });
    if (q) params.set("q", q);

    fetch(`/api/competitions?${params.toString()}`, { signal: controller.signal })
      .then((r) => r.json() as Promise<CompetitionsResponse>)
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name !== "AbortError") setLoading(false);
      });

    return () => controller.abort();
  }, [type, q, sort, page]);

  const updateParam = (key: string, val: string) => {
    const next = new URLSearchParams(searchParams);
    if (val) next.set(key, val);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setSearchParams(next, { replace: true });
  };

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Competitions</h1>
        <p className="text-sm text-zinc-400">
          Browse all solve reconstructions grouped by competition — separated into Official WCA competitions and Non-Official events (e.g. Monkey League, practice).
        </p>
      </div>

      {/* Type Tabs + Search + Sort */}
      <section className="space-y-3 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "all", label: "All Competitions", count: data?.counts.all },
            { id: "official", label: "Official WCA", count: data?.counts.official },
            { id: "non-official", label: "Non-Official", count: data?.counts.non_official },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => updateParam("type", tab.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                type === tab.id
                  ? "bg-emerald-500 text-zinc-950"
                  : "bg-zinc-900 text-zinc-300 ring-1 ring-zinc-800 hover:bg-zinc-800"
              }`}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span className="ml-1.5 opacity-70">({tab.count.toLocaleString()})</span>
              )}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <form
            className="relative sm:col-span-8"
            onSubmit={(e) => {
              e.preventDefault();
              updateParam("q", searchInput.trim());
            }}
          >
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => {
                const val = e.target.value;
                setSearchInput(val);
                if (val === "" && q !== "") updateParam("q", "");
              }}
              placeholder="Search competition name, city, or country..."
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 py-2 pl-9 pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
          </form>

          <div className="sm:col-span-4">
            <ModernSelect
              ariaLabel="Sort competitions"
              value={sort}
              onChange={(val) => updateParam("sort", val)}
              icon={<ArrowUpDown className="h-4 w-4" />}
              options={[
                { value: "solves_desc", label: "Most Reconstructions" },
                { value: "date_desc", label: "Newest First" },
              ]}
            />
          </div>
        </div>
      </section>

      {/* Competitions Grid */}
      {loading ? (
        <CubeLoader label="Loading competitions..." />
      ) : !data || data.items.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-10 text-center text-sm text-zinc-400">
          No competitions matched your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.items.map((comp) => (
            <Link
              key={comp.comp_key}
              to={`/recons/competitions/${encodeURIComponent(comp.comp_key)}`}
              className="group flex flex-col justify-between rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4 transition hover:border-emerald-500/40 hover:bg-zinc-900/70"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  {comp.is_official ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-sky-500/15 px-2 py-0.5 text-[11px] font-semibold text-sky-300 ring-1 ring-sky-500/30">
                      <Award className="h-3 w-3" /> Official WCA
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-md bg-zinc-800 px-2 py-0.5 text-[11px] font-medium text-zinc-400">
                      Non-Official
                    </span>
                  )}
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-400">
                    {comp.solve_count.toLocaleString()} recons
                  </span>
                </div>

                <h2 className="line-clamp-2 text-base font-semibold text-white group-hover:text-emerald-300">
                  {comp.competition_name}
                </h2>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-400">
                  {(comp.city || comp.country_iso2) && (
                    <span className="inline-flex items-center gap-1.5">
                      {comp.country_iso2 ? (
                        <span title={countryToName(comp.country_iso2)} className="text-sm leading-none">
                          {countryToFlag(comp.country_iso2)}
                        </span>
                      ) : (
                        <MapPin className="h-3.5 w-3.5 text-zinc-500" />
                      )}
                      <span>
                        {[comp.city, comp.country_iso2 ? countryToName(comp.country_iso2) : null]
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                    </span>
                  )}
                  {(comp.start_date || comp.latest_date) && (
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-500">
                      <Calendar className="h-3 w-3" />
                      {comp.start_date || comp.latest_date}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-zinc-800/70 pt-3 text-xs text-zinc-400">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-zinc-500" /> {comp.solver_count}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Trophy className="h-3.5 w-3.5 text-zinc-500" /> {comp.scramble_count} scrambles
                  </span>
                </div>
                <div className="flex flex-wrap justify-end gap-1">
                  {(comp.events_csv || "")
                    .split(",")
                    .filter(Boolean)
                    .slice(0, 3)
                    .map((ev) => (
                      <EventBadge key={ev} event={ev} variant="subtle" className="px-1.5 py-0.5 text-[10px]" />
                    ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {data && totalPages > 1 && (
        <div className="flex items-center justify-between rounded-2xl border border-zinc-800/80 bg-zinc-900/40 px-4 py-3 text-xs text-zinc-400">
          <span>
            Page {page} of {totalPages} ({data.total.toLocaleString()} competitions)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => updateParam("page", String(page - 1))}
              className="rounded-lg border border-zinc-800 px-3 py-1.5 text-zinc-300 hover:bg-zinc-800 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => updateParam("page", String(page + 1))}
              className="rounded-lg border border-zinc-800 px-3 py-1.5 text-zinc-300 hover:bg-zinc-800 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
