import { config } from "dotenv";
import { fileURLToPath } from "node:url";
import { defineConfig } from "drizzle-kit";

config({ path: fileURLToPath(new URL("../../.env", import.meta.url)) });
const migrationUrl = process.env.DATABASE_URL_DIRECT ?? process.env.DATABASE_URL;
if (!migrationUrl) {
  console.warn("DATABASE_URL_DIRECT is not set. Schema generation is local-only; set a direct URL before running migrations.");
}

export default defineConfig({
  schema: "./src/schema/index.ts",
  out: "./migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: migrationUrl ?? "postgresql://localhost:5432/testishlab"
  },
  strict: true,
  verbose: true
});
