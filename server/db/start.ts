// npm run db - starts a local PostgreSQL (no installation needed) and keeps it running.
// Press Ctrl+C to stop it. The data stays on disk.
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import EmbeddedPostgres from "embedded-postgres";
import { config } from "../src/config";

// Port, user, password and database name all come from DATABASE_URL.
const url = new URL(config.databaseUrl);
const database = url.pathname.slice(1);

// Kept outside the project folder, so OneDrive does not try to sync database files.
const dataDir =
  process.env.PGDATA_DIR ??
  join(process.env.LOCALAPPDATA ?? join(homedir(), ".local", "share"), "library-system-pgdata");

const postgres = new EmbeddedPostgres({
  databaseDir: dataDir,
  port: Number(url.port || 5432),
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  persistent: true,
  initdbFlags: ["--encoding=UTF8", "--locale=C"],
  onLog: () => {}, // hide PostgreSQL's startup messages
});

async function main(): Promise<void> {
  if (!existsSync(join(dataDir, "PG_VERSION"))) {
    console.log("First run: creating the database files...");
    await postgres.initialise();
  }
  await postgres.start();

  const client = postgres.getPgClient();
  await client.connect();
  const found = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [database]);
  await client.end();
  if (found.rowCount === 0) await postgres.createDatabase(database);

  console.log(`PostgreSQL is running on port ${url.port}, database "${database}".`);
  console.log(`Data folder: ${dataDir}`);
  console.log("Keep this window open. Press Ctrl+C to stop.");
}

main().catch((error: unknown) => {
  console.error("Could not start PostgreSQL (is it already running?)", error ?? "");
  process.exit(1);
});
