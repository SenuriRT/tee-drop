import { defineConfig } from "drizzle-kit";

// Next.js reads .env.local by itself. This tool runs outside Next.js.
process.loadEnvFile(".env.local");

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  // Changing tables needs a direct connection. The app itself uses the shared one.
  dbCredentials: { url: process.env.DATABASE_URL_UNPOOLED! },
});
