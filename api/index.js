// Vercel entry point. Locally the API still starts from server/src/index.js.
import { createApp } from "../server/src/app.js";
import { openDatabase } from "../server/src/db.js";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set.");

const db = await openDatabase(process.env.DATABASE_URL);
export default await createApp(db, { production: true, trustProxy: 1 });
