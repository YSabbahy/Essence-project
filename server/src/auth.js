import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt);

export const COOKIE = "essence_session";
export const SESSION_MS = 14 * 24 * 60 * 60 * 1000;

export const sha256 = (text) => createHash("sha256").update(text).digest("hex");

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await scryptAsync(password, salt, 64);
  return `${salt.toString("hex")}:${key.toString("hex")}`;
}

export async function verifyPassword(password, stored) {
  const [salt, key] = stored.split(":").map((part) => Buffer.from(part, "hex"));
  return timingSafeEqual(await scryptAsync(password, salt, key.length), key);
}

export const readToken = (req) =>
  req.headers.cookie?.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([a-f0-9]{64})`))?.[1];

export async function createSession(db, userId) {
  const token = randomBytes(32).toString("hex");
  await db.query("DELETE FROM sessions WHERE expires_at <= now()");
  // Only the hash is stored, so a leaked database does not leak live sessions.
  await db.query("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)",
    [sha256(token), userId, new Date(Date.now() + SESSION_MS)]);
  return token;
}

export async function findSessionUser(db, req) {
  const token = readToken(req);
  if (!token) return undefined;
  const { rows } = await db.query(
    `SELECT u.id, u.username, u.role FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > now()`,
    [sha256(token)],
  );
  return rows[0];
}

export async function deleteSession(db, req) {
  const token = readToken(req);
  if (token) await db.query("DELETE FROM sessions WHERE token_hash = $1", [sha256(token)]);
}

export const requireUser = (db) => async (req, res, next) => {
  req.user = await findSessionUser(db, req);
  if (!req.user) return res.sendStatus(401);
  next();
};

export const requireAdmin = (db) => [
  requireUser(db),
  (req, res, next) => (req.user.role === "admin" ? next() : res.sendStatus(403)),
];
