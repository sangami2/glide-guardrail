import type { PolicyClause } from "./investigator-types.ts";

export const policySections = [
  "1. Permit Eligibility",
  "2. Faculty Parking",
  "3. Student Parking",
  "4. Grace Periods",
  "5. Visitor Parking",
  "6. Paid Parking",
  "7. Violation Rules",
  "8. Repeat Violations",
  "9. LPR Enforcement",
  "10. Exceptions",
  "11. Appeals"
] as const;

export const parkingPolicy: PolicyClause[] = [
  { id:"POL-1.1",section:policySections[0],title:"Active credential requirement",text:"A vehicle must be associated with an active permit, paid session, visitor authorization, or documented exception for the lot and time observed.",tags:["permit","eligibility"] },
  { id:"POL-1.2",section:policySections[0],title:"Effective dates",text:"Permit eligibility begins and ends at the effective timestamps recorded on the permit account.",tags:["permit","dates"] },
  { id:"POL-2.1",section:policySections[1],title:"Faculty lot restriction",text:"Faculty-designated lots are restricted to active Faculty, Faculty Evening, ADA, service, and emergency credentials unless a posted visitor window applies.",tags:["faculty","zone"] },
  { id:"POL-2.3",section:policySections[1],title:"Student exclusion",text:"Student permits do not authorize parking in Faculty Lots F1 through F4 outside a documented exception.",tags:["student","faculty"] },
  { id:"POL-3.1",section:policySections[2],title:"Student permit zones",text:"Student Commuter permits authorize Lots S1 through S8 and the East Garage after 3:00 PM.",tags:["student","zones"] },
  { id:"POL-3.4",section:policySections[2],title:"Evening permit access",text:"Student Evening permits authorize East Garage and Lots S3 through S8 from 4:00 PM until 2:00 AM.",tags:["evening","student"] },
  { id:"POL-4.1",section:policySections[3],title:"Entry grace",text:"An unauthorized vehicle may remain in a controlled lot for up to 15 minutes after a confirmed LPR entry before becoming eligible for a parking violation.",tags:["grace","entry"] },
  { id:"POL-4.2",section:policySections[3],title:"Grace timer start",text:"The grace period begins at the confirmed LPR entry timestamp for a parking session and ends when that session closes or the configured grace interval expires.",tags:["grace","timing"] },
  { id:"POL-5.1",section:policySections[4],title:"Visitor authorization",text:"Visitors require a validated host authorization or active paid session in visitor-enabled zones.",tags:["visitor"] },
  { id:"POL-5.3",section:policySections[4],title:"Hosted visitor window",text:"A host authorization remains valid only for the listed vehicle, location, and visit window.",tags:["visitor","exception"] },
  { id:"POL-6.1",section:policySections[5],title:"Payment effective time",text:"A paid parking session is eligible from the provider-confirmed payment timestamp when the correct plate and facility are supplied.",tags:["payment"] },
  { id:"POL-6.3",section:policySections[5],title:"Payment synchronization protection",text:"Enforcement must hold a violation for five minutes when an approved payment provider reports a pending synchronization state.",tags:["payment","integration"] },
  { id:"POL-7.1",section:policySections[6],title:"Violation eligibility",text:"A violation may be created only after credential, zone, grace, payment, and exception checks complete with sufficient evidence.",tags:["violation","evidence"] },
  { id:"POL-7.4",section:policySections[6],title:"Uncertain evidence",text:"Low-confidence plate recognition or unresolved entitlement data must route to manual review rather than automatic enforcement.",tags:["lpr","review"] },
  { id:"POL-8.1",section:policySections[7],title:"Repeat violation escalation",text:"The third confirmed violation for the same vehicle within a rolling 30-day window escalates to the repeat-offender schedule.",tags:["repeat","escalation"] },
  { id:"POL-8.2",section:policySections[7],title:"Escalation exclusions",text:"Voided, appealed, warning-only, and insufficient-evidence events do not count toward repeat-offender escalation.",tags:["repeat","appeal"] },
  { id:"POL-9.1",section:policySections[8],title:"Recognition confidence",text:"Automatic plate matching requires an LPR confidence of at least 92 percent. Lower-confidence observations require secondary validation.",tags:["lpr","confidence"] },
  { id:"POL-9.3",section:policySections[8],title:"Entry and exit pairing",text:"Entry and exit observations must use the same normalized plate identity before a parking session is considered complete.",tags:["lpr","session"] },
  { id:"POL-10.1",section:policySections[9],title:"ADA protection",text:"A verified ADA credential supersedes standard lot restrictions where accessible parking is provided.",tags:["ada","exception"] },
  { id:"POL-10.4",section:policySections[9],title:"Service vehicle exception",text:"Registered university service vehicles may use faculty and restricted lots while an active work order is associated with the vehicle.",tags:["service","exception"] },
  { id:"POL-11.1",section:policySections[10],title:"Appeal evidence",text:"Appeals must preserve the original observation, decision inputs, policy version, configuration snapshot, and any human override.",tags:["appeal","audit"] },
  { id:"POL-11.3",section:policySections[10],title:"Incorrect violation remediation",text:"A violation caused by confirmed system or integration error must be voided and linked to its operational incident.",tags:["appeal","incident"] }
];

export const policyById = Object.fromEntries(parkingPolicy.map(clause=>[clause.id,clause])) as Record<string,PolicyClause>;

export function citationsAreValid(ids:string[]) {
  return ids.every(id=>Boolean(policyById[id]));
}
