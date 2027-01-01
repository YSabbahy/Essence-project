import { openDatabase } from "../src/db.js";

const [username] = process.argv.slice(2);
if (!username || !process.env.DATABASE_URL) {
  console.error("Usage: npm run make-admin -- <username>   (DATABASE_URL must be set)");
  process.exit(1);
}

const db = await openDatabase(process.env.DATABASE_URL);
const { rowCount } = await db.query("UPDATE users SET role = 'admin' WHERE lower(username) = lower($1)", [username]);
console.log(rowCount ? `${username} is now an admin.` : `No user called ${username}. Register first.`);
await db.end();
process.exitCode = rowCount ? 0 : 1;
