import { describe, it, expect } from "vitest";
import {
  dayKey,
  dailyQuestIds,
  questsFrom,
  acceptProblem,
  MAX_ACTIVE_QUESTS,
  DAILY_COUNT,
} from "./quests";
import type { QuestRow } from "./types";

describe("dayKey", () => {
  it("converts UTC milliseconds to the Chicago date", () => {
    expect(dayKey(Date.UTC(2026, 11, 24, 5, 30))).toBe("2026-12-23");
    expect(dayKey(Date.UTC(2026, 11, 24, 6, 30))).toBe("2026-12-24");
    expect(dayKey(Date.UTC(2026, 6, 1, 4, 30))).toBe("2026-06-30");
  });
});

describe("dailyQuestIds", () => {
  it("returns three different daily quests", () => {
    const ids = dailyQuestIds("2026-12-23");
    expect(ids).toHaveLength(DAILY_COUNT);
    expect(new Set(ids).size).toBe(DAILY_COUNT);
  });

  it("2026-12-23 and 2026-12-24 share none", () => {
    const a = dailyQuestIds("2026-12-23");
    const b = dailyQuestIds("2026-12-24");
    for (const id of a) {
      expect(b).not.toContain(id);
    }
  });

  it("the same day always gives the same list", () => {
    const a = dailyQuestIds("2026-12-23");
    const b = dailyQuestIds("2026-12-23");
    expect(a).toEqual(b);
  });
});

describe("questsFrom", () => {
  const day = "2026-12-23";

  it("with no rows, contains scrap_run and not thin_the_swarm", () => {
    const result = questsFrom("quartermaster", [], day);
    expect(result).toContain("scrap_run");
    expect(result).not.toContain("thin_the_swarm");
  });

  it("with scrap_run done, the opposite holds", () => {
    const rows: QuestRow[] = [
      { questId: "scrap_run", status: "done", progress: [], day: null },
    ];
    const result = questsFrom("quartermaster", rows, day);
    expect(result).not.toContain("scrap_run");
    expect(result).toContain("thin_the_swarm");
  });
});

describe("acceptProblem", () => {
  const day = "2026-12-23";

  it("null for scrap_run with no rows", () => {
    expect(acceptProblem("scrap_run", [], day)).toBeNull();
  });

  it("null for a dropped scrap_run", () => {
    const rows: QuestRow[] = [
      { questId: "scrap_run", status: "dropped", progress: [], day: null },
    ];
    expect(acceptProblem("scrap_run", rows, day)).toBeNull();
  });

  it("Already active for an active quest", () => {
    const rows: QuestRow[] = [
      { questId: "scrap_run", status: "active", progress: [], day: null },
    ];
    expect(acceptProblem("scrap_run", rows, day)).toBe("Already active");
  });

  it("Already done for a done quest", () => {
    const rows: QuestRow[] = [
      { questId: "scrap_run", status: "done", progress: [], day: null },
    ];
    expect(acceptProblem("scrap_run", rows, day)).toBe("Already done");
  });

  it("Not available yet for thin_the_swarm", () => {
    const rows: QuestRow[] = [
      { questId: "scrap_run", status: "active", progress: [], day: null },
    ];
    expect(acceptProblem("thin_the_swarm", rows, day)).toBe("Not available yet");
  });

  it("You already have 3 quests with three story quests active", () => {
    const rows: QuestRow[] = [
      { questId: "shoreline", status: "active", progress: [], day: null },
      { questId: "bad_water", status: "active", progress: [], day: null },
      { questId: "field_rations", status: "active", progress: [], day: null },
    ];
    expect(acceptProblem("scrap_run", rows, day)).toBe(
      "You already have 3 quests"
    );
  });

  it("null for a daily quest with three story quests active", () => {
    const todayDailies = dailyQuestIds(day);
    const rows: QuestRow[] = [
      { questId: "scrap_run", status: "active", progress: [], day: null },
      { questId: "shoreline", status: "active", progress: [], day: null },
      { questId: "bad_water", status: "active", progress: [], day: null },
    ];
    expect(acceptProblem(todayDailies[0], rows, day)).toBeNull();
  });

  it("null for a daily done on another day when it is one of today's", () => {
    const todayDailies = dailyQuestIds(day);
    const yesterday = "2026-12-22";
    const rows: QuestRow[] = [
      {
        questId: todayDailies[0],
        status: "done",
        progress: [],
        day: yesterday,
      },
    ];
    expect(acceptProblem(todayDailies[0], rows, day)).toBeNull();
  });
});