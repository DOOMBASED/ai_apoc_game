import { describe, it, expect } from "vitest";
import { gatherDurationMs, travelDurationMs, isActionDone } from "./timing";

describe("timing", () => {
  it("keeps the base time at attribute 10", () => {
    expect(gatherDurationMs(3000, 10)).toBe(3000);
  });

  it("makes a high attribute faster and a low one slower", () => {
    expect(gatherDurationMs(3000, 15)).toBeLessThan(3000);
    expect(gatherDurationMs(3000, 8)).toBeGreaterThan(3000);
  });

  it("never makes travel shorter than half", () => {
    expect(travelDurationMs(6000, 1)).toBe(6000);
    expect(travelDurationMs(6000, 1000)).toBe(3000);
  });

  it("finishes exactly at the end time", () => {
    expect(isActionDone(1000, 999)).toBe(false);
    expect(isActionDone(1000, 1000)).toBe(true);
  });
});
