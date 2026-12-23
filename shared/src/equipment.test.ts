import { describe, it, expect } from "vitest";
import { ITEMS } from "./content/items";
import { droppedOnDeath, gearBonus, slotOf, stashPlace } from "./equipment";

describe("equipment", () => {
  it("finds the slot from the item type", () => {
    expect(slotOf("scrap_pistol")).toBe("weapon");
    expect(slotOf("plated_vest")).toBe("body");
    expect(slotOf("shock_emitter")).toBe("gadget");
    expect(slotOf("scrap")).toBeNull();
    expect(slotOf("nope")).toBeNull();
  });

  it("gives every wearable item a bonus", () => {
    for (const id of Object.keys(ITEMS).filter((id) => slotOf(id))) {
      const bonus = gearBonus([id], 10);
      expect(bonus.attack + bonus.defence, id).toBeGreaterThan(0);
    }
  });

  it("adds up the items and lets Tech change the attack only", () => {
    const all = ["scrap_pistol", "plated_vest", "shock_emitter"];
    expect(gearBonus([], 15)).toEqual({ attack: 0, defence: 0 });
    expect(gearBonus(all, 10)).toEqual({ attack: 6, defence: 3 });
    expect(gearBonus(all, 15)).toEqual({ attack: 7, defence: 3 });
    expect(gearBonus(all, 8)).toEqual({ attack: 5, defence: 3 });
  });

  it("drops carried and worn items but keeps tools", () => {
    const carried = [
      { itemId: "scrap", qty: 4 },
      { itemId: "scrap_pistol", qty: 1 },
      { itemId: "scrap_pick", qty: 1 },
      { itemId: "stim", qty: 0 },
    ];
    expect(droppedOnDeath(carried, ["scrap_pistol"])).toEqual([
      { itemId: "scrap", qty: 4 },
      { itemId: "scrap_pistol", qty: 2 },
    ]);
    expect(droppedOnDeath([{ itemId: "scrap_pick", qty: 1 }], [])).toEqual([]);
  });

  it("leaves the items at the end of the trip that is not the start town", () => {
    expect(stashPlace("haven_station", "dead_coast")).toBe("dead_coast");
    expect(stashPlace("dead_coast", "haven_station")).toBe("dead_coast");
    expect(stashPlace("rustfield_ruins", null)).toBe("rustfield_ruins");
  });
});
