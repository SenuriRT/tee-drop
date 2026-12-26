"use server";

import { refresh } from "next/cache";
import { createSession, insertScore } from "@/leaderboard/data";
import { isGameResult, isName } from "@/leaderboard/rules";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export type SaveResult = { saved: true; place: number } | { saved: false };

/** Called when a game starts. The id is needed later to save the score. */
export async function startSession(): Promise<string> {
  return createSession();
}

/**
 * Saves a score. Anyone can call this with any data, not only our game, so
 * everything is checked here even though the form checks it too.
 */
export async function saveScore(
  sessionId: unknown,
  name: unknown,
  result: unknown,
): Promise<SaveResult> {
  const isValidId = typeof sessionId === "string" && UUID.test(sessionId);
  if (!isValidId || !isName(name) || !isGameResult(result)) return { saved: false };

  const place = await insertScore(sessionId, name, result);
  if (place === null) return { saved: false };

  // Sends the new leaderboard back together with this answer.
  refresh();
  return { saved: true, place };
}
