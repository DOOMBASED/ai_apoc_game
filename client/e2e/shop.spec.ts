import { test, expect } from "@playwright/test";
import { nameOf } from "../../shared/src/text";
import { THEME } from "../../shared/src/theme";

test("sell an item to an NPC", async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("booted", "1"));
  await page.goto("http://localhost:5173/");
  await page.getByPlaceholder("Name").fill(`s${Date.now()}`);
  await page.getByRole("button", { name: nameOf("presets", "scavenger") }).click();
  await page.getByRole("button", { name: "Create character" }).click();

  await expect(page.getByText(`${THEME.currency}: 0`)).toBeVisible();

  await page.getByRole("button", { name: `Talk to ${nameOf("npcs", "field_medic")}` }).click();

  await expect(page.getByRole("button", { name: `Buy 1 ${nameOf("items", "stim")}` })).toBeDisabled();

  await page.getByRole("button", { name: `Sell 1 ${nameOf("items", "ration_pack")}` }).click();

  await expect(page.getByText(`${THEME.currency}: 3`)).toBeVisible();
  await expect(page.getByText(new RegExp(`${nameOf("items", "ration_pack")} x2`))).toBeVisible();

  await page.getByRole("button", { name: "Leave" }).click();
  await expect(page.getByRole("button", { name: `Talk to ${nameOf("npcs", "field_medic")}` })).toBeVisible();
});
