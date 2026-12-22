import { describe, it, expect } from "vitest";
import { meetsRequirements } from "./requirements";
import { ACTIONS } from "./content/actions";

const base = { locationId: "haven_station", skillLevel: 1, inventory: {} };

describe("requirements", () => {
  it("rejects the wrong location", () => {
    expect(meetsRequirements(ACTIONS.scavenge_scrap, base)).toBe("Wrong location");
  });

  it("rejects a missing tool and accepts it when present", () => {
    const here = { ...base, locationId: "rustfield_ruins" };
    expect(meetsRequirements(ACTIONS.extract_ore, here)).toBe("Missing tool");
    expect(meetsRequirements(ACTIONS.extract_ore, { ...here, inventory: { scrap_pick: 1 } })).toBeNull();
  });

  it("checks level and materials", () => {
    const stocked = { ...base, inventory: { steel_bar: 2, scrap: 5 } };
    expect(meetsRequirements(ACTIONS.craft_pistol, stocked)).toBe("Skill level too low");
    expect(meetsRequirements(ACTIONS.craft_pistol, { ...stocked, skillLevel: 3 })).toBeNull();
    expect(meetsRequirements(ACTIONS.smelt_steel, base)).toBe("Missing materials");
  });
});
