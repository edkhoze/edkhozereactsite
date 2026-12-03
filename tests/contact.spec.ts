import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { openPage, mockHCaptcha, mockWeb3Forms } from "./helpers";

/**
 * Contact form behaviour. Web3Forms and hCaptcha are replaced by stand-ins (see helpers.ts), so
 * no real email is ever sent.
 */

const MESSAGE = { name: "Ada Lovelace & Co", email: "ada@example.com", message: "Hello Ed,\nLet's talk." };

async function fillForm(page: Page) {
  await page.getByLabel("// name_").fill(MESSAGE.name);
  await page.getByLabel("// email_").fill(MESSAGE.email);
  await page.getByLabel("// message_").fill(MESSAGE.message);
}

const submit = (page: Page) => page.getByRole("button", { name: "EXECUTE_SEND" }).click();
const passCaptcha = (page: Page) => page.getByRole("button", { name: "Fake hCaptcha: I am human" }).click();

/** Open the home page with hCaptcha replaced by its stand-in. */
async function openWithFakeCaptcha(page: Page) {
  await openPage(page);
  await mockHCaptcha(page);
}

test("hCaptcha loads only once the visitor starts on the form", async ({ page }) => {
  const captchaRequests: string[] = [];
  page.on("request", (r) => r.url().includes("hcaptcha.com") && captchaRequests.push(r.url()));
  await openWithFakeCaptcha(page);
  await page.locator("footer").scrollIntoViewIfNeeded();
  expect(captchaRequests).toEqual([]);

  await page.getByLabel("// name_").click();
  await expect(page.getByRole("button", { name: "Fake hCaptcha: I am human" })).toBeVisible();
});

test("sends the message through Web3Forms and confirms", async ({ page }) => {
  await openWithFakeCaptcha(page);
  const sent = await mockWeb3Forms(page);
  await fillForm(page);
  await passCaptcha(page);
  await submit(page);

  // Focus moves to the confirmation so screen readers announce it. (Checked through
  // document.activeElement: WebKit reports focus as "inactive" in a background test window.)
  await expect(page.getByRole("heading", { name: /message delivered/ })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.activeElement?.textContent)).toMatch(/message delivered/);
  await expect(page.getByRole("status")).toContainText(`I'll reply to ${MESSAGE.email}`);

  expect(sent).toHaveLength(1);
  expect(sent[0]).toMatchObject({
    access_key: "8891b512-44cf-4399-ad32-ec93062b3ccb",
    name: MESSAGE.name,
    email: MESSAGE.email,
    message: MESSAGE.message,
    subject: `New message from ${MESSAGE.name} via edkhoze.com`,
    "h-captcha-response": "test-captcha-token",
  });
  expect(sent[0].botcheck).toBeUndefined();

  // "send another" brings back an empty form.
  await page.getByRole("button", { name: "> send another" }).click();
  await expect(page.getByLabel("// name_")).toHaveValue("");
});

test("asks for the human check before sending", async ({ page }) => {
  await openWithFakeCaptcha(page);
  const sent = await mockWeb3Forms(page);
  await fillForm(page);
  await submit(page);

  await expect(page.getByRole("alert")).toContainText('tick "I am human"');
  expect(sent).toEqual([]);

  // Ticking it clears the prompt and lets the message through.
  await passCaptcha(page);
  await expect(page.getByRole("alert")).toHaveCount(0);
  await submit(page);
  await expect(page.getByRole("heading", { name: /message delivered/ })).toBeVisible();
});

test("doesn't send with required fields empty or an invalid email", async ({ page }) => {
  await openWithFakeCaptcha(page);
  const sent = await mockWeb3Forms(page);
  await page.getByLabel("// name_").click();
  await passCaptcha(page);

  await submit(page);
  await page.getByLabel("// name_").fill(MESSAGE.name);
  await page.getByLabel("// email_").fill("not-an-email");
  await page.getByLabel("// message_").fill(MESSAGE.message);
  await submit(page);

  expect(await page.getByLabel("// email_").evaluate((el: HTMLInputElement) => el.validity.valid)).toBe(false);
  expect(sent).toEqual([]);
});

for (const [what, reply, text] of [
  ["the service rejects it", { status: 400, body: { success: false, body: { message: "Invalid" } } }, "didn't accept the message"],
  ["the service is busy", { status: 429, body: { success: false } }, "Too many messages"],
  ["the network fails", "network-error", "Couldn't reach the message service"],
] as const) {
  test(`explains the problem and offers email when ${what}`, async ({ page }) => {
    await openWithFakeCaptcha(page);
    await mockWeb3Forms(page, reply);
    await fillForm(page);
    await passCaptcha(page);
    await submit(page);

    const alert = page.getByRole("alert");
    await expect(alert).toContainText(text);
    // Fallback link, with the subject and body properly encoded ("&" in the name included).
    const href = await alert.getByRole("link", { name: "send it from your email app" }).getAttribute("href");
    expect(href).toBe(
      "mailto:jobs@edkhoze.com?subject=" +
        encodeURIComponent(`Contact from ${MESSAGE.name}`) +
        "&body=" +
        encodeURIComponent(`From: ${MESSAGE.name} (${MESSAGE.email})\n\n${MESSAGE.message}`),
    );
    // What they typed is kept, and a fresh human check is needed for the retry.
    await expect(page.getByLabel("// message_")).toHaveValue(MESSAGE.message);
    expect(await page.evaluate(() => (window as unknown as { __hcaptchaResets?: number }).__hcaptchaResets)).toBe(1);
  });
}

test("confirmation and error states have no accessibility violations", async ({ page }) => {
  test.skip(test.info().project.name !== "desktop", "Same markup at every size; the home page check covers layouts");
  await openWithFakeCaptcha(page);
  await mockWeb3Forms(page, { status: 400, body: { success: false } });
  await fillForm(page);
  await passCaptcha(page);
  await submit(page);
  await expect(page.getByRole("alert")).toBeVisible();

  const check = async () => {
    const { violations } = await new AxeBuilder({ page }).include("#contact").exclude("[data-testid=hcaptcha]").analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  };
  await check();

  await page.unroute(/api\.web3forms\.com\/submit/);
  await mockWeb3Forms(page);
  await passCaptcha(page);
  await submit(page);
  await expect(page.getByRole("heading", { name: /message delivered/ })).toBeVisible();
  await check();
});
