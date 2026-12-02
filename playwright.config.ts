import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.PW_PORT ?? 4173);

// Make Chromium's text rendering deterministic (no GPU / LCD sub-pixel anti-aliasing), so
// pixel-exact comparisons don't flake when many tests run in parallel.
const deterministicChromium = {
  launchOptions: {
    args: [
      "--disable-gpu",
      "--disable-lcd-text",
      "--font-render-hinting=none",
      "--force-color-profile=srgb",
      "--disable-skia-runtime-opts",
    ],
  },
};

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
  // The broken link check has its own config (playwright.links.config.ts, `npm run check:links`).
  testIgnore: ["**/links/**", "**/_*.spec.ts"],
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
      // Per-pixel colour tolerance (0-1, default 0.2). Chromium shades text edges slightly
      // differently between runs (up to ~0.3); real changes (a different letter, colour or
      // position) differ by far more. No pixel-count tolerance, so a one-letter edit still fails.
      threshold: 0.35,
    },
  },

  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },

  // One project per screen size that matters for the layout. Tailwind breakpoints:
  // md = 768px (tablet layout), lg = 1024px (desktop nav + two-column grids).
  // iPhone/iPad projects run in WebKit (Safari's engine); the others in Chromium.
  projects: [
    { name: "phone-small", use: { ...devices["iPhone SE (3rd gen)"] } }, // 375x667
    { name: "iphone", use: { ...devices["iPhone 16"] } }, // 393x659
    { name: "android", use: { ...devices["Pixel 7"], ...deterministicChromium } }, // 412x839
    { name: "tablet-portrait", use: { ...devices["iPad Mini"] } }, // 768x1024
    { name: "tablet-landscape", use: { ...devices["iPad Mini landscape"] } }, // 1024x768
    {
      name: "desktop",
      use: {
        ...devices["Desktop Chrome"],
        ...deterministicChromium,
        viewport: { width: 1280, height: 800 },
      },
    },
    {
      name: "desktop-wide",
      use: {
        ...devices["Desktop Chrome"],
        ...deterministicChromium,
        viewport: { width: 1920, height: 1080 },
      },
    },
  ],

  webServer: {
    // --bypass-lock: Vite 8 refuses to start a second preview server for the same project
    // (e.g. one you have open yourself); the test server is deliberately a separate one.
    command: `npm run build && npm run preview -- --port ${PORT} --strictPort --bypass-lock`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
