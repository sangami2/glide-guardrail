import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const routes=["/","/case-study","/about","/app","/app/incidents","/app/incidents/INC-2026-0042","/app/policy","/app/configuration","/app/logs"];
for(const route of routes)test(`${route} has no automatic WCAG A/AA violations`,async({page})=>{await page.goto(route);const results=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa"]).analyze();expect(results.violations).toEqual([])});
