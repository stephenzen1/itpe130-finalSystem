// npm run db:setup - creates the tables by running schema.sql
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pool } from "../src/db";

async function main(): Promise<void> {
  await pool.query(readFileSync(join(__dirname, "schema.sql"), "utf8"));
  console.log("Database tables are ready.");
}

main()
  .catch((error: unknown) => {
    console.error("db:setup failed. Is the database running (npm run db)?", error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
