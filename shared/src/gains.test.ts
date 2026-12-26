import { describe, it, expect } from "vitest";
import { gainText } from "./gains";
import { nameOf } from "./text";

describe("gainText", () => {
  it("formats items and xp together", () => {
    const items = [{ itemId: "scrap", qty: 3 }];
    const xp = { attack: 10 };
    expect(gainText(items, xp)).toBe(`3 ${nameOf("items", "scrap")}, 10 ${nameOf("skills", "attack")} xp`);
  });

  it("formats only items", () => {
    const items = [{ itemId: "scrap", qty: 3 }, { itemId: "metal_ore", qty: 2 }];
    const xp: Record<string, number> = {};
    expect(gainText(items, xp)).toBe(`3 ${nameOf("items", "scrap")}, 2 ${nameOf("items", "metal_ore")}`);
  });

  it("formats only xp", () => {
    const items: { itemId: string; qty: number }[] = [];
    const xp = { attack: 10, traversal: 5 };
    expect(gainText(items, xp)).toBe(`10 ${nameOf("skills", "attack")} xp, 5 ${nameOf("skills", "traversal")} xp`);
  });

  it("filters out zero amounts", () => {
    const items = [{ itemId: "scrap", qty: 3 }, { itemId: "metal_ore", qty: 0 }];
    const xp = { attack: 0 };
    expect(gainText(items, xp)).toBe(`3 ${nameOf("items", "scrap")}`);
  });

  it("returns empty string when nothing gained", () => {
    expect(gainText([], {})).toBe("");
  });
});
