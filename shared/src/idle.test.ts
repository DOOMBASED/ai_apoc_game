import { describe, it, expect } from "vitest";
import { planCycles, ratesPerHour } from "./idle";
import { ACTIONS } from "./content/actions";

const plan = (now: number, extra: { lastSeenAt?: number; affordable?: number } = {}) =>
  planCycles({ startedAt: 0, durationMs: 3000, now, lastSeenAt: now, affordable: Number.MAX_SAFE_INTEGER, ...extra });

describe("planCycles", () => {
  it("keeps an unfinished cycle running", () => {
    expect(plan(2999)).toEqual({ completed: 0, extraStarts: 0, running: { startedAt: 0 }, stop: null });
  });

  it("counts finished cycles and moves the start forward", () => {
    expect(plan(3000)).toEqual({ completed: 1, extraStarts: 1, running: { startedAt: 3000 }, stop: null });
    expect(plan(10000)).toMatchObject({ completed: 3, running: { startedAt: 9000 } });
  });

  it("stops when materials run out", () => {
    expect(plan(10000, { affordable: 1 })).toEqual({ completed: 2, extraStarts: 1, running: null, stop: "materials" });
    expect(plan(3000, { affordable: 0 })).toEqual({ completed: 1, extraStarts: 0, running: null, stop: "materials" });
  });

  it("stops at the offline limit", () => {
    expect(plan(10000000, { lastSeenAt: 0 })).toEqual({ completed: 1200, extraStarts: 1199, running: null, stop: "cap" });
  });

  it("measures the limit from the start when the player was never seen", () => {
    const result = planCycles({ startedAt: 9000000, durationMs: 3000, now: 9003000, lastSeenAt: 0, affordable: 0 });
    expect(result).toMatchObject({ completed: 1, stop: "materials" });
  });
});

describe("ratesPerHour", () => {
  it("scales one cycle to an hour", () => {
    expect(ratesPerHour(ACTIONS.scavenge_scrap, 3000)).toEqual({ xp: 12000, items: [{ itemId: "scrap", qty: 1200 }] });
  });
});
