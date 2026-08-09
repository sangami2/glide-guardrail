import { expect, test, type Page } from "@playwright/test";

function monitorConsole(page: Page) {
  const errors: string[] = [];
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", error => errors.push(error.message));
  return errors;
}

function currentChicagoDate() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago", weekday: "long", year: "numeric", month: "long", day: "numeric"
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  const inputParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit"
  }).formatToParts(now);
  const inputValues = Object.fromEntries(inputParts.map(part => [part.type, part.value]));
  return {
    long: `${values.weekday} · ${values.month} ${values.day}, ${values.year}`,
    calendar: `${values.month} ${values.day}, ${values.year}`,
    input: `${inputValues.year}-${inputValues.month}-${inputValues.day}`
  };
}

test("public navigation reaches every product entry point", async ({ page }) => {
  const errors = monitorConsole(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Know why every vehicle/ })).toBeVisible();
  await page.getByRole("link", { name: "Read the case study" }).first().click();
  await expect(page).toHaveURL(/\/case-study$/);
  await page.getByRole("link", { name: /Open live product/ }).first().click();
  await expect(page).toHaveURL(/\/app$/);
  expect(errors).toEqual([]);
});

test("location selector opens from the chevron surface and changes operational scope", async ({ page }) => {
  const errors = monitorConsole(page);
  await page.goto("/app");
  await page.getByRole("button", { name: "Operational scope: LOT C" }).click();
  await expect(page.getByRole("listbox", { name: "Operational scope" })).toBeVisible();
  await page.getByRole("option", { name: /NORTH GARAGE/ }).click();
  await expect(page.getByText("Operational scope: NORTH GARAGE", { exact: false })).toBeVisible();
  await expect(page.getByText("Normal Weekday · v4.8 active")).toBeVisible();
  await expect(page.getByRole("button", { name: "Operational scope: NORTH GARAGE" })).toBeVisible();
  await page.getByRole("button", { name: "Dismiss notification" }).click();
  await expect(page.getByRole("button", { name: "Dismiss notification" })).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("the current calendar date stays consistent across operational workflows", async ({ page }) => {
  const errors = monitorConsole(page);
  const expected = currentChicagoDate();
  await page.goto("/app");
  await expect(page.locator(".page-header .eyebrow")).toContainText(expected.long);
  await page.goto("/app/simulator");
  await expect(page.getByLabel("Date")).toHaveValue(expected.input);
  await page.goto("/app/audit");
  await expect(page.locator(".static-filter").getByText(expected.calendar)).toBeVisible();
  await page.goto("/app/integrations/incident");
  await expect(page.locator(".payload-panel pre")).toContainText(expected.input);
  expect(errors).toEqual([]);
});

test("role selector changes real permissions and visible access explanation", async ({ page }) => {
  const errors = monitorConsole(page);
  await page.goto("/app/policies");
  await expect(page.getByRole("button", { name: "Publish profile" })).toBeDisabled();
  await page.getByRole("button", { name: "Demo role: Product Manager" }).click();
  await page.getByRole("option", { name: /Compliance Admin/ }).click();
  await expect(page.getByText("Viewing as Compliance Admin")).toBeVisible();
  await expect(page.getByRole("button", { name: "Publish profile" })).toBeEnabled();
  await page.getByRole("button", { name: "Publish profile" }).click();
  await expect(page.getByRole("heading", { name: "Production publish blocked" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("notifications close after action and confirmation toasts are dismissible", async ({ page }) => {
  const errors = monitorConsole(page);
  await page.goto("/app");
  await page.getByRole("button", { name: "Open notifications" }).click();
  await page.getByRole("button", { name: /Policy ambiguity unassigned/ }).click();
  await expect(page).toHaveURL(/\/app\/policies$/);
  await expect(page.getByRole("dialog", { name: "Notifications" })).toHaveCount(0);
  await page.getByRole("button", { name: "Operational scope: LOT C" }).click();
  await page.getByRole("option", { name: /NORTH GARAGE/ }).click();
  await expect(page.getByRole("status")).toBeVisible();
  await page.getByRole("button", { name: "Dismiss notification" }).click();
  await expect(page.getByRole("status")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("Policy Studio sections, rules, condition editor, history, and governance respond", async ({ page }) => {
  const errors = monitorConsole(page);
  await page.goto("/app/policies");
  await page.getByRole("button", { name: /Paid Parking/ }).click();
  await expect(page.getByRole("heading", { name: "Paid parking access" })).toBeVisible();
  await page.getByRole("button", { name: /R-116/ }).click();
  await expect(page.getByRole("heading", { name: "Visitor event payment" })).toBeVisible();
  await page.getByRole("button", { name: "Edit Location condition" }).click();
  await page.getByLabel("Select Location").selectOption("is any paid event lot");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page.getByText("is any paid event lot")).toBeVisible();
  await page.getByRole("button", { name: "Toggle rule history" }).click();
  await expect(page.getByText("R-116 change history")).toBeVisible();
  await page.getByRole("button", { name: /Audit & Publishing/ }).click();
  await expect(page.getByRole("heading", { name: "Governance and publishing controls" })).toBeVisible();
  await page.getByRole("button", { name: /Approval evidence/ }).click();
  await expect(page.getByText("Profile changelog", { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("simulator inputs invalidate stale results, run, save, and filter test cases", async ({ page }) => {
  const errors = monitorConsole(page);
  await page.goto("/app/simulator");
  await page.getByRole("button", { name: /Prepaid reservation/ }).click();
  await page.getByLabel("Payment state").selectOption("Unpaid");
  await expect(page.getByText("Inputs changed")).toBeVisible();
  await page.getByRole("button", { name: "Run evaluation" }).click();
  await expect(page.getByRole("heading", { name: "The prepaid reservation has no confirmed payment." })).toBeVisible();
  await page.getByRole("button", { name: "Save as test case" }).click();
  await expect(page.getByRole("button", { name: "Test case saved" })).toBeDisabled();
  await page.getByRole("button", { name: "Review", exact: true }).click();
  await page.getByRole("button", { name: "View test cases" }).click();
  await expect(page.getByText("T-003")).toBeVisible();
  await expect(page.getByText("T-001")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("integration rows and architecture nodes open details; incident actions persist", async ({ page }) => {
  const errors = monitorConsole(page);
  await page.goto("/app/integrations");
  await page.getByRole("button", { name: "GLIDE Eye LPR 128,412 events" }).click();
  await expect(page.getByText("Selected system")).toBeVisible();
  await page.getByRole("button", { name: "Close system details" }).click();
  await page.getByPlaceholder("Filter systems").fill("SpotHero");
  await page.getByRole("button", { name: "Inspect SpotHero" }).click();
  await expect(page).toHaveURL(/\/app\/integrations\/incident$/);
  await page.getByRole("button", { name: "Demo role: Product Manager" }).click();
  await page.getByRole("option", { name: /Compliance Admin/ }).click();
  await page.getByRole("button", { name: /Retry synchronization/ }).click();
  await expect(page.getByRole("heading", { name: "Confirm synchronization retry" })).toBeVisible();
  await page.getByLabel("Operator note").fill("Confirmed external evidence before retry.");
  await page.getByRole("button", { name: "Confirm retry" }).click();
  await expect(page.getByText("Retry attempt 3 queued")).toBeVisible();
  await expect(page.getByRole("button", { name: /Retry queued/ })).toBeDisabled();
  expect(errors).toEqual([]);
});

test("audit filters expand and CSV export produces a download", async ({ page }) => {
  const errors = monitorConsole(page);
  await page.goto("/app/audit");
  await page.getByRole("button", { name: "More filters" }).click();
  await expect(page.getByLabel("Actor")).toBeVisible();
  await page.getByLabel("Actor").selectOption("Compliance Engine");
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: /Export 2 events/ }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toContain("guardrail-audit-lot-c.csv");
  expect(errors).toEqual([]);
});

test("Settings controls alter density, notifications, role, and active section state", async ({ page }) => {
  const errors = monitorConsole(page);
  await page.goto("/app/settings");
  await page.getByRole("button", { name: "Notifications", exact: true }).click();
  await expect(page.getByRole("button", { name: "Notifications", exact: true })).toHaveClass(/active/);
  const integrationToggle = page.getByRole("switch").nth(1);
  await integrationToggle.click();
  await expect(integrationToggle).toHaveAttribute("aria-checked", "false");
  await page.getByRole("button", { name: "Access preview" }).click();
  await page.getByLabel("Current demo role").selectOption("Viewer");
  await expect(page.getByText("Requires another role").first()).toBeVisible();
  await page.getByRole("button", { name: "Save preferences" }).click();
  await expect(page.getByRole("button", { name: "Preferences saved" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("mobile navigation and location scope remain usable", async ({ page }) => {
  const errors = monitorConsole(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/app");
  await page.getByRole("button", { name: "Operational scope: LOT C" }).click();
  await page.getByRole("option", { name: /HEALTH SCIENCES DECK/ }).click();
  await expect(page.getByText("Operational scope: HEALTH SCIENCES DECK", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(page.getByLabel("Primary navigation")).toHaveClass(/is-open/);
  await page.getByRole("button", { name: /Simulator/ }).click();
  await expect(page).toHaveURL(/\/app\/simulator$/);
  expect(errors).toEqual([]);
});
