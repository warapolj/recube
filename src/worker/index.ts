import { Hono } from "hono";
import { cors } from "hono/cors";
import { solvesRoutes } from "./routes/solves";
import { scramblesRoutes } from "./routes/scrambles";
import { algsRoutes } from "./routes/algs";
import { competitionsRoutes } from "./routes/competitions";
import { wcaRoutes } from "./routes/wca";

export type AppEnv = {
  Bindings: Env;
};

const app = new Hono<AppEnv>();

app.use("/api/*", cors());

app.get("/api/health", async (c) => {
  const [solves, scrambles, algs, solvers] = await Promise.all([
    c.env.DB.prepare("SELECT COUNT(*) as count FROM solves").first<{ count: number }>(),
    c.env.DB.prepare("SELECT COUNT(*) as count FROM scrambles").first<{ count: number }>(),
    c.env.DB.prepare("SELECT COUNT(*) as count FROM alg_occurrences").first<{ count: number }>(),
    c.env.DB.prepare("SELECT COUNT(DISTINCT solver_name) as count FROM solves").first<{ count: number }>(),
  ]);

  return c.json({
    ok: true,
    service: "recube",
    stats: {
      solves: solves?.count ?? 0,
      scrambles: scrambles?.count ?? 0,
      alg_occurrences: algs?.count ?? 0,
      solvers: solvers?.count ?? 0,
    },
  });
});

app.route("/api/solves", solvesRoutes);
app.route("/api/scrambles", scramblesRoutes);
app.route("/api/algs", algsRoutes);
app.route("/api/competitions", competitionsRoutes);
app.route("/api/wca", wcaRoutes);

app.onError((err, c) => {
  console.error(JSON.stringify({ level: "error", message: err.message, stack: err.stack }));
  return c.json({ error: "Internal server error", detail: err.message }, 500);
});

export default app;
