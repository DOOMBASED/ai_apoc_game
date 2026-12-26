import { describe, expect, it } from "vitest";
import { isUnlocked, isCleared } from "./places";
import type { QuestRow } from "./types";

describe("isUnlocked", () => {
  it("haven_station is unlocked with no rows", () => {
    expect(isUnlocked("haven_station", [])).toBe(true);
  });

  it("substation_nine is locked with no rows", () => {
    expect(isUnlocked("substation_nine", [])).toBe(false);
  });

  it("substation_nine is locked with safe_road active", () => {
    const rows: QuestRow[] = [{ questId: "safe_road", status: "active", progress: [], day: null }];
    expect(isUnlocked("substation_nine", rows)).toBe(false);
  });

  it("substation_nine is unlocked with safe_road done", () => {
    const rows: QuestRow[] = [{ questId: "safe_road", status: "done", progress: [], day: null }];
    expect(isUnlocked("substation_nine", rows)).toBe(true);
  });
});

describe("isCleared", () => {
  it("haven_station is cleared with empty counts", () => {
    expect(isCleared("haven_station", {})).toBe(true);
  });

  it("substation_nine is not cleared with empty counts", () => {
    expect(isCleared("substation_nine", {})).toBe(false);
  });

  it("substation_nine is not cleared with unrelated defeat count", () => {
    expect(isCleared("substation_nine", { defeat: 5 })).toBe(false);
  });

  it("substation_nine is cleared with defeat:substation_warden", () => {
    expect(isCleared("substation_nine", { "defeat:substation_warden": 1 })).toBe(true);
  });
});
