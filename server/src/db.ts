import { Pool, types } from "pg";
import { config } from "./config";

// By default pg turns DATE columns into JavaScript Date objects, which can shift
// the day because of time zones. Keep them as "YYYY-MM-DD" strings instead.
types.setTypeParser(types.builtins.DATE, (value) => value);

export const pool = new Pool({ connectionString: config.databaseUrl });

// Without this, restarting the database would crash the server.
pool.on("error", (error) => {
  console.error("Lost a database connection:", error.message);
});
