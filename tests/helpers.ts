import path from "node:path";
import type { Page } from "@playwright/test";

/** Fixed date so the footer's "© <year>" never changes the screenshots. */
export const FIXED_DATE = new Date("2026-06-01T12:00:00Z");

/**
 * Load a page in a deterministic state:
 * - third-party Chatbase widget blocked (it loads async and would change every shot)
 * - Umami analytics blocked, so test runs never send anything
 * - clock frozen for the footer year
 * - web fonts fully loaded before any screenshot
 */
export async function openPage(page: Page, url = "/") {
  await page.route(/chatbase\.co/, (route) => route.abort());
  await page.route(/cloud\.umami\.is/, (route) => route.abort());
  await page.clock.setFixedTime(FIXED_DATE);
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
}

/** Stylesheet applied only while taking section screenshots (hides the fixed nav bar). */
export const HIDE_FIXED_NAV = path.resolve("tests/hide-fixed-nav.css");

/** Width at which the desktop nav bar replaces the hamburger menu (Tailwind `lg`). */
export const DESKTOP_NAV_MIN_WIDTH = 1024;

/** True when the viewport shows the hamburger menu rather than the desktop nav links. */
export const hasHamburgerMenu = (viewport: { width: number } | null) =>
  (viewport?.width ?? 0) < DESKTOP_NAV_MIN_WIDTH;

/**
 * Jump every CSS animation to its final state (infinite ones, like the pulsing dots, back to
 * the start), so checks such as colour contrast see the real colours, not a mid-fade frame.
 */
export async function settleAnimations(page: Page) {
  await page.evaluate(() =>
    document.getAnimations().forEach((a) => {
      if (a.effect?.getTiming().iterations === Infinity) {
        a.pause();
        a.currentTime = 0;
      } else {
        a.finish();
      }
    }),
  );
}
