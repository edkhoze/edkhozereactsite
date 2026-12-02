import { defineConfig, devices } from "@playwright/test";
import base from "./playwright.config";

/**
 * Broken link check (`npm run check:links`). Kept out of `npm test` because outside
 * websites go down now and then. Reuses the main config's web server (production build).
 */
export default defineConfig({
  testDir: "./tests/links",
  reporter: [["list"]],
  retries: 0,
  use: { baseURL: base.use?.baseURL },
  projects: [{ name: "links", use: { ...devices["Desktop Chrome"] } }],
  webServer: base.webServer,
});
