import { QUESTS } from "./content/quests";
import { ACHIEVEMENTS } from "./content/achievements";
import { getQuest } from "./lookup";
import { nameOf } from "./text";
import type { GoalDef, QuestRow, RewardDef, AchievementDef } from "./types";
import { THEME } from "./theme";

export const MAX_ACTIVE_QUESTS = 3;
export const DAILY_COUNT = 3;
export const DAY_TIME_ZONE = "America/Chicago";

const dayFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: DAY_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function dayKey(now: number): string {
  const d = new Date(now);
  const parts = dayFormatter.formatToParts(d);
  const map = new Map(parts.map((p) => [p.type, p.value]));
  return `${map.get("year")}-${map.get("month")}-${map.get("day")}`;
}

function isDailyQuest(id: string): boolean {
  return getQuest(id)?.daily ?? false;
}

function dailyQuestIdsInOrder(): string[] {
  return (Object.keys(QUESTS) as string[]).filter((id) => isDailyQuest(id));
}

export function dailyQuestIds(day: string): string[] {
  const allDaily = dailyQuestIdsInOrder();
  if (allDaily.length === 0) return [];
  const dayNumber = Date.parse(day) / 86400000;
  const start = Math.floor((dayNumber * DAILY_COUNT) % allDaily.length);
  const result: string[] = [];
  for (let i = 0; i < DAILY_COUNT; i++) {
    result.push(allDaily[(start + i) % allDaily.length]);
  }
  return result;
}

export function liveQuests(rows: QuestRow[], day: string): QuestRow[] {
  return rows.filter((row) => {
    if (!isDailyQuest(row.questId)) return true;
    return row.day === day;
  });
}

export function questsFrom(npcId: string, rows: QuestRow[], day: string): string[] {
  const live = liveQuests(rows, day);
  const doneSet = new Set(live.filter((r) => r.status === "done").map((r) => r.questId));
  const todayDailies = new Set(dailyQuestIds(day));
  const result: string[] = [];
  for (const id of Object.keys(QUESTS) as string[]) {
    const def = QUESTS[id as keyof typeof QUESTS];
    if (def.npcId !== npcId) continue;
    if (doneSet.has(id)) continue;
    if (def.daily && !todayDailies.has(id)) continue;
    if (def.after.some((a) => !doneSet.has(a))) continue;
    result.push(id);
  }
  return result;
}

export function acceptProblem(questId: string, rows: QuestRow[], day: string): string | null {
  if (!getQuest(questId)) return "Unknown quest";

  const live = liveQuests(rows, day);
  const doneSet = new Set(live.filter((r) => r.status === "done").map((r) => r.questId));
  const liveMap = new Map(live.map((r) => [r.questId, r]));

  if (isDailyQuest(questId) && !dailyQuestIds(day).includes(questId)) {
    return "Not available today";
  }

  const row = liveMap.get(questId);
  if (row?.status === "done") return "Already done";
  if (row?.status === "active") return "Already active";

  const def = getQuest(questId)!;
  if (def.after.some((a) => !doneSet.has(a))) return "Not available yet";

  if (!def.daily) {
    const activeCount = live.filter(
      (r) => !isDailyQuest(r.questId) && r.status === "active"
    ).length;
    if (activeCount >= MAX_ACTIVE_QUESTS) return "You already have 3 quests";
  }

  return null;
}

export interface GameEvent {
  kind: "make" | "defeat" | "reach";
  id: string;
  qty: number;
}

export function addProgress(
  questId: string,
  progress: number[],
  event: GameEvent,
): number[] {
  const def = getQuest(questId);
  if (!def) return progress.slice();

  const next: number[] = [];
  for (let i = 0; i < def.goals.length; i++) {
    next.push(progress[i] ?? 0);
  }

  for (let i = 0; i < def.goals.length; i++) {
    const goal = def.goals[i];
    if (goal.kind !== event.kind) continue;
    if (goal.id !== undefined && goal.id !== event.id) continue;
    next[i] = Math.min(next[i] + event.qty, goal.count);
  }

  return next;
}

export function goalsMet(
  questId: string,
  progress: number[],
  inventory: Record<string, number>,
): boolean {
  const def = getQuest(questId);
  if (!def) return false;

  for (let i = 0; i < def.goals.length; i++) {
    const goal = def.goals[i];
    if (goal.kind === "bring") {
      if ((inventory[goal.id ?? ""] ?? 0) < goal.count) return false;
    } else {
      if ((progress[i] ?? 0) < goal.count) return false;
    }
  }

  return true;
}

export function goalText(goal: GoalDef): string {
  switch (goal.kind) {
    case "make":
      return `Produce ${nameOf("items", goal.id!)}`;
    case "bring":
      return `Bring ${nameOf("items", goal.id!)}`;
    case "defeat":
      if (goal.id) return `Defeat ${nameOf("enemies", goal.id)}`;
      return "Win fights";
    case "reach":
      if (goal.id) return `Reach ${nameOf("locations", goal.id)}`;
      return "Finish trips";
  }
}

export function rewardText(reward: RewardDef): string {
  const parts: string[] = [];

  if (reward.credits) {
    parts.push(`${reward.credits} ${THEME.currency}`);
  }

  if (reward.items) {
    for (const item of reward.items) {
      parts.push(`${nameOf("items", item.itemId)} x${item.qty}`);
    }
  }

  if (reward.xp) {
    for (const xp of reward.xp) {
      parts.push(`${xp.amount} ${nameOf("skills", xp.skill)} xp`);
    }
  }

  return parts.join(", ");
}

export function eventKeys(event: GameEvent): string[] {
  return [`${event.kind}:${event.id}`, event.kind];
}

function goalKey(goal: GoalDef): string {
  if (goal.id) return `${goal.kind}:${goal.id}`;
  return goal.kind;
}

export function earnedAchievements(
  counts: Record<string, number>,
  have: string[],
): string[] {
  const result: string[] = [];
  const haveSet = new Set(have);
  for (const id of Object.keys(ACHIEVEMENTS) as string[]) {
    if (haveSet.has(id)) continue;
    if (achMet(ACHIEVEMENTS[id as keyof typeof ACHIEVEMENTS], counts)) {
      result.push(id);
    }
  }
  return result;
}

function achMet(def: AchievementDef, counts: Record<string, number>): boolean {
  for (const goal of def.goals) {
    const key = goalKey(goal);
    if ((counts[key] ?? 0) < goal.count) return false;
  }
  return true;
}