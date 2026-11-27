import { config } from "dotenv";
import { fileURLToPath } from "node:url";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";

config({ path: fileURLToPath(new URL("../../../.env", import.meta.url)) });
const connectionString = process.env.DATABASE_URL_DIRECT;
if (!connectionString) {
  throw new Error("DATABASE_URL_DIRECT is required. Use the direct (non-pooled) Neon connection for migrations.");
}

const pool = new Pool({ connectionString, max: 1, connectionTimeoutMillis: 5_000 });
try {
  const db = drizzle(pool);
  const migrationsFolder = fileURLToPath(new URL("../migrations", import.meta.url));
  await migrate(db, { migrationsFolder });
  console.info("Testishlab database migrations completed.");
} finally {
  await pool.end();
}
