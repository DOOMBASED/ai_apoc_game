import { describe, expect, it } from "vitest";
import { spawnState } from "./spawns";

describe("spawnState", () => {
  const def = { enemyId: "test", max: 3, respawnMs: 60000 };

  it("no row gives full left and no nextMs", () => {
    const result = spawnState(def, undefined, 1000000);
    expect(result.left).toBe(3);
    expect(result.updatedAt).toBe(1000000);
    expect(result.nextMs).toBeNull();
  });

  it("row with left 0 at now 59999 gives left 0 and nextMs 1", () => {
    const result = spawnState(def, { left: 0, updatedAt: 0 }, 59999);
    expect(result.left).toBe(0);
    expect(result.nextMs).toBe(1);
  });

  it("row with left 0 at now 60000 gives left 1, updatedAt 60000, nextMs 60000", () => {
    const result = spawnState(def, { left: 0, updatedAt: 0 }, 60000);
    expect(result.left).toBe(1);
    expect(result.updatedAt).toBe(60000);
    expect(result.nextMs).toBe(60000);
  });

  it("row with left 0 at now 150000 gives left 2, updatedAt 120000, nextMs 30000", () => {
    const result = spawnState(def, { left: 0, updatedAt: 0 }, 150000);
    expect(result.left).toBe(2);
    expect(result.updatedAt).toBe(120000);
    expect(result.nextMs).toBe(30000);
  });

  it("row with left 0 at now 999999 gives left 3, updatedAt 999999, nextMs null", () => {
    const result = spawnState(def, { left: 0, updatedAt: 0 }, 999999);
    expect(result.left).toBe(3);
    expect(result.updatedAt).toBe(999999);
    expect(result.nextMs).toBeNull();
  });
});
