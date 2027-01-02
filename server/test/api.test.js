import { randomUUID } from "node:crypto";
import pg from "pg";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, test } from "vitest";
import { createApp } from "../src/app.js";
import { openDatabase } from "../src/db.js";

// A separate variable on purpose: these tests DELETE every table.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error("Set TEST_DATABASE_URL to an empty, disposable PostgreSQL database.");

const NO_LIMITS = { apiLimit: 10_000, authLimit: 10_000, writeLimit: 10_000 };
const PASSWORD = "secret123";
let db, app;

beforeAll(async () => {
  const setup = new pg.Client({ connectionString: url });
  await setup.connect();
  await setup.query(
    "DROP TABLE IF EXISTS sessions, orders, users, products, contact_messages, newsletter_subscribers, rate_limits CASCADE");
  await setup.end();
  db = await openDatabase(url);
  app = await createApp(db, NO_LIMITS);
});
beforeEach(async () => {
  await db.query("TRUNCATE orders, sessions, users, rate_limits RESTART IDENTITY");
  await db.query("UPDATE products SET stock = 10");
});
afterAll(() => db?.end());

const order = (extra = {}) => ({
  productId: 2, quantity: 1, customerName: "Ali", email: "a@b.co", phone: "01000000000", address: "Fayoum", ...extra,
});
const buy = (body, key = randomUUID(), agent = request(app)) =>
  agent.post("/api/orders").set("Idempotency-Key", key).send(body);
const stock = async (id = 2) => (await db.query("SELECT stock FROM products WHERE id = $1", [id])).rows[0].stock;
const count = async () => (await db.query("SELECT count(*)::int AS n FROM orders")).rows[0].n;

async function signIn(username, role = "user") {
  const agent = request.agent(app);
  await agent.post("/api/auth/register").send({ username, email: `${username}@x.co`, password: PASSWORD }).expect(200);
  await db.query("UPDATE users SET role = $2 WHERE username = $1", [username, role]);
  await agent.post("/api/auth/login").send({ username, password: PASSWORD }).expect(200);
  return agent;
}

describe("stock", () => {
  test("20 buyers, one last piece: exactly one wins", async () => {
    await db.query("UPDATE products SET stock = 1 WHERE id = 2");
    const statuses = (await Promise.all(Array.from({ length: 20 }, () => buy(order())))).map((r) => r.status);
    expect(statuses.filter((s) => s === 200)).toHaveLength(1);
    expect(statuses.filter((s) => s === 409)).toHaveLength(19);
    expect(await stock()).toBe(0);
    expect(await count()).toBe(1);
  });

  test("never sells more than is left", async () => {
    await buy(order({ quantity: 11 })).expect(409);
    expect(await stock()).toBe(10);
    expect(await count()).toBe(0);
  });
});

describe("idempotency", () => {
  test("parallel copies of one request make one order", async () => {
    const key = randomUUID();
    const replies = await Promise.all(Array.from({ length: 10 }, () => buy(order({ quantity: 2 }), key)));
    for (const reply of replies) expect(reply.body).toEqual({ id: replies[0].body.id, total: 120 });
    expect(await count()).toBe(1);
    expect(await stock()).toBe(8);
  });

  test("a retry still succeeds after the product sold out", async () => {
    const key = randomUUID();
    await buy(order({ quantity: 10 }), key).expect(200);
    await buy(order({ quantity: 10 }), key).expect(200);
  });

  test("needs a key, and refuses to reuse one for another order", async () => {
    await request(app).post("/api/orders").send(order()).expect(400);
    const key = randomUUID();
    await buy(order(), key).expect(200);
    await buy(order({ quantity: 2 }), key).expect(422);
  });
});

