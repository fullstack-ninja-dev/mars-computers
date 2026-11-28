import { defineConfig } from "@playwright/test";
import baseConfig from "./playwright.config";

export default defineConfig(baseConfig, {
  testDir: "./tests/review",
  outputDir: "./test-results/ui-review",
  reporter: [
    ["list"],
    ["html", { outputFolder: "playwright-report/ui-review", open: "never" }],
  ],
});