import { describe, it, expect } from "vitest";
import { avoidChance, planTrip, tripFraction, tripProgress } from "./trip";
import { getEncounter } from "./lookup";
import type { TripInput } from "./trip";

const base: TripInput = {
  terrains: ["wasteland", "wasteland", "wasteland"],
  rand: () => 0,
  traversalLevel: 1,
  wayfindingLevel: 1,
  perception: 10,
  seen: new Set(),
  allowAmbush: false,
  chanceScale: 10,
};

describe("planTrip", () => {
  it("has no encounters when the chance scale is 0", () => {
    const legs = planTrip({ ...base, terrains: ["wasteland", "ruins", "ruins", "ruins"], chanceScale: 0 });
    expect(legs).toEqual([{ ms: 7500, encounterId: null }]);
  });

  it("splits the trip into a leg per encounter and ends at the destination", () => {
    const legs = planTrip(base);
    expect(legs).toEqual([
      { ms: 1500, encounterId: "scrap_cache" },
      { ms: 1500, encounterId: "scrap_cache" },
      { ms: 1500, encounterId: null },
    ]);
  });

  it("never repeats a one-time encounter", () => {
    const legs = planTrip({ ...base, rand: () => 0.95 });
    expect(legs[0]?.encounterId).toBe("crashed_courier");
    expect(legs[1]?.encounterId).not.toBe("crashed_courier");
    const seen = planTrip({ ...base, rand: () => 0.95, seen: new Set(["crashed_courier"]) });
    expect(seen.some((leg) => leg.encounterId === "crashed_courier")).toBe(false);
  });

  it("leaves out ambushes unless they are allowed", () => {
    const legs = planTrip({ ...base, terrains: ["ruins", "ruins", "ruins", "ruins", "ruins"], rand: () => 0.99 });
    for (const leg of legs) {
      if (leg.encounterId) expect(getEncounter(leg.encounterId)?.kind).toBe("event");
    }
  });
});

describe("avoidChance", () => {
  it("is zero at the start and capped at 95%", () => {
    expect(avoidChance(1, 10)).toBe(0);
    expect(avoidChance(1000, 10)).toBe(0.95);
  });

  it("adds Perception modifier points", () => {
    expect(avoidChance(1, 15)).toBeCloseTo(0.04);
  });
});

describe("tripFraction", () => {
  it("counts finished legs plus time in the current leg", () => {
    expect(tripFraction([1000, 1000], 1, 500)).toBe(0.75);
  });

  it("stays between 0 and 1", () => {
    expect(tripFraction([1000, 1000], 1, 99999)).toBe(1);
    expect(tripFraction([1000, 1000], 0, -5)).toBe(0);
  });
});

describe("tripProgress", () => {
  it("leg 0, no delay: now 1000 gives fraction 0.1, leftMs 9000, held false", () => {
    const result = tripProgress({ legMs: [4000, 6000], leg: 0, startedAt: 0, endsAt: 4000 }, 1000);
    expect(result.fraction).toBeCloseTo(0.1);
    expect(result.leftMs).toBe(9000);
    expect(result.held).toBe(false);
  });

  it("leg 0, no delay: now 4000 gives fraction 0.4, leftMs 6000, held false", () => {
    const result = tripProgress({ legMs: [4000, 6000], leg: 0, startedAt: 0, endsAt: 4000 }, 4000);
    expect(result.fraction).toBeCloseTo(0.4);
    expect(result.leftMs).toBe(6000);
    expect(result.held).toBe(false);
  });

  it("leg 0, no delay: now 5000 gives fraction 0.4, leftMs 6000, held false", () => {
    const result = tripProgress({ legMs: [4000, 6000], leg: 0, startedAt: 0, endsAt: 4000 }, 5000);
    expect(result.fraction).toBeCloseTo(0.4);
    expect(result.leftMs).toBe(6000);
    expect(result.held).toBe(false);
  });

  it("leg 1 with delay of 5000: now 10000 gives fraction 0.4, leftMs 11000, held true", () => {
    const result = tripProgress({ legMs: [4000, 6000], leg: 1, startedAt: 10000, endsAt: 21000 }, 10000);
    expect(result.fraction).toBeCloseTo(0.4);
    expect(result.leftMs).toBe(11000);
    expect(result.held).toBe(true);
  });

  it("leg 1 with delay of 5000: now 15000 gives fraction 0.4, leftMs 6000, held false", () => {
    const result = tripProgress({ legMs: [4000, 6000], leg: 1, startedAt: 10000, endsAt: 21000 }, 15000);
    expect(result.fraction).toBeCloseTo(0.4);
    expect(result.leftMs).toBe(6000);
    expect(result.held).toBe(false);
  });

  it("leg 1 with delay of 5000: now 18000 gives fraction 0.7, leftMs 3000, held false", () => {
    const result = tripProgress({ legMs: [4000, 6000], leg: 1, startedAt: 10000, endsAt: 21000 }, 18000);
    expect(result.fraction).toBeCloseTo(0.7);
    expect(result.leftMs).toBe(3000);
    expect(result.held).toBe(false);
  });

  it("leg 1 with delay of 5000: now 21000 gives fraction 1, leftMs 0, held false", () => {
    const result = tripProgress({ legMs: [4000, 6000], leg: 1, startedAt: 10000, endsAt: 21000 }, 21000);
    expect(result.fraction).toBeCloseTo(1);
    expect(result.leftMs).toBe(0);
    expect(result.held).toBe(false);
  });

  it("leg 1 without delay: now 9900 gives held false", () => {
    const result = tripProgress({ legMs: [4000, 6000], leg: 1, startedAt: 10000, endsAt: 16000 }, 9900);
    expect(result.held).toBe(false);
  });
});
