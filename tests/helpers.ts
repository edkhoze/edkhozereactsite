import path from "node:path";
import type { Page } from "@playwright/test";

/** Fixed date so the footer's "© <year>" never changes the screenshots. */
export const FIXED_DATE = new Date("2026-06-01T12:00:00Z");

/**
 * Load a page in a deterministic state:
 * - third-party Chatbase widget blocked (it loads async and would change every shot)
 * - clock frozen for the footer year
 * - web fonts fully loaded before any screenshot
 */
export async function openPage(page: Page, url = "/") {
  await page.route(/chatbase\.co/, (route) => route.abort());
  await page.clock.setFixedTime(FIXED_DATE);
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
}

/** Stylesheet applied only while taking section screenshots (hides the fixed nav bar). */
export const HIDE_FIXED_NAV = path.resolve("tests/hide-fixed-nav.css");
