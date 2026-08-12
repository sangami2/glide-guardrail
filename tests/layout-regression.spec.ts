import { expect, test, type Page } from "@playwright/test";

const routes=["/","/case-study","/about","/app","/app/incidents","/app/incidents/INC-2026-0042","/app/policy","/app/logs"];

function monitorErrors(page:Page){
  const errors:string[]=[];
  page.on("console",message=>{if(message.type()==="error")errors.push(message.text())});
  page.on("pageerror",error=>errors.push(error.message));
  return errors;
}

for(const viewport of [{name:"desktop",width:1440,height:900},{name:"mobile",width:390,height:844}]){
  test(`every route stays within the ${viewport.name} viewport without runtime errors`,async({page})=>{
    await page.setViewportSize({width:viewport.width,height:viewport.height});
    for(const route of routes){
      const errors=monitorErrors(page);
      await page.goto(route);
      const layout=await page.evaluate(()=>({documentWidth:document.documentElement.scrollWidth,viewportWidth:window.innerWidth}));
      expect(layout.documentWidth,`${route} should not create page-level horizontal overflow`).toBeLessThanOrEqual(layout.viewportWidth);
      expect(errors,`${route} should not emit browser errors`).toEqual([]);
      page.removeAllListeners("console");page.removeAllListeners("pageerror");
    }
  });
}

test("incident arrows and the active investigation loader are centered",async({page})=>{
  await page.goto("/app/incidents");
  const arrowGeometry=await page.locator(".row-open").first().evaluate(element=>{
    const button=element.getBoundingClientRect();
    const icon=element.querySelector("svg")!.getBoundingClientRect();
    const cell=element.closest("td")!.getBoundingClientRect();
    return {
      iconToButtonX:Math.abs(icon.x+icon.width/2-(button.x+button.width/2)),
      iconToButtonY:Math.abs(icon.y+icon.height/2-(button.y+button.height/2)),
      buttonToCellX:Math.abs(button.x+button.width/2-(cell.x+cell.width/2)),
      buttonToCellY:Math.abs(button.y+button.height/2-(cell.y+cell.height/2))
    };
  });
  for(const offset of Object.values(arrowGeometry))expect(offset).toBeLessThanOrEqual(.5);

  await page.goto("/app/incidents/INC-2026-0042");
  await page.getByRole("button",{name:"Reset demo"}).click();
  await page.getByRole("button",{name:"Investigate with AI"}).first().click();
  await page.getByRole("button",{name:"Investigate with AI"}).last().click();
  await expect(page.getByText("Investigation in progress")).toBeVisible();
  const loaderGeometry=await page.locator(".agent-run").evaluate(element=>{
    const panel=element.getBoundingClientRect();
    const mark=element.querySelector(".running-mark")!.getBoundingClientRect();
    const icon=element.querySelector(".running-mark svg")!.getBoundingClientRect();
    return {
      markToPanelX:Math.abs(mark.x+mark.width/2-(panel.x+panel.width/2)),
      iconToMarkX:Math.abs(icon.x+icon.width/2-(mark.x+mark.width/2)),
      iconToMarkY:Math.abs(icon.y+icon.height/2-(mark.y+mark.height/2))
    };
  });
  for(const offset of Object.values(loaderGeometry))expect(offset).toBeLessThanOrEqual(.5);
});

test("provider-specific Claude copy is absent from the user interface",async({page})=>{
  for(const route of ["/case-study","/about","/app/incidents/INC-2026-0042","/app/policy?clause=POL-4.2"]){
    await page.goto(route);
    await expect(page.getByText(/Claude/i)).toHaveCount(0);
  }
});

test("the completed investigation gives the primary diagnosis visual priority",async({page})=>{
  await page.goto("/app/incidents/INC-2026-0042");
  await page.getByRole("button",{name:"Reset demo"}).click();
  await page.getByRole("button",{name:"Investigate with AI"}).first().click();
  await page.getByRole("button",{name:"Investigate with AI"}).last().click();
  await expect(page.getByText("Investigation complete")).toBeVisible({timeout:10_000});
  const summary=page.getByText("A student vehicle used three short visits to Faculty Lot F3 in 63 minutes. Enforcement applied the configured 15-minute grace period independently to each session, so no violation was eligible.");
  await expect(summary).toBeVisible();
  const sizes=await Promise.all([summary,page.locator(".root-cause")].map(locator=>locator.evaluate(element=>Number.parseFloat(getComputedStyle(element).fontSize))));
  expect(sizes[0]).toBeGreaterThan(sizes[1]);
});

test("the GLIDE brand uses the correlation mark instead of a placeholder letter",async({page})=>{
  await page.goto("/app");
  const mark=page.locator(".topbar-brand .signal-mark");
  await expect(mark.locator("svg")).toBeVisible();
  await expect(mark.locator("path")).toHaveCount(3);
  await expect(mark.locator("circle")).toHaveCount(1);
  expect(await mark.evaluate(element=>getComputedStyle(element,"::before").content)).toBe("none");
});

test("source records use one consistent, neutrally styled log icon",async({page})=>{
  await page.goto("/app/incidents/INC-2026-0042");
  const logIcons=page.locator(".record-grid .log-source-icon svg");
  await expect(logIcons).toHaveCount(10);
  const paths=await logIcons.evaluateAll(icons=>icons.map(icon=>icon.innerHTML));
  expect(new Set(paths).size).toBe(1);
  const styles=await page.locator(".record-grid .log-source-icon").evaluateAll(items=>items.map(element=>{const style=getComputedStyle(element);return `${style.color}|${style.backgroundColor}`}));
  expect(new Set(styles).size).toBe(1);
  await page.locator(".record-grid>button").first().click();
  const close=page.getByRole("button",{name:"Close",exact:true});
  const geometry=await close.evaluate(element=>{const button=element.getBoundingClientRect();const icon=element.querySelector("svg")!.getBoundingClientRect();return {buttonWidth:button.width,buttonHeight:button.height,iconWidth:icon.width,iconHeight:icon.height}});
  expect(geometry.buttonWidth).toBeGreaterThanOrEqual(40);expect(geometry.buttonHeight).toBeGreaterThanOrEqual(40);expect(geometry.iconWidth).toBeGreaterThanOrEqual(20);expect(geometry.iconHeight).toBeGreaterThanOrEqual(20);
});

test("the evidence view has one clear investigation entry point",async({page})=>{
  await page.goto("/app/incidents/INC-2026-0042");
  await expect(page.getByText("Evidence package is ready")).toHaveCount(0);
  await expect(page.getByRole("button",{name:"Investigate with AI"})).toHaveCount(1);
});

test("the sidebar omits decorative service-status messaging",async({page})=>{
  await page.goto("/app");
  await expect(page.getByText("8 data sources connected")).toHaveCount(0);
  await expect(page.getByText("Investigation service ready")).toHaveCount(0);
});
