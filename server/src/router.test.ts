import { describe, it, expect } from "vitest";
import { appRouter } from "./router";

// An anonymous caller never reaches the database: the auth check runs first.
const anonymous = appRouter.createCaller({ player: undefined });

describe("auth guard", () => {
  it("rejects rest without a player", async () => {
    await expect(anonymous.rest()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("rejects me without a player", async () => {
    await expect(anonymous.me()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("rejects startAction without a player", async () => {
    await expect(anonymous.startAction({} as never)).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("rejects stopAction without a player", async () => {
    await expect(anonymous.stopAction()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("rejects startFight without a player", async () => {
    await expect(anonymous.startFight({ enemyId: "scrap_crawler" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("rejects attack without a player", async () => {
    await expect(anonymous.attack()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("rejects flee without a player", async () => {
    await expect(anonymous.flee()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("rejects eat without a player", async () => {
    await expect(anonymous.eat({ itemId: "ration_pack" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("rejects equip and unequip without a player", async () => {
    await expect(anonymous.equip({ itemId: "scrap_pistol" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(anonymous.unequip({ slot: "weapon" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("rejects recoverStash without a player", async () => {
    await expect(anonymous.recoverStash()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("rejects useItem without a player", async () => {
    await expect(anonymous.useItem({ itemId: "ration_pack" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("rejects sellItem without a player", async () => {
    await expect(anonymous.sellItem({ npcId: "field_medic", itemId: "ration_pack", qty: 1 })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("rejects buyItem without a player", async () => {
    await expect(anonymous.buyItem({ npcId: "field_medic", itemId: "ration_pack", qty: 1 })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("rejects acceptQuest, dropQuest and turnInQuest without a player", async () => {
    await expect(anonymous.acceptQuest({ questId: "scrap_run" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(anonymous.dropQuest({ questId: "scrap_run" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(anonymous.turnInQuest({ questId: "scrap_run" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });
});
