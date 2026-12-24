import { and, eq, sql } from "drizzle-orm";
import type { Tx } from "../db/client";
import { eventCounts, playerAchievements, playerQuests } from "../db/schema";
import { giveReward } from "./grants";
import type { GameEvent, QuestRow, AchievementId } from "../../../shared/src/index";
import {
  ACHIEVEMENTS,
  addProgress,
  dayKey,
  earnedAchievements,
  eventKeys,
  getQuest,
  liveQuests,
} from "../../../shared/src/index";

export async function loadQuests(tx: Tx, playerId: number): Promise<QuestRow[]> {
  const rows = await tx
    .select()
    .from(playerQuests)
    .where(eq(playerQuests.playerId, playerId));
  return rows as QuestRow[];
}

export async function loadCounts(tx: Tx, playerId: number): Promise<Record<string, number>> {
  const rows = await tx
    .select()
    .from(eventCounts)
    .where(eq(eventCounts.playerId, playerId));
  return Object.fromEntries(rows.map((r) => [r.key, Number(r.count)]));
}

export async function loadAchievements(tx: Tx, playerId: number): Promise<string[]> {
  const rows = await tx
    .select({ achievementId: playerAchievements.achievementId })
    .from(playerAchievements)
    .where(eq(playerAchievements.playerId, playerId));
  return rows.map((r) => r.achievementId);
}

export async function recordEvents(
  tx: Tx,
  playerId: number,
  events: GameEvent[],
  now: number,
): Promise<string[]> {
  if (events.length === 0) return [];

  // (b) Increment event counts for every event key.
  for (const event of events) {
    const keys = eventKeys(event);
    for (const key of keys) {
      await tx
        .insert(eventCounts)
        .values({ playerId, key, count: event.qty })
        .onConflictDoUpdate({
          target: [eventCounts.playerId, eventCounts.key],
          set: { count: sql`${eventCounts.count} + ${event.qty}` },
        });
    }
  }

  // (c) Advance active quests whose progress changes.
  const allQuests = await loadQuests(tx, playerId);
  const day = dayKey(now);
  const quests = liveQuests(allQuests, day);
  for (const quest of quests) {
    if (quest.status !== "active") continue;
    if (!getQuest(quest.questId)) continue;
    let newProgress = quest.progress.slice();
    for (const event of events) {
      newProgress = addProgress(quest.questId, newProgress, event);
    }
    if (newProgress.every((v, i) => v === quest.progress[i])) continue;
    await tx
      .update(playerQuests)
      .set({ progress: newProgress })
      .where(and(eq(playerQuests.playerId, playerId), eq(playerQuests.questId, quest.questId)));
  }

  // (d) Check for newly earned achievements.
  const counts = await loadCounts(tx, playerId);
  const have = await loadAchievements(tx, playerId);
  const earned = earnedAchievements(counts, have);
  const result: string[] = [];

  for (const id of earned) {
    const rows = await tx
      .insert(playerAchievements)
      .values({ playerId, achievementId: id })
      .onConflictDoNothing()
      .returning();
    if (rows.length === 0) continue;
    const reward = ACHIEVEMENTS[id as AchievementId].reward;
    await giveReward(tx, playerId, reward);
    result.push(id);
  }

  return result;
}
