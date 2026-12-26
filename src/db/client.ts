import "server-only";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";

// Kept on globalThis, because editing a file in development runs this module again
// and would open more connections each time.
const store = globalThis as typeof globalThis & { teeDropDb?: PostgresJsDatabase };

/** The database. It connects on first use, so building the app doesn't need it. */
export function getDb(): PostgresJsDatabase {
  if (!store.teeDropDb) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is missing. Run `neon env pull` to create .env.local.");
    // Neon shares connections between requests, so statements can't be kept prepared on one.
    store.teeDropDb = drizzle(postgres(url, { prepare: false, max: 5, idle_timeout: 20 }));
  }
  return store.teeDropDb;
}
