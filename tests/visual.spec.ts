import { test, expect } from "@playwright/test";
import { openPage, HIDE_FIXED_NAV } from "./helpers";

/**
 * Visual regression tests. Each screenshot is compared against the baseline in
 * tests/__screenshots__/<platform>/<project>/. After an intentional design change,
 * run `npm run test:update` and commit the new images.
 */

test.describe("visual", () => {
  test.beforeEach(async ({ page }) => {
    await openPage(page);
  });

  test("full page", async ({ page }) => {
    await expect(page).toHaveScreenshot("full-page.png", { fullPage: true });
  });

  test("above the fold", async ({ page }) => {
    await expect(page).toHaveScreenshot("above-the-fold.png");
  });

  const sections = [
    { name: "hero", locator: "main > section:first-child" },
    { name: "skills", locator: "#skills" },
    { name: "experience", locator: "#experience" },
    { name: "clients", locator: "#clients" },
    { name: "contact", locator: "#contact" },
    { name: "footer", locator: "footer" },
  ];

  for (const { name, locator } of sections) {
    test(`section: ${name}`, async ({ page }) => {
      const section = page.locator(locator);
      await section.scrollIntoViewIfNeeded();
      // Client logos are images: make sure they've all loaded before the shot.
      await page.waitForFunction(() =>
        Array.from(document.images).every((img) => img.complete),
      );
      await expect(section).toHaveScreenshot(`section-${name}.png`, { stylePath: HIDE_FIXED_NAV });
    });
  }

  test("not found page", async ({ page }) => {
    await openPage(page, "/this-page-does-not-exist");
    await expect(page).toHaveScreenshot("not-found.png");
  });
});

test.describe("visual: mobile menu", () => {
  test.skip(({ isMobile }) => !isMobile, "Mobile menu only exists on small screens");

  test("open menu", async ({ page }) => {
    await openPage(page);
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(page).toHaveScreenshot("mobile-menu-open.png");
  });
});
