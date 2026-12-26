import "server-only";
import { and, count, desc, eq, gt, lt, or, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { gameSessions, scores } from "@/db/schema";
import { isBelievable, type GameResult } from "./rules";

const LEADERBOARD_SIZE = 10;

export interface LeaderboardRow {
  readonly id: number;
  readonly playerName: string;
  readonly score: number;
}

/** The best scores. When two are equal, the older one comes first. */
export async function getTopScores(): Promise<LeaderboardRow[]> {
  return getDb()
    .select({ id: scores.id, playerName: scores.playerName, score: scores.score })
    .from(scores)
    .orderBy(desc(scores.score), scores.createdAt)
    .limit(LEADERBOARD_SIZE);
}

/** Writes down that a game started, and returns its id. */
export async function createSession(): Promise<string> {
  const [session] = await getDb()
    .insert(gameSessions)
    .values({})
    .returning({ id: gameSessions.id });
  return session.id;
}

/** Saves a score and returns its place, or null when the score can't be accepted. */
export async function insertScore(
  sessionId: string,
  playerName: string,
  result: GameResult,
): Promise<number | null> {
  const db = getDb();
  const [session] = await db
    .select({
      // The database compares its own times, so no other clock matters.
      elapsedMs: sql<number>`extract(epoch from now() - ${gameSessions.startedAt}) * 1000`.mapWith(
        Number,
      ),
    })
    .from(gameSessions)
    .where(eq(gameSessions.id, sessionId));
  if (!session || !isBelievable(result, session.elapsedMs)) return null;

  const { score, lines, level, durationMs } = result;
  const [saved] = await db
    .insert(scores)
    .values({ sessionId, playerName, score, lines, level, durationMs })
    // This game was saved before, for example by a double click.
    .onConflictDoNothing({ target: scores.sessionId })
    .returning({ id: scores.id });
  if (!saved) return null;

  const [{ better }] = await db
    .select({ better: count() })
    .from(scores)
    .where(or(gt(scores.score, score), and(eq(scores.score, score), lt(scores.id, saved.id))));
  return better + 1;
}
