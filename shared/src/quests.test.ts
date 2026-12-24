import { describe, it, expect } from "vitest";
import {
  dayKey,
  dailyQuestIds,
  questsFrom,
  acceptProblem,
  addProgress,
  goalsMet,
  goalText,
  rewardText,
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

describe("addProgress", () => {
  it("scrap_run: 5 scrap then 50 scrap gives [5] then [20]", () => {
    const e1 = { kind: "make" as const, id: "scrap", qty: 5 };
    const e2 = { kind: "make" as const, id: "scrap", qty: 50 };
    expect(addProgress("scrap_run", [], e1)).toEqual([5]);
    expect(addProgress("scrap_run", [5], e2)).toEqual([20]);
  });

  it("scrap_run: metal_ore event changes nothing", () => {
    const e = { kind: "make" as const, id: "metal_ore", qty: 10 };
    expect(addProgress("scrap_run", [5], e)).toEqual([5]);
  });

  it("arm_the_gate: a scrap_pistol event changes only the second number", () => {
    const e = { kind: "make" as const, id: "scrap_pistol", qty: 1 };
    expect(addProgress("arm_the_gate", [0, 0], e)).toEqual([0, 1]);
  });

  it("daily_fights counts any enemy", () => {
    const e1 = { kind: "defeat" as const, id: "scrap_crawler", qty: 3 };
    const e2 = { kind: "defeat" as const, id: "raider", qty: 5 };
    expect(addProgress("daily_fights", [], e1)).toEqual([3]);
    expect(addProgress("daily_fights", [3], e2)).toEqual([5]);
  });

  it("clinic_stock: bring events change nothing", () => {
    const e = { kind: "make" as const, id: "scrap", qty: 100 };
    expect(addProgress("clinic_stock", [], e)).toEqual([0, 0]);
  });
});

describe("goalsMet", () => {
  it("clinic_stock is false with no inventory, true with 10 hydro_plant and 3 ration_pack", () => {
    expect(goalsMet("clinic_stock", [], {})).toBe(false);
    expect(goalsMet("clinic_stock", [], { hydro_plant: 10, ration_pack: 3 })).toBe(true);
  });

  it("returns false for an unknown quest", () => {
    expect(goalsMet("nonexistent", [], {})).toBe(false);
  });
});

describe("goalText", () => {
  it("make with id", () => {
    expect(goalText({ kind: "make", id: "scrap", count: 20 })).toBe("Produce Scrap");
  });

  it("bring with id", () => {
    expect(goalText({ kind: "bring", id: "hydro_plant", count: 10 })).toBe("Bring Hydroponic Plant");
  });

  it("defeat with id", () => {
    expect(goalText({ kind: "defeat", id: "scrap_crawler", count: 3 })).toBe("Defeat Scrap Crawler");
  });

  it("defeat without id", () => {
    expect(goalText({ kind: "defeat", count: 5 })).toBe("Win fights");
  });

  it("reach with id", () => {
    expect(goalText({ kind: "reach", id: "dead_coast", count: 1 })).toBe("Reach The Dead Coast");
  });

  it("reach without id", () => {
    expect(goalText({ kind: "reach", count: 8 })).toBe("Finish trips");
  });
});

describe("rewardText", () => {
  it("shoreline reward is '20 Credits, 50 Traversal xp'", () => {
    expect(
      rewardText({ credits: 20, xp: [{ skill: "traversal", amount: 50 }] }),
    ).toBe("20 Credits, 50 Traversal xp");
  });
});