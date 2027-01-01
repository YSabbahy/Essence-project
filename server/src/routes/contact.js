import { Router } from "express";
import { limiter } from "../security.js";
import { invalid, isEmail, isText } from "../validate.js";

export function contactRoutes(db, { writeLimit }) {
  const router = Router();

  router.post("/", limiter(writeLimit, db, "contact"), async (req, res) => {
    const { name, email, subject = "", message } = req.body ?? {};
    const valid =
      isText(name, 100) && isEmail(email) &&
      typeof subject === "string" && subject.length <= 50 &&
      isText(message, 2000);
    if (!valid) return invalid(res);

    await db.query("INSERT INTO contact_messages (name, email, subject, message) VALUES ($1, $2, $3, $4)",
      [name, email, subject, message]);
    res.status(200).end();
  });

  return router;
}
