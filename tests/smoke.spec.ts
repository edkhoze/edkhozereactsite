import { test, expect } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
import { openPage, hasHamburgerMenu } from "./helpers";

/** Behaviour checks: things that should keep working regardless of design changes. */

test("page loads with title, meta tags and no console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (msg) => msg.type() === "error" && errors.push(msg.text()));
  page.on("pageerror", (err) => errors.push(err.message));

  await openPage(page);

  await expect(page).toHaveTitle("Ed Khoze");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Edward Khoze");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /Solution Architect/);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", /Edward Khoze/);

  // Chatbase and Umami are blocked in tests, so ignore the failed requests they cause.
  expect(errors.filter((e) => !/chatbase|umami|ERR_FAILED/i.test(e))).toEqual([]);
});

test("all sections render", async ({ page }) => {
  await openPage(page);
  for (const id of ["skills", "experience", "clients", "contact"]) {
    await expect(page.locator(`#${id}`)).toBeAttached();
  }
});

test("all images load", async ({ page }) => {
  await openPage(page);
  // Scroll through so any lazy images load.
  await page.locator("footer").scrollIntoViewIfNeeded();
  await page.waitForLoadState("networkidle");
  const broken = await page.evaluate(() =>
    Array.from(document.images)
      .filter((img) => !img.complete || img.naturalWidth === 0)
      .map((img) => img.src),
  );
  expect(broken).toEqual([]);
});

test("analytics is set up and tags the key clicks", async ({ page }) => {
  await openPage(page);
  // Script loaded with the site's ID and limited to the live domain (no localhost/test visits).
  const script = page.locator('script[src="https://cloud.umami.is/script.js"]');
  await expect(script).toHaveAttribute("data-website-id", "a2142809-51c5-49bd-bdbf-f884a637173f");
  await expect(script).toHaveAttribute("data-domains", "edkhoze.com");

  // Every contact link and client card reports a click event with a label.
  for (const type of ["email", "phone", "linkedin"]) {
    await expect(page.locator(`a[data-umami-event="contact-link"][data-umami-event-type="${type}"]`)).toHaveCount(1);
  }
  const cards = page.locator("#clients a[href^='http']");
  await expect(cards).not.toHaveCount(0);
  for (const card of await cards.all()) {
    await expect(card).toHaveAttribute("data-umami-event", "client-site");
    await expect(card).toHaveAttribute("data-umami-event-client", /\S/);
  }
  await expect(page.locator('[data-umami-event="get-in-touch"]')).toHaveCount(1);
});

test.describe("desktop navigation", () => {
  test.skip(({ viewport }) => hasHamburgerMenu(viewport), "Desktop nav only from 1024px");

  for (const [label, id] of [
    ["/SKILLS", "skills"],
    ["/EXPERIENCE", "experience"],
    ["/PROJECTS", "clients"],
    ["/CONTACT", "contact"],
  ]) {
    test(`nav link ${label} scrolls to #${id}`, async ({ page }) => {
      await openPage(page);
      await page.getByRole("button", { name: label }).click();
      await expect(page.locator(`#${id}`)).toBeInViewport();
    });
  }
});

test.describe("mobile navigation", () => {
  test.skip(({ viewport }) => !hasHamburgerMenu(viewport), "Hamburger menu only below 1024px");

  test("menu opens, navigates and closes", async ({ page }) => {
    await openPage(page);
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("button", { name: "/EXPERIENCE" }).click();
    await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
    await expect(page.locator("#experience")).toBeInViewport();
  });
});

test("unknown URL shows the Not Found page", async ({ page }) => {
  await openPage(page, "/no-such-page");
  await expect(page.getByText("Page not found")).toBeVisible();
  await page.getByRole("link", { name: "Return to Home" }).click();
  await expect(page).toHaveURL("/");
});

test("build output is ready for GitHub Pages", async () => {
  test.skip(test.info().project.name !== "desktop", "File check only needs to run once");
  // 404.html makes GitHub Pages serve the app for unknown URLs; CNAME keeps the custom domain.
  expect(existsSync("build/404.html")).toBe(true);
  expect(readFileSync("build/404.html", "utf8")).toBe(readFileSync("build/index.html", "utf8"));
  expect(readFileSync("build/CNAME", "utf8").trim()).toBe("edkhoze.com");
});

test("no horizontal scrolling at this screen size", async ({ page }) => {
  await openPage(page);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow, "page is wider than the screen").toBeLessThanOrEqual(0);
});
