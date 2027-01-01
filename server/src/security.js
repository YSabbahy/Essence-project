import { rateLimit } from "express-rate-limit";

export const limiter = (limit) =>
  rateLimit({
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
