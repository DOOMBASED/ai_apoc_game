import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 40000,
  expect: { timeout: 5000 },
  reporter: "line",
  webServer: [
    { command: "npm run dev", cwd: "../server", port: 2567, reuseExistingServer: false, timeout: 60000, env: { ENCOUNTER_SCALE: "0" } },
    { command: "npm run dev", url: "http://localhost:5173", reuseExistingServer: true, timeout: 60000 },
  ],
});
