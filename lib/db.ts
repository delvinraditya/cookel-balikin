import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL belum diisi");

// prepare: false wajib untuk connection pooler mode transaksi.
const client = postgres(process.env.DATABASE_URL, {
  prepare: false,
  max: 5,
  idle_timeout: 20,
  connect_timeout: 10,
});

export const db = drizzle(client);
