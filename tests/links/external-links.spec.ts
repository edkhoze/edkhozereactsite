import { test, expect, type APIRequestContext } from "@playwright/test";
import { openPage } from "../helpers";

/**
 * Broken link check for every external link on the page (client websites, LinkedIn, ...).
 * Not part of `npm test`: outside websites go down now and then, which would make the normal
 * tests fail at random. Run it occasionally with `npm run check:links`.
 *
 * Requests identify themselves honestly as a link checker; no attempt is made to get around
 * sites' bot protection. Results:
 * - Broken (fails the run): the site clearly answered with an error (404/410/5xx), or the
 *   domain doesn't resolve / refuses connections.
 * - Can't verify (warning only): blocked or ignored the automated request (LinkedIn's 999,
 *   401/403/429, or no answer in time). Open those in a browser to check by hand.
 */

const USER_AGENT = "edkhoze.com-link-checker/1.0 (+https://edkhoze.com)";
const BLOCKED = new Set([401, 403, 429, 999]);
const DEAD_SITE_ERRORS = /ENOTFOUND|EAI_AGAIN|ECONNREFUSED|ERR_NAME_NOT_RESOLVED|certificate/i;

type Result = { url: string; status: number | null; error?: string };

async function check(request: APIRequestContext, url: string): Promise<Result> {
  try {
    const res = await request.get(url, {
      headers: { "User-Agent": USER_AGENT },
      maxRedirects: 10,
      timeout: 30_000,
    });
    return { url, status: res.status() };
  } catch (e) {
    return { url, status: null, error: (e as Error).message.split("\n")[0] };
  }
}

test("all external links work", async ({ page, request }) => {
  test.setTimeout(120_000);
  await openPage(page);

  const urls = await page.$$eval("a[href^='http']", (links) =>
    [...new Set(links.map((a) => (a as HTMLAnchorElement).href))].sort(),
  );
  expect(urls.length, "expected to find external links on the page").toBeGreaterThan(10);

  const results = await Promise.all(urls.map((url) => check(request, url)));

  const isOk = (r: Result) => r.status !== null && r.status < 400;
  const isBroken = (r: Result) =>
    r.status !== null ? !isOk(r) && !BLOCKED.has(r.status) : DEAD_SITE_ERRORS.test(r.error ?? "");

  const ok = results.filter(isOk);
  const broken = results.filter(isBroken);
  const unverified = results.filter((r) => !isOk(r) && !isBroken(r));

  console.log(
    `\nChecked ${results.length} links: ${ok.length} OK, ${unverified.length} can't verify, ${broken.length} broken`,
  );
  for (const r of unverified) {
    const why = r.status !== null ? `HTTP ${r.status}` : "no response";
    console.log(`  ? ${why.padEnd(12)} ${r.url}  (blocks automated checks: open it in a browser)`);
    test.info().annotations.push({ type: "warning", description: `Can't verify (${why}): ${r.url}` });
  }
  for (const r of broken) console.log(`  ✗ ${String(r.status ?? r.error).padEnd(12)} ${r.url}`);

  expect(broken.map((r) => `${r.status ?? r.error}  ${r.url}`), "broken links").toEqual([]);
});
