import { sql } from "drizzle-orm";
import { bigint, check, index, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

/** One row per game started. The server writes the time, so a player can't fake it. */
export const gameSessions = pgTable("game_sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
});

/** One row per saved score. */
export const scores = pgTable(
  "scores",
  {
    id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    // "unique" means a game can only be saved once.
    sessionId: uuid("session_id")
      .notNull()
      .unique()
      .references(() => gameSessions.id),
    playerName: text("player_name").notNull(),
    score: integer("score").notNull(),
    lines: integer("lines").notNull(),
    level: integer("level").notNull(),
    durationMs: integer("duration_ms").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    // Keeps the scores sorted, so the leaderboard is quick to read.
    index("scores_ranking").on(table.score.desc(), table.createdAt),
    // Letters and numbers, with single spaces between words.
    check(
      "player_name_is_valid",
      sql`${table.playerName} ~ '^[A-Za-z0-9]+( [A-Za-z0-9]+)*$' and length(${table.playerName}) <= 50`,
    ),
    check(
      "numbers_make_sense",
      sql`${table.score} > 0 and ${table.lines} > 0 and ${table.level} > 0 and ${table.durationMs} > 0`,
    ),
  ],
);
