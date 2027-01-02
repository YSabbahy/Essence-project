import { Router } from "express";
import { COOKIE, SESSION_MS, createSession, deleteSession, findSessionUser, hashPassword, verifyPassword } from "../auth.js";
import { limiter } from "../security.js";
import { invalid, isEmail, isText } from "../validate.js";

const MAX_FAILURES = 5;
const LOCKOUT = "5 minutes";

export async function authRoutes(db, { cookie, authLimit }) {
  const router = Router();
  const guard = limiter(authLimit, db, "auth");
  // Checked for unknown usernames, so response time does not reveal which names exist.
  const dummyHash = await hashPassword("no-such-user");

  router.post("/register", guard, async (req, res) => {
    const { username, email, password } = req.body ?? {};
    if (!isText(username, 256) || !isEmail(email) || !isText(password, 128)) return invalid(res);

    const errors = [];
    if (!/^[a-zA-Z0-9\-._@+]+$/.test(username))
      errors.push(`Username '${username}' is invalid, can only contain letters or digits.`);
    if (password.length < 8) errors.push("Passwords must be at least 8 characters.");
    if (!/[0-9]/.test(password)) errors.push("Passwords must have at least one digit ('0'-'9').");
    if (!/[a-z]/.test(password)) errors.push("Passwords must have at least one lowercase ('a'-'z').");
    if (errors.length) return res.status(400).json({ message: errors.join(" ") });

    try {
      await db.query("INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3)",
        [username, email, await hashPassword(password)]);
    } catch (error) {
      if (error.code !== "23505") throw error;
      const what = error.constraint === "users_email" ? `Email '${email}'` : `Username '${username}'`;
      return res.status(400).json({ message: `${what} is already taken.` });
    }
    res.json({ username });
  });

  router.post("/login", guard, async (req, res) => {
    const { username, password } = req.body ?? {};
    if (!isText(username, 256) || !isText(password, 128)) return invalid(res);

    const wrong = () => res.status(401).json({ message: "Wrong username or password." });
    const { rows: [user] } = await db.query("SELECT * FROM users WHERE lower(username) = lower($1)", [username]);
    const correct = await verifyPassword(password, user?.password_hash ?? dummyHash);
    if (!user) return wrong();

    if (!correct) {
      // One statement, so that parallel guesses are all counted.
      await db.query(
        `UPDATE users SET
           failed_logins = CASE WHEN failed_logins + 1 >= $2 THEN 0 ELSE failed_logins + 1 END,
           locked_until = CASE WHEN failed_logins + 1 >= $2 THEN now() + $3::interval ELSE locked_until END
         WHERE id = $1`,
        [user.id, MAX_FAILURES, LOCKOUT],
      );
      return wrong();
    }

    // Succeeds only if the account is not locked right now.
    const { rowCount } = await db.query(
      `UPDATE users SET failed_logins = 0
       WHERE id = $1 AND (locked_until IS NULL OR locked_until <= now())`,
      [user.id],
    );
    if (!rowCount) return wrong();

    res.cookie(COOKIE, await createSession(db, user.id), { ...cookie, maxAge: SESSION_MS });
    res.json({ username: user.username });
  });

  // A visitor who is not signed in is normal, so this is not an error status.
  router.get("/me", async (req, res) => {
    const user = await findSessionUser(db, req);
    res.json({ username: user?.username ?? null, role: user?.role ?? null });
  });

  router.post("/logout", async (req, res) => {
    await deleteSession(db, req);
    res.clearCookie(COOKIE, cookie);
    res.status(200).end();
  });

  return router;
}
