import { existsSync } from "node:fs";
import { defineConfig } from "drizzle-kit";

// Nilai yang sudah ada di environment tidak ditimpa oleh .env.local.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL! },
});
