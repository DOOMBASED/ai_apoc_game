import { test, expect } from "@playwright/test";
import { nameOf } from "../../shared/src/text";
import { THEME } from "../../shared/src/theme";

test("finish a quest from an NPC", async ({ page }) => {
  test.setTimeout(90000);

  await page.addInitScript(() => sessionStorage.setItem("booted", "1"));
  await page.goto("http://localhost:5173/");
  await page.getByPlaceholder("Name").fill(`q${Date.now()}`);
  await page.getByRole("button", { name: nameOf("presets", "scavenger") }).click();
  await page.getByRole("button", { name: "Create character" }).click();

  await expect(page.getByText(`${THEME.currency}: 0`)).toBeVisible();

  // Talk to field_medic
  await page.getByRole("button", { name: `Talk to ${nameOf("npcs", "field_medic")}` }).click();

  // Quest not yet accepted: hand-in button should not be visible
  await expect(page.getByRole("button", { name: `Hand in ${nameOf("quests", "shoreline")}` })).not.toBeVisible();

  // Accept the quest
  await page.getByRole("button", { name: `Accept ${nameOf("quests", "shoreline")}` }).click();

  // Hand-in button is now disabled
  await expect(page.getByRole("button", { name: `Hand in ${nameOf("quests", "shoreline")}` })).toBeDisabled();

  // Leave the NPC
  await page.getByRole("button", { name: "Leave" }).click();

  // Travel to dead_coast
  await page.getByRole("button", { name: `Travel to ${nameOf("locations", "dead_coast")}` }).click();
  await expect(page.getByRole("button", { name: `Talk to ${nameOf("npcs", "coast_trader")}` })).toBeVisible({
    timeout: 25000,
  });

  // Travel back to haven_station
  await page.getByRole("button", { name: `Travel to ${nameOf("locations", "haven_station")}` }).click();
  await expect(page.getByRole("button", { name: `Talk to ${nameOf("npcs", "field_medic")}` })).toBeVisible({
    timeout: 25000,
  });

  // Talk to field_medic and hand in the quest
  await page.getByRole("button", { name: `Talk to ${nameOf("npcs", "field_medic")}` }).click();
  await page.getByRole("button", { name: `Hand in ${nameOf("quests", "shoreline")}` }).click();

  // Reward: 20 credits
  await expect(page.getByText(`${THEME.currency}: 20`)).toBeVisible();
});