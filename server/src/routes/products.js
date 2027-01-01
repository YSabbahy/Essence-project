import { Router } from "express";
import { requireAdmin } from "../auth.js";
import { invalid, isInt, isText } from "../validate.js";

const COLUMNS = `id, name, price_cents / 100.0::float8 AS price, old_price_cents / 100.0::float8 AS "oldPrice",
  image_url AS "imageUrl", category, stock`;

const isMoney = (v) =>
  typeof v === "number" && v > 0 && v <= 100_000 && Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;
const toCents = (v) => (v === null ? null : Math.round(v * 100));

// API field -> [column, validator, converter]
const fields = {
  name: ["name", (v) => isText(v, 100)],
  price: ["price_cents", isMoney, toCents],
  oldPrice: ["old_price_cents", (v) => v === null || isMoney(v), toCents],
  imageUrl: ["image_url", (v) => isText(v, 300)],
  category: ["category", (v) => v === "Men" || v === "Women"],
  stock: ["stock", (v) => isInt(v, 0, 100_000)],
};

/** Returns columns and values, or null if the body has an unknown or invalid field. */
function parse(body) {
  const entries = Object.entries(body ?? {});
  if (!entries.length) return null;
  if (!entries.every(([key, value]) => Object.hasOwn(fields, key) && fields[key][1](value))) return null;
  return {
    columns: entries.map(([key]) => fields[key][0]),
    values: entries.map(([key, value]) => (fields[key][2] ? fields[key][2](value) : value)),
  };
}

const parseId = (text) => (/^[1-9]\d{0,8}$/.test(text) ? Number(text) : null);

export function productRoutes(db) {
  const router = Router();
  const admin = requireAdmin(db);

  router.get("/", async (req, res) => {
    const { rows } = await db.query(`SELECT ${COLUMNS} FROM products ORDER BY id`);
    res.json(rows);
  });

  router.post("/", admin, async (req, res) => {
    const data = parse(req.body);
    const required = ["name", "price", "imageUrl", "category", "stock"];
    if (!data || !required.every((key) => key in req.body)) return invalid(res);

    const marks = data.values.map((_, i) => `$${i + 1}`);
    const { rows } = await db.query(
      `INSERT INTO products (${data.columns}) VALUES (${marks}) RETURNING ${COLUMNS}`, data.values);
    res.status(201).json(rows[0]);
  });

  router.patch("/:id", admin, async (req, res) => {
    const id = parseId(req.params.id);
    const data = parse(req.body);
    if (!id || !data) return invalid(res);

    // Column names come from the `fields` list above, never from the request.
    const sets = data.columns.map((column, i) => `${column} = $${i + 2}`);
    const { rows } = await db.query(
      `UPDATE products SET ${sets} WHERE id = $1 RETURNING ${COLUMNS}`, [id, ...data.values]);
    if (!rows.length) return res.sendStatus(404);
    res.json(rows[0]);
  });

  router.delete("/:id", admin, async (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return invalid(res);
    try {
      const { rowCount } = await db.query("DELETE FROM products WHERE id = $1", [id]);
      res.sendStatus(rowCount ? 204 : 404);
    } catch (error) {
      if (error.code !== "23503") throw error;
      res.status(409).json({ message: "This product has orders. Set its stock to 0 instead." });
    }
  });

  return router;
}
