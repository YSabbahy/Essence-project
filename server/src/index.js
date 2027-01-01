import { fileURLToPath } from "node:url";
import { createApp } from "./app.js";
import { openDatabase } from "./db.js";

const { DATABASE_URL, PORT, CORS_ORIGINS, COOKIE_CROSS_SITE, TRUST_PROXY } = process.env;
if (!DATABASE_URL) throw new Error("DATABASE_URL is not set. See server/.env.example.");

const production = !process.argv.includes("--dev");
const port = Number(PORT) || 5274;

const db = await openDatabase(DATABASE_URL);
const app = await createApp(db, {
  production,
  // In development the Vite proxy forwards the browser's origin.
  allowedOrigins: CORS_ORIGINS
    ? CORS_ORIGINS.split(",").map((o) => o.trim().replace(/\/$/, ""))
    : production ? [] : ["http://localhost:5173", "http://127.0.0.1:5173"],
  crossSiteCookies: COOKIE_CROSS_SITE === "true",
  trustProxy: Number(TRUST_PROXY) || 0,
  staticDir: fileURLToPath(new URL("../../dist", import.meta.url)),
});

app.listen(port, (error) => {
  if (error) throw error;
  console.log(`API running on port ${port}${production ? "" : " (development)"}`);
});
