import { describe, it, expect } from "vitest";
import { attributeModifier, validatePointBuy } from "./attributes";

const even = { might: 8, agility: 8, intellect: 8, tech: 8, perception: 8, resilience: 8 };

describe("attributes", () => {
  it("uses the D&D style modifier", () => {
    expect(attributeModifier(10)).toBe(0);
    expect(attributeModifier(15)).toBe(2);
    expect(attributeModifier(8)).toBe(-1);
  });

  it("accepts a build that spends exactly 20 points", () => {
    expect(validatePointBuy({ ...even, might: 15, agility: 15, intellect: 14 })).toBeNull();
  });

  it("rejects too few, too many, out of range and unknown", () => {
    expect(validatePointBuy(even)).not.toBeNull();
    expect(validatePointBuy({ ...even, might: 16, agility: 12 })).not.toBeNull();
    expect(validatePointBuy({ ...even, might: 7, agility: 15, intellect: 15, tech: 11 })).not.toBeNull();
    expect(validatePointBuy({ ...even, luck: 8 })).not.toBeNull();
  });
});
