import { Router } from "express";
import { limiter } from "../security.js";
import { invalid, isEmail } from "../validate.js";

export function newsletterRoutes(db, { writeLimit }) {
  const router = Router();

  router.post("/", limiter(writeLimit, db, "newsletter"), async (req, res) => {
    const { email } = req.body ?? {};
    if (!isEmail(email)) return invalid(res);

    await db.query("INSERT INTO newsletter_subscribers (email) VALUES ($1) ON CONFLICT DO NOTHING",
      [email.trim().toLowerCase()]);
    res.status(200).end();
  });

  return router;
}
