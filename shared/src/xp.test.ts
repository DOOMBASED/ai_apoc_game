import { describe, it, expect } from "vitest";
import { xpForLevel, levelForXp } from "./xp";

describe("levels", () => {
  it("starts at level 1", () => {
    expect(levelForXp(0)).toBe(1);
    expect(xpForLevel(1)).toBe(0);
  });

  it("reaches level 2 at exactly the xp for level 2", () => {
    expect(levelForXp(xpForLevel(2) - 1)).toBe(1);
    expect(levelForXp(xpForLevel(2))).toBe(2);
  });

  it("has no cap", () => {
    expect(levelForXp(xpForLevel(5000))).toBe(5000);
  });
});
