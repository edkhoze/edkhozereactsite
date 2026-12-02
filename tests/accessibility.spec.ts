import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { openPage, settleAnimations } from "./helpers";

/**
 * Accessibility checks with axe-core, at every screen size: WCAG 2.2 A/AA plus axe's best
 * practices (labels, alt text, headings, landmarks, colour contrast, ...).
 *
 * Elements marked `data-decorative` (and aria-hidden) are excluded: purely decorative labels
 * such as the project cards' "ID: 0x1117" / "01 /" and the rotated "Erudit Pty Ltd" timeline
 * label, which are deliberately subtle and repeat nothing a reader needs.
 */

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];

for (const [name, path] of [
  ["home page", "/"],
  ["not found page", "/this-page-does-not-exist"],
]) {
  test(`${name} has no accessibility violations`, async ({ page }) => {
    await openPage(page, path);
    await settleAnimations(page);

    const { violations } = await new AxeBuilder({ page })
      .withTags(TAGS)
      .exclude("[data-decorative]")
      .analyze();

    const report = violations.flatMap((v) =>
      v.nodes.map((n) => `[${v.impact}] ${v.id}: ${n.target.join(" ")}\n    ${n.failureSummary?.split("\n").slice(1).join(" ")}`),
    );
    expect(report, `axe violations:\n${report.join("\n")}`).toEqual([]);
  });
}
