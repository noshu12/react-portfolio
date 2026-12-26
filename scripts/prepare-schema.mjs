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
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const schemaPath = join(dirname(fileURLToPath(import.meta.url)), "..", "prisma", "schema.prisma");
const url = process.env.DATABASE_URL || "";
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
