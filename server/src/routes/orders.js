import { Router } from "express";
import { findSessionUser, requireAdmin, requireUser, sha256 } from "../auth.js";
import { transaction } from "../db.js";
import { limiter } from "../security.js";
import { invalid, isEmail, isInt, isText } from "../validate.js";

const COLUMNS = `o.id, o.user_id AS "userId", o.product_id AS "productId", p.name AS "productName",
  o.quantity, o.total_cents / 100.0::float8 AS total, o.created_at AS "createdAt"`;
const FROM = "FROM orders o JOIN products p ON p.id = o.product_id";

class OrderError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function placeOrder(db, key, userId, order) {
  const { productId, quantity, customerName, email, phone, address } = order;
  const hash = sha256(JSON.stringify([userId, productId, quantity, customerName, email, phone, address]));

  return transaction(db, async (client) => {
    const { rows: [product] } = await client.query("SELECT price_cents FROM products WHERE id = $1", [productId]);
    if (!product) throw new OrderError(404, "Product not found.");

    // Claim the key first. A parallel request with the same key waits here until we commit or roll back.
    const { rows: [created] } = await client.query(
      `INSERT INTO orders (user_id, product_id, quantity, total_cents, customer_name, email, phone,
                           address, idempotency_key, request_hash)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       ON CONFLICT (idempotency_key) DO NOTHING
       RETURNING id, total_cents`,
      [userId, productId, quantity, product.price_cents * quantity, customerName, email, phone, address, key, hash],
    );

    if (!created) {
      const { rows: [first] } = await client.query(
        "SELECT id, total_cents, request_hash FROM orders WHERE idempotency_key = $1", [key]);
      if (first.request_hash !== hash)
        throw new OrderError(422, "This Idempotency-Key was already used for a different order.");
      return { id: first.id, total: first.total_cents / 100 };
    }

    // Check and decrement in one statement: the row lock means two buyers cannot take the same piece.
    const { rowCount } = await client.query(
      "UPDATE products SET stock = stock - $2 WHERE id = $1 AND stock >= $2", [productId, quantity]);
    if (!rowCount) throw new OrderError(409, "Sold out: not enough stock."); // Rolls the order back.

    return { id: created.id, total: created.total_cents / 100 };
  });
}

export function orderRoutes(db, { writeLimit }) {
  const router = Router();

  router.post("/", limiter(writeLimit, db, "orders"), async (req, res) => {
    const key = req.get("Idempotency-Key");
    if (!/^[\w-]{8,100}$/.test(key ?? ""))
      return res.status(400).json({ message: "A valid Idempotency-Key header is required." });

    const body = req.body ?? {};
    const valid =
      isInt(body.productId, 1) && isInt(body.quantity, 1, 20) &&
      isText(body.customerName, 100) && isEmail(body.email) &&
      isText(body.phone, 20, 8) && isText(body.address, 300);
    if (!valid) return invalid(res);

    // Guests can still order; the owner comes from the session, never from the body.
    const user = await findSessionUser(db, req);
    try {
      res.json(await placeOrder(db, key, user?.id ?? null, body));
    } catch (error) {
      if (!(error instanceof OrderError)) throw error;
      res.status(error.status).json({ message: error.message });
    }
  });

  router.get("/mine", requireUser(db), async (req, res) => {
    const { rows } = await db.query(
      `SELECT ${COLUMNS} ${FROM} WHERE o.user_id = $1 ORDER BY o.id DESC`, [req.user.id]);
    res.json(rows);
  });

  // Admin only: every order, 50 per page, newest first.
  router.get("/", requireAdmin(db), async (req, res) => {
    const page = Math.min(Math.max(Number.parseInt(req.query.page, 10) || 1, 1), 100_000);
    const { rows } = await db.query(
      `SELECT ${COLUMNS}, o.customer_name AS "customerName", o.email, o.phone, o.address ${FROM}
       ORDER BY o.id DESC LIMIT 50 OFFSET $1`, [(page - 1) * 50]);
    res.json(rows);
  });

  return router;
}