describe("users and admin", () => {
  test("users see only their own orders; the body cannot set userId", async () => {
    const ali = await signIn("ali");
    const mona = await signIn("mona");
    await buy(order({ userId: 2 }), randomUUID(), ali).expect(200);
    await buy(order()).expect(200); // guest

    const mine = (await ali.get("/api/orders/mine").expect(200)).body;
    expect(mine).toMatchObject([{ userId: 1, productName: "Red Diamond", total: 60 }]);
    expect((await mona.get("/api/orders/mine")).body).toEqual([]);
    await request(app).get("/api/orders/mine").expect(401);
  });

  test("only an admin manages products and sees all orders", async () => {
    const product = { name: "Test", price: 9.99, imageUrl: "x.webp", category: "Men", stock: 1 };
    await request(app).post("/api/products").send(product).expect(401);
    const user = await signIn("ali");
    await user.post("/api/products").send(product).expect(403);
    await user.patch("/api/products/1").send({ price: 1 }).expect(403);
    await user.delete("/api/products/1").expect(403);
    await user.get("/api/orders").expect(403);

    const boss = await signIn("boss", "admin");
    const { body } = await boss.post("/api/products").send(product).expect(201);
    const patched = await boss.patch(`/api/products/${body.id}`).send({ stock: 5 }).expect(200);
    expect(patched.body).toMatchObject({ price: 9.99, stock: 5 });
    await boss.patch(`/api/products/${body.id}`).send({ price: -1 }).expect(400);
    await boss.patch(`/api/products/${body.id}`).send({ constructor: 1 }).expect(400);
    await boss.delete(`/api/products/${body.id}`).expect(204);
    await buy(order()).expect(200);
    await boss.delete("/api/products/2").expect(409);
    expect((await boss.get("/api/orders").expect(200)).body).toHaveLength(1);
  });
});

describe("passwords", () => {
  test("stored hashed, duplicates refused, logout ends the session", async () => {
    const agent = await signIn("ali");
    const { rows } = await db.query("SELECT password_hash FROM users");
    expect(rows[0].password_hash).not.toContain(PASSWORD);
    const again = await agent.post("/api/auth/register").send({ username: "ALI", email: "n@x.co", password: PASSWORD });
    expect(again.body.message).toMatch(/already taken/);
    await agent.get("/api/auth/me").expect(200);
    await agent.post("/api/auth/logout").expect(200);
    expect((await agent.get("/api/auth/me").expect(200)).body.username).toBeNull();
  });

  test("locks after 5 wrong passwords, then opens again", async () => {
    await signIn("ali");
    const login = (password) => request(app).post("/api/auth/login").send({ username: "ali", password });
    await Promise.all(Array.from({ length: 5 }, () => login("wrong").expect(401)));
    await login(PASSWORD).expect(401);
    await db.query("UPDATE users SET locked_until = now() - interval '1 second'");
    await login(PASSWORD).expect(200);
  });
});

test("rate limit returns 429", async () => {
  const limited = await createApp(db, { writeLimit: 3 });
  const send = () => request(limited).post("/api/newsletter").send({ email: "a@b.co" });
  for (let i = 0; i < 3; i++) await send().expect(200);
  await send().expect(429);
});

test("production CORS and cookies", async () => {
  const site = "https://someone.github.io";
  const live = await createApp(db, {
    ...NO_LIMITS, production: true, crossSiteCookies: true, trustProxy: 1, allowedOrigins: [site],
  });
  const preflight = await request(live).options("/api/orders").set("Origin", site).expect(204);
  expect(preflight.headers["access-control-allow-origin"]).toBe(site);
  expect(preflight.headers["access-control-allow-headers"]).toContain("Idempotency-Key");

  await signIn("ali");
  const login = await request(live).post("/api/auth/login").set("Origin", site)
    .send({ username: "ali", password: PASSWORD }).expect(200);
  expect(login.headers["access-control-allow-credentials"]).toBe("true");
  expect(login.headers["set-cookie"][0]).toMatch(/HttpOnly.*Secure.*Partitioned.*SameSite=None/);

  await request(live).post("/api/auth/logout").set("Origin", "https://evil.example").expect(403);
});
