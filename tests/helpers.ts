import path from "node:path";
import type { Page } from "@playwright/test";

/** Fixed date so the footer's "© <year>" never changes the screenshots. */
export const FIXED_DATE = new Date("2026-06-01T12:00:00Z");

/**
 * Load a page in a deterministic state:
 * - third-party Chatbase widget blocked (it loads async and would change every shot)
 * - Umami analytics blocked, so test runs never send anything
 * - Web3Forms (contact form) and hCaptcha blocked: tests that need them mock them, see below
 * - clock frozen for the footer year
 * - web fonts fully loaded before any screenshot
 */
export async function openPage(page: Page, url = "/") {
  await page.route(/chatbase\.co/, (route) => route.abort());
  await page.route(/cloud\.umami\.is/, (route) => route.abort());
  await page.route(/web3forms\.com|hcaptcha\.com/, (route) => route.abort());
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

/**
 * Replace hCaptcha with a stand-in: a "Fake hCaptcha" button that hands the form a test token
 * when clicked. Call after openPage(): routes added later take priority over its blocking.
 */
export async function mockHCaptcha(page: Page) {
  await page.route(/js\.hcaptcha\.com\/1\/api\.js/, (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: `(() => {
        const onload = new URL(document.currentScript.src).searchParams.get("onload");
        window.hcaptcha = {
          render(el, opts) {
            const b = document.createElement("button");
            b.type = "button";
            b.textContent = "Fake hCaptcha: I am human";
            b.onclick = () => opts.callback("test-captcha-token");
            el.appendChild(b);
            return "widget-1";
          },
          reset() { window.__hcaptchaResets = (window.__hcaptchaResets || 0) + 1; },
        };
        window[onload]();
      })();`,
    }),
  );
}

/**
 * Stand in for the Web3Forms API. Returns the form fields of every message "sent", so tests can
 * check them; nothing reaches the real service. Call after openPage(), like mockHCaptcha().
 */
export async function mockWeb3Forms(
  page: Page,
  reply: { status: number; body?: object } | "network-error" = { status: 200, body: { success: true } },
) {
  const sent: Record<string, string>[] = [];
  await page.route(/api\.web3forms\.com\/submit/, async (route) => {
    sent.push(parseMultipart(route.request().postData() ?? ""));
    if (reply === "network-error") return route.abort("internetdisconnected");
    await route.fulfill({ status: reply.status, json: reply.body ?? {} });
  });
  return sent;
}

/** Read the fields of a multipart/form-data body (text fields only; line breaks as \n). */
function parseMultipart(body: string) {
  const fields: Record<string, string> = {};
  for (const m of body.matchAll(/name="([^"]+)"\r\n\r\n([\s\S]*?)\r\n--/g)) {
    fields[m[1]] = m[2].replace(/\r\n/g, "\n");
  }
  return fields;
}
