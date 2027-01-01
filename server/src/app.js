import express from "express";
import { requireAdmin } from "./auth.js";
import { authRoutes } from "./routes/auth.js";
import { contactRoutes } from "./routes/contact.js";
import { newsletterRoutes } from "./routes/newsletter.js";
import { orderRoutes } from "./routes/orders.js";
import { productRoutes } from "./routes/products.js";
import { limiter, originGuard } from "./security.js";

export async function createApp(db, {
  production = false,
  allowedOrigins = [],
  crossSiteCookies = false,
  trustProxy = 0,
  apiLimit = 300,
  authLimit = 20,
  writeLimit = 30,
  staticDir,
} = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", trustProxy);

  // No database query here: frequent health checks would keep Neon awake all the time.
  app.get("/api/health", (req, res) => res.json({ ok: true }));

  if (production) {
    app.use((req, res, next) => {
      res.set("Strict-Transport-Security", "max-age=2592000");
      next();
    });
  }

  // Cross-site cookies (e.g. GitHub Pages -> Render) must be None + Secure.
  const cookie = {
    httpOnly: true,
    path: "/",
    secure: production || crossSiteCookies,
    sameSite: crossSiteCookies ? "none" : "lax",
    partitioned: crossSiteCookies,
  };
  const options = { cookie, authLimit, writeLimit };

  app.use("/api", originGuard(allowedOrigins), limiter(apiLimit), express.json({ limit: "20kb" }));
  app.use("/api/auth", await authRoutes(db, options));
  app.use("/api/contact", contactRoutes(db, options));
  app.use("/api/newsletter", newsletterRoutes(db, options));
  app.use("/api/orders", orderRoutes(db, options));
  app.use("/api/products", productRoutes(db));
  // Lets the admin check that TRUST_PROXY gives the visitor's real address.
  app.get("/api/admin/ip", requireAdmin(db), (req, res) => res.json({ ip: req.ip }));

  if (staticDir) app.use(express.static(staticDir));

  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    // 22021: text PostgreSQL cannot store (a NUL character).
    const status = err.code === "22021" ? 400 : (err.status ?? 500);
    if (status >= 500) console.error(err);
    res.status(status).json({ title: status >= 500 ? "Server error." : "Invalid request." });
  });

  return app;
}
