import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const routes = [
  "/",
  "/case-study",
  "/about",
  "/app",
  "/app/policies",
  "/app/simulator",
  "/app/integrations",
  "/app/integrations/incident",
  "/app/releases",
  "/app/audit",
  "/app/settings"
];

for (const route of routes) {
  test(`WCAG A/AA scan: ${route}`, async ({ page }) => {
    await page.goto(route);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const summary = results.violations.map(violation =>
      `${violation.id}: ${violation.nodes.map(node => node.target.join(" ")).join(", ")}`
    );
    expect(summary).toEqual([]);
  });
}
