import { describe, it, expect } from "vitest";
import { buyPrice, sellPrice, npcsAt, BUY_RATE, SELL_RATE } from "./shop";
import { ITEMS } from "./content/items";
import { NPCS } from "./content/npcs";
import { ACTIONS } from "./content/actions";
import type { ItemId } from "./content/items";
import type { ActionId } from "./content/actions";

describe("shop", () => {
  describe("buyPrice", () => {
    it("returns the correct price for known items", () => {
      expect(buyPrice("field_medic", "ration_pack")).toBe(10);
      expect(buyPrice("field_medic", "stim")).toBe(30);
      expect(buyPrice("quartermaster", "steel_bar")).toBe(16);
      expect(buyPrice("quartermaster", "scrap_pistol")).toBe(120);
      expect(buyPrice("coast_trader", "scrap")).toBe(2);
    });

    it("returns null for unknown combinations", () => {
      expect(buyPrice("quartermaster", "stim")).toBeNull();
      expect(buyPrice("nope", "scrap")).toBeNull();
      expect(buyPrice("quartermaster", "nope")).toBeNull();
    });
  });

  describe("sellPrice", () => {
    it("returns the correct price for known items", () => {
      expect(sellPrice("quartermaster", "scrap")).toBe(1);
      expect(sellPrice("quartermaster", "steel_bar")).toBe(4);
      expect(sellPrice("quartermaster", "scrap_pistol")).toBe(30);
      expect(sellPrice("quartermaster", "plated_vest")).toBe(25);
      expect(sellPrice("quartermaster", "shock_emitter")).toBe(23);
      expect(sellPrice("field_medic", "ration_pack")).toBe(3);
      expect(sellPrice("field_medic", "stim")).toBe(8);
    });

    it("returns null for unknown or invalid combinations", () => {
      expect(sellPrice("field_medic", "scrap")).toBeNull();
      expect(sellPrice("quartermaster", "scrap_pick")).toBeNull();
      expect(sellPrice("nope", "scrap")).toBeNull();
      expect(sellPrice("quartermaster", "nope")).toBeNull();
    });
  });

  describe("npcsAt", () => {
    it("returns the correct NPCs for each location", () => {
      expect(npcsAt("haven_station")).toEqual(["quartermaster", "field_medic"]);
      expect(npcsAt("dead_coast")).toEqual(["coast_trader"]);
      expect(npcsAt("rustfield_ruins")).toEqual([]);
    });
  });

  describe("every non-tool item can be sold to at least one NPC", () => {
    it("finds a buyer for each non-tool item", () => {
      const npcIds = Object.keys(NPCS) as (keyof typeof NPCS)[];
      for (const itemId of Object.keys(ITEMS) as ItemId[]) {
        const item = ITEMS[itemId];
        if (item.type === "tool") continue;
        const buyer = npcIds.find((npcId) => sellPrice(npcId, itemId) !== null);
        expect(buyer, `${itemId} (${item.type})`).toBeDefined();
      }
    });
  });

  describe("action arbitrage check", () => {
    it("buying inputs costs more than selling outputs", () => {
      for (const actionId of Object.keys(ACTIONS) as ActionId[]) {
        const action = ACTIONS[actionId];
        if (action.inputs.length === 0) continue;
        let inputCost = 0;
        for (const input of action.inputs) {
          const item = ITEMS[input.itemId as ItemId];
          if (!item) continue;
          inputCost += item.value * BUY_RATE * input.qty;
        }
        let outputRevenue = 0;
        for (const output of action.outputs) {
          const item = ITEMS[output.itemId as ItemId];
          if (!item) continue;
          outputRevenue += Math.ceil(item.value * SELL_RATE) * output.qty;
        }
        expect(inputCost).toBeGreaterThan(outputRevenue);
      }
    });
  });
});