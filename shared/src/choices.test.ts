import { describe, it, expect } from "vitest";
import { resolveChoice } from "./choices";

const average = { resilience: 10, perception: 10 };

describe("resolveChoice", () => {
  it("returns null for unknown encounters and choices", () => {
    expect(resolveChoice("nope", "take", average, () => 0)).toBeNull();
    expect(resolveChoice("scrap_cache", "nope", average, () => 0)).toBeNull();
  });

  it("always succeeds when there is no check", () => {
    const result = resolveChoice("toxic_cloud", "detour", average, () => 0);
    expect(result).toEqual({ success: true, outcome: { delayMs: 3000 } });
  });

  it("succeeds on a high roll and fails on a low one", () => {
    expect(resolveChoice("toxic_cloud", "push_through", average, () => 0.99)?.success).toBe(true);
    const failed = resolveChoice("toxic_cloud", "push_through", average, () => 0);
    expect(failed).toEqual({ success: false, outcome: { delayMs: 8000 } });
  });

  it("adds the attribute modifier", () => {
    const strong = { ...average, perception: 15 };
    expect(resolveChoice("wandering_trader", "talk", strong, () => 0.5)?.success).toBe(true);
    expect(resolveChoice("wandering_trader", "talk", average, () => 0.5)?.success).toBe(true);
    expect(resolveChoice("wandering_trader", "talk", average, () => 0.3)?.success).toBe(false);
  });
});
