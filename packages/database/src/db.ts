import { config } from "dotenv";
import { fileURLToPath } from "node:url";
import { Pool } from "pg";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { sql } from "drizzle-orm";
import * as schema from "./schema/index.js";

config({ path: fileURLToPath(new URL("../../../.env", import.meta.url)) });
const connectionString = process.env.DATABASE_URL;
let pool: Pool | undefined;
let database: NodePgDatabase<typeof schema> | undefined;

function getPool(): Pool {
  if (!connectionString) throw new Error("DATABASE_URL is not configured.");
  if (!pool) {
    pool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
      allowExitOnIdle: false
    });
    pool.on("error", (error) => console.error("Unexpected PostgreSQL pool error:", error.message));
  }
  return pool;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(connectionString);
}

export function getDatabase(): NodePgDatabase<typeof schema> {
  database ??= drizzle(getPool(), { schema });
  return database;
}

export async function checkDatabaseConnection(): Promise<boolean> {
  if (!connectionString) return false;
  try {
    await getDatabase().execute(sql`select 1`);
    return true;
  } catch {
    return false;
  }
}

export async function closeDatabase(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = undefined;
    database = undefined;
  }
}
