import { defineConfig, devices } from "@playwright/test";

const PORT = 4173;

/**
 * Visual regression + smoke tests for edkhoze.com.
 * Runs against a production build served by `vite preview`.
 *
 *   npm test                  run everything
 *   npm run test:update       accept current rendering as the new baseline
 *   npm run test:report       open the HTML report (shows image diffs)
 */
export default defineConfig({
  testDir: "./tests",
  // Baselines are OS-specific (font rendering differs), so keep them per platform.
  snapshotPathTemplate: "{testDir}/__screenshots__/{platform}/{projectName}/{arg}{ext}",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],

  expect: {
    toHaveScreenshot: {
      animations: "disabled",
      caret: "hide",
      // No pixel tolerance: even a one-word text edit should be flagged. Rendering is
      // deterministic on the same machine; loosen with `maxDiffPixels` if it ever gets flaky.
    },
  },

  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },

  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } },
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"] },
    },
  ],

  webServer: {
    command: `npm run build && npm run preview -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
