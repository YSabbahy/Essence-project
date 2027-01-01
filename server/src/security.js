import { rateLimit } from "express-rate-limit";

/** Keeps the counters in PostgreSQL, so every instance shares them. */
const pgStore = (db, prefix) => ({
  windowMs: 0,
  init({ windowMs }) {
    this.windowMs = windowMs;
  },
  async increment(key) {
    // One statement, so two requests can never read the same count.
    const { rows } = await db.query(
      `INSERT INTO rate_limits AS r (key, hits, reset_at)
       VALUES ($1, 1, now() + $2 * interval '1 millisecond')
       ON CONFLICT (key) DO UPDATE SET
         hits = CASE WHEN r.reset_at <= now() THEN 1 ELSE r.hits + 1 END,
         reset_at = CASE WHEN r.reset_at <= now() THEN EXCLUDED.reset_at ELSE r.reset_at END
       RETURNING hits, reset_at`,
      [prefix + key, this.windowMs],
    );
    return { totalHits: rows[0].hits, resetTime: rows[0].reset_at };
  },
  async decrement(key) {
    await db.query("UPDATE rate_limits SET hits = GREATEST(hits - 1, 0) WHERE key = $1", [prefix + key]);
  },
  async resetKey(key) {
    await db.query("DELETE FROM rate_limits WHERE key = $1", [prefix + key]);
  },
});

export const limiter = (limit, db, name) =>
  rateLimit({
    ...(db && { store: pgStore(db, `${name}:`) }),
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message: "Too many requests. Please try again later." },
  });

/**
 * CORS plus a CSRF check. CORS only stops other sites from reading replies,
 * so requests that change data are also refused when they come from an unknown origin.
 */
export const originGuard = (allowedOrigins) => (req, res, next) => {
  const origin = req.get("Origin");
  res.vary("Origin");
  if (!origin) return next(); // Not a cross-site browser request.

  const listed = allowedOrigins.includes(origin);
  if (listed) {
    res.set({ "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Credentials": "true" });
  }
  if (req.method === "OPTIONS") {
    if (listed) {
      res.set({
        "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE",
        "Access-Control-Allow-Headers": "Content-Type, Idempotency-Key",
        "Access-Control-Max-Age": "600",
      });
    }
    return res.sendStatus(204);
  }

  const sameOrigin = origin === `${req.protocol}://${req.get("host")}`;
  const changesData = !["GET", "HEAD"].includes(req.method);
  if (changesData && !listed && !sameOrigin) return res.status(403).json({ message: "Origin not allowed." });
  next();
};
