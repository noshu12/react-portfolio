// Auto-switches the Prisma datasource provider based on DATABASE_URL.
//
// - Local dev:  DATABASE_URL="file:./dev.db"        -> provider "sqlite"
// - Production: DATABASE_URL="postgresql://..."     -> provider "postgresql"
//               (Supabase/Neon) + directUrl = env("DIRECT_URL") for
//               migrations/db push through Supabase's connection pooler.
//
// Runs automatically on `postinstall` and before `build`, so the same
// repo works locally and on Vercel with no manual schema edit. Only the
// datasource block in prisma/schema.prisma is rewritten; models untouched.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const schemaPath = join(rootDir, "prisma", "schema.prisma");

// npm scripts do not load .env, so read it here when the variable is not
// already in the environment (on Vercel it is, and .env does not exist).
function databaseUrlFromEnvFile() {
  const envPath = join(rootDir, ".env");
  if (!existsSync(envPath)) return "";
  // Last occurrence wins, matching dotenv: a stale DATABASE_URL line left
  // above a newer one must not shadow it.
  let result = "";
  for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*(?:export\s+)?DATABASE_URL\s*=\s*(.*)\s*$/);
    if (!match) continue;
    let value = match[1].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    result = value;
  }
  return result;
}

const url = process.env.DATABASE_URL || databaseUrlFromEnvFile();
const isPostgres = /^postgres(ql)?:\/\//.test(url);

const block = isPostgres
  ? `datasource db {\n  provider  = "postgresql"\n  url       = env("DATABASE_URL")\n  directUrl = env("DIRECT_URL")\n}`
  : `datasource db {\n  provider = "sqlite"\n  url      = env("DATABASE_URL")\n}`;

const schema = readFileSync(schemaPath, "utf8");
const next = schema.replace(/datasource db \{[^}]*\}/, block);
if (next !== schema) {
  writeFileSync(schemaPath, next);
  console.log(`[prepare-schema] provider set to ${isPostgres ? "postgresql" : "sqlite"}`);
} else {
  console.log(`[prepare-schema] provider already ${isPostgres ? "postgresql" : "sqlite"}`);
}
