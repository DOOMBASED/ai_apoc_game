import { test, expect } from "@playwright/test";
// Import text.ts directly: the browser test cannot load names through shared's index.
import { nameOf } from "../../shared/src/text";

test("create a character, travel, scavenge and stop", async ({ page }) => {
  // Skip the boot screen.
  await page.addInitScript(() => sessionStorage.setItem("booted", "1"));
  await page.goto("http://localhost:5173/");
  await page.getByPlaceholder("Name").fill(`p${Date.now()}`);
  await page.getByRole("button", { name: nameOf("presets", "scavenger") }).click();
  await page.getByRole("button", { name: "Create character" }).click();

  await page.getByRole("button", { name: `Travel to ${nameOf("locations", "rustfield_ruins")}` }).click();
  const scavenge = page.getByRole("button", { name: nameOf("actions", "scavenge_scrap") });
  await expect(scavenge).toBeVisible({ timeout: 15000 });
  await scavenge.click();
  await page.getByText("Skills", { exact: true }).click();
  await expect(page.getByText(new RegExp(`${nameOf("skills", "scavenging")}: [1-9]\\d* xp`))).toBeVisible({ timeout: 10000 });
  await expect(page.getByText(new RegExp(`${nameOf("items", "scrap")} x[1-9]`))).toBeVisible();
  await page.getByRole("button", { name: "Stop" }).click();
  await expect(scavenge).toBeEnabled();
});
