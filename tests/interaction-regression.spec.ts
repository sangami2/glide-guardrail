import { expect, test, type Page } from "@playwright/test";

function monitorConsole(page:Page){const errors:string[]=[];page.on("console",message=>{if(message.type()==="error")errors.push(message.text())});page.on("pageerror",error=>errors.push(error.message));return errors}

test("landing page tells the investigation story and launches the product",async({page})=>{
  const errors=monitorConsole(page);await page.goto("/");
  await expect(page.getByText("Independent Product Concept",{exact:true})).toBeVisible();
  await expect(page.getByText("Akash Sangami",{exact:true})).toBeVisible();
  await expect(page.getByRole("heading",{name:/Find the failure/})).toBeVisible();
  await expect(page.getByText("Three visits.")).toBeVisible();
  await page.getByRole("link",{name:/Launch Prototype/}).first().click();
  await expect(page).toHaveURL(/\/app$/);await expect(page.getByRole("heading",{name:"Operations overview"})).toBeVisible();
  await expect(page.getByRole("link",{name:"About Akash Sangami"})).toBeVisible();
  expect(errors).toEqual([]);
});

test("global search uses clear controls without advertising hidden shortcuts",async({page})=>{
  const errors=monitorConsole(page);await page.goto("/app");
  await page.getByRole("button",{name:"Search incidents, plates, events…"}).click();
  await expect(page.getByRole("dialog",{name:"Search operations"})).toBeVisible();
  await expect(page.getByText("⌘ K",{exact:true})).toHaveCount(0);
  await expect(page.getByText("ESC",{exact:true})).toHaveCount(0);
  await page.getByRole("button",{name:"Close search"}).last().click();
  await expect(page.getByRole("dialog",{name:"Search operations"})).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("topbar notifications, search selection, and toast dismissal complete cleanly",async({page})=>{
  const errors=monitorConsole(page);await page.goto("/app");
  await page.getByRole("button",{name:"Notifications"}).click();
  await expect(page.locator(".notification-button i")).toHaveCount(0);
  await expect(page.getByText("Notifications marked as read")).toBeVisible();
  await page.getByRole("button",{name:"Dismiss notification"}).click();
  await expect(page.getByRole("status")).toHaveCount(0);
  await page.getByRole("button",{name:"Search incidents, plates, events…"}).click();
  await page.getByPlaceholder("Search incident, vehicle, location…").fill("ARK 4821");
  await page.getByRole("button",{name:/Student parked in a faculty lot/}).click();
  await expect(page).toHaveURL(/INC-2026-0042/);expect(errors).toEqual([]);
});

test("the overview recommends the designed grace-period case without fabricating a new incident",async({page})=>{
  const errors=monitorConsole(page);await page.goto("/app");
  await expect(page.getByRole("button",{name:"Generate Incident"})).toHaveCount(0);
  await expect(page.locator(".metric-strip article")).toHaveCount(3);
  await expect(page.getByText("Typical review time",{exact:true})).toHaveCount(0);
  await expect(page.getByText("Incidents today",{exact:true})).toHaveCount(0);
  await expect(page.getByText("Violations generated",{exact:true})).toHaveCount(0);
  await expect(page.locator(".incident-list .incident-marker.cause-blue")).toHaveCount(3);
  await expect(page.locator(".incident-list .incident-marker.cause-amber")).toHaveCount(1);
  await expect(page.locator(".incident-list .incident-marker.cause-red")).toHaveCount(1);
  const suggestedCase=page.getByRole("link",{name:/Student parked in Faculty Lot F3/});
  await expect(suggestedCase.getByText("Suggested",{exact:true})).toBeVisible();
  await expect(page.locator(".investigator-callout")).toHaveCount(0);
  await page.getByRole("link",{name:/Review priority case/}).click();
  await expect(page).toHaveURL(/INC-2026-0042/);await expect(page.getByRole("heading",{name:"Student parked in a faculty lot and didn’t get a violation"})).toBeVisible();
  await expect(page.getByText("Repeated short stays in a faculty-only lot",{exact:true})).toHaveCount(0);
  await expect(page.getByText("Student permit · faculty lot · no violation generated")).toBeVisible();
  await expect(page.getByText("Three visits totaled 37m 30s of unauthorized parking.")).toBeVisible();
  await page.getByText("Grace configuration loaded").click();
  await expect(page.getByRole("heading",{name:"Grace configuration loaded"})).toBeVisible();
  await page.getByRole("button",{name:"Close",exact:true}).click();expect(errors).toEqual([]);
});

test("incident evidence, sharing, source filters, and drawers remain operable",async({page})=>{
  const errors=monitorConsole(page);await page.goto("/app/incidents/INC-2026-0042");
  await page.getByRole("button",{name:"Reset demo"}).click();
  await expect(page.getByRole("button",{name:"Defect Report"})).toBeDisabled();
  await page.getByRole("button",{name:"Share"}).click();
  await expect(page.getByText("Incident link copied")).toBeVisible();
  await page.getByRole("button",{name:"Dismiss notification"}).click();
  await page.locator(".timeline-event").first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button",{name:"Close",exact:true}).click();
  await page.getByLabel("System").selectOption("Permits");
  await expect(page.locator(".record-grid>button")).toHaveCount(1);expect(errors).toEqual([]);
});

test("staged investigation classifies the loophole, opens citations, answers follow-up, and creates a report",async({page})=>{
  const errors=monitorConsole(page);await page.goto("/app/incidents/INC-2026-0042");
  await page.getByRole("button",{name:"Investigate with AI"}).first().click();
  await expect(page.getByRole("button",{name:"Investigate with AI"}).last()).toBeVisible();
  await page.getByRole("button",{name:"Investigate with AI"}).last().click();
  await expect(page.getByText("Investigation in progress")).toBeVisible();
  await expect(page.getByText("Investigation complete")).toBeVisible({timeout:10_000});
  await expect(page.getByRole("heading",{name:"Restricted-lot grace handling",level:2})).toBeVisible();
  await expect(page.getByText("Policy gap",{exact:true}).first()).toBeVisible();
  await page.getByRole("button",{name:/POL-4.2 Grace timer start/}).first().click();
  await expect(page.getByRole("heading",{name:"Grace timer start"})).toBeVisible();
  await page.getByRole("button",{name:"Close",exact:true}).click();
  await page.getByRole("button",{name:"Why isn't this an engineering bug?"}).click();
  await page.getByRole("button",{name:"Ask"}).click();
  await expect(page.getByText(/not automatically as an engineering defect/)).toBeVisible();
  await page.getByRole("button",{name:/Open generated report/}).click();
  await expect(page.getByText("Generated remediation report")).toBeVisible();
  await expect(page.getByRole("heading",{name:/Student vehicles can repeatedly reset/})).toBeVisible();
  await page.getByRole("button",{name:"Copy Report"}).click();
  await expect(page.getByText("Investigation report copied as Markdown")).toBeVisible();expect(errors).toEqual([]);
});

test("completed investigations and reports persist until the demo is reset",async({page})=>{
  const errors=monitorConsole(page);await page.goto("/app/incidents/INC-2026-0042");
  await page.getByRole("button",{name:"Investigate with AI"}).first().click();
  await page.getByRole("button",{name:"Investigate with AI"}).last().click();
  await expect(page.getByText("Investigation complete")).toBeVisible({timeout:10_000});
  await page.getByRole("button",{name:/Open generated report/}).click();
  await expect(page.getByText("Generated remediation report")).toBeVisible();
  await page.getByRole("link",{name:/Overview/}).click();
  await page.getByRole("link",{name:/Student parked in Faculty Lot F3/}).click();
  await expect(page.getByText("Generated remediation report")).toBeVisible();
  await page.getByRole("button",{name:"Reset demo"}).click();
  await expect(page).toHaveURL(/INC-2026-0042/);
  await expect(page.getByText("Demo reset — saved investigations and reports cleared")).toBeVisible();
  await expect(page.getByRole("button",{name:"Investigate with AI"}).first()).toBeVisible();
  await expect(page.getByText("Generated remediation report")).toHaveCount(0);expect(errors).toEqual([]);
});

test("incident filters narrow and restore the queue",async({page})=>{
  const errors=monitorConsole(page);await page.goto("/app/incidents");
  await page.getByLabel("Classification").selectOption("expected_behavior");
  await expect(page.getByText("No defect — service exception applied as designed")).toHaveCount(0);
  await expect(page.getByText("Service vehicle appeared unenforced")).toBeVisible();
  await page.getByPlaceholder("Search incident, plate, or location").fill("does not exist");
  await expect(page.getByText("No incidents match these filters.")).toBeVisible();
  await page.getByRole("button",{name:"Reset filters"}).click();
  await expect(page.getByText("Student parked in a faculty lot and didn’t get a violation")).toBeVisible();expect(errors).toEqual([]);
});

test("policy search, clause inspection, and deep-link highlighting work",async({page})=>{
  const errors=monitorConsole(page);await page.goto("/app/policy?clause=POL-4.2");
  await expect(page.getByRole("heading",{name:"Grace timer start",level:2})).toBeVisible();
  await page.getByPlaceholder("Search clauses").fill("confidence");
  await page.getByRole("button",{name:/All sections/}).click();
  await expect(page.getByText("Recognition confidence")).toBeVisible();
  await page.getByText("Recognition confidence").click();
  await expect(page.getByText("Selected clause")).toBeVisible();expect(errors).toEqual([]);
});

test("configuration and cross-system logs support manual inspection",async({page})=>{
  const errors=monitorConsole(page);await page.goto("/app/configuration");
  await page.getByRole("button",{name:"Inspect repeat_entry_behavior"}).click();
  await expect(page.getByRole("heading",{name:"repeat_entry_behavior"})).toBeVisible();
  await page.getByRole("button",{name:"Close",exact:true}).click();
  await page.goto("/app/logs?system=Configuration");
  await expect(page.getByText("Grace configuration loaded")).toBeVisible();
  await page.getByRole("button",{name:/Grace configuration loaded/}).click();
  await expect(page.getByText("reset_per_session")).toBeVisible();
  await page.getByRole("link",{name:"Open incident workspace"}).click();
  await expect(page).toHaveURL(/INC-2026-0042/);expect(errors).toEqual([]);
});

test("demo investigation API validates requests and returns structured output",async({request})=>{
  const invalid=await request.post("/api/investigate",{data:{incidentId:"INC-NOT-REAL"}});expect(invalid.status()).toBe(400);
  const response=await request.post("/api/investigate",{data:{incidentId:"INC-2026-0049"}});expect(response.ok()).toBeTruthy();
  const payload=await response.json();expect(payload.mode).toBe("demo");expect(payload.result.classification).toBe("expected_behavior");expect(payload.result.recommendation.actionType).toBe("no_change");
});

test("mobile navigation and incident workspace have a usable fallback",async({page})=>{
  const errors=monitorConsole(page);await page.setViewportSize({width:390,height:844});await page.goto("/app/incidents/INC-2026-0042");
  await page.getByRole("button",{name:"Open navigation"}).click();await expect(page.getByRole("navigation",{name:"Product navigation"})).toBeVisible();
  await page.getByRole("link",{name:/Parking Policy/}).click();await expect(page.getByRole("heading",{name:"Parking Policy"})).toBeVisible();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth",390);expect(errors).toEqual([]);
});
