import assert from "node:assert/strict";
import test from "node:test";
import { incidents, incidentById, systemConfiguration } from "./incidents.ts";
import { parkingPolicy, policyById } from "./policy.ts";
import { validateInvestigation } from "./investigation-schema.ts";
import { formatCentralDateTime, formatCentralDayLabel, formatCentralTime } from "./time.ts";

test("incident library has unique, linked, chronologically valid records",()=>{
  assert.ok(incidents.length>=8);
  assert.equal(new Set(incidents.map(item=>item.id)).size,incidents.length);
  for(const incident of incidents){
    const evidenceIds=new Set(incident.evidence.map(item=>item.id));
    assert.equal(evidenceIds.size,incident.evidence.length,`${incident.id} evidence IDs must be unique`);
    assert.ok(incident.evidence.every(item=>item.incidentId===incident.id));
    assert.ok(incident.timeline.every(item=>item.evidenceIds.every(id=>evidenceIds.has(id))),`${incident.id} timeline must reference real evidence`);
    for(let index=1;index<incident.timeline.length;index++)assert.ok(incident.timeline[index-1].timestamp<=incident.timeline[index].timestamp,`${incident.id} timeline is chronological`);
    validateInvestigation(incident.result,incident);
  }
});

test("every investigation citation resolves to the governed policy",()=>{
  assert.ok(parkingPolicy.length>=20);
  assert.equal(new Set(parkingPolicy.map(item=>item.id)).size,parkingPolicy.length);
  for(const incident of incidents){
    for(const citation of incident.result.policyCitations)assert.ok(policyById[citation.clauseId],`${incident.id} references ${citation.clauseId}`);
  }
});

test("policy describes the active grace rule without spelling out the inferred gap",()=>{
  const clause=policyById["POL-4.2"];
  assert.match(clause.text,/confirmed LPR entry timestamp/);
  assert.doesNotMatch(`${clause.title} ${clause.text} ${clause.tags.join(" ")}`,/does not define|repeat.entry|cumulative/i);
});

test("the primary demo classifies grace gaming as policy and configuration, not software",()=>{
  const incident=incidentById["INC-2026-0042"];
  assert.equal(incident.result.classification,"policy_gap");
  assert.equal(incident.result.secondaryClassification,"configuration");
  assert.ok(incident.result.rootCause.toLowerCase().includes("not evidence of a software defect"));
  assert.ok(incident.result.policyCitations.some(item=>item.clauseId==="POL-4.2"));
  assert.equal(incident.result.recommendation.actionType,"configuration_change");
  assert.equal(incident.evidence.filter(item=>item.system==="Sessions").length,3);
});

test("the library exercises materially different failure classifications",()=>{
  const classes=new Set(incidents.map(item=>item.result.classification));
  for(const required of ["policy_gap","configuration","software_defect","integration","lpr_hardware","payment","expected_behavior","insufficient_evidence"])assert.ok(classes.has(required as never),`missing ${required}`);
  assert.equal(incidentById["INC-2026-0049"].result.recommendation.actionType,"no_change");
  assert.equal(incidentById["INC-2026-0050"].result.classification,"insufficient_evidence");
});

test("schema rejects fabricated policy or evidence references",()=>{
  const incident=incidentById["INC-2026-0042"];
  assert.throws(()=>validateInvestigation({...incident.result,policyCitations:[{clauseId:"POL-99.9",explanation:"Fabricated"}]},incident),/unknown IDs/);
  assert.throws(()=>validateInvestigation({...incident.result,evidence:[{id:"LOG-DOES-NOT-EXIST",type:"log",description:"Fabricated record"}]},incident),/unknown IDs/);
});

test("configuration includes the exact evidence needed to distinguish gaps and defects",()=>{
  const keys=new Set(systemConfiguration.map(item=>item.key));
  assert.ok(keys.has("repeat_entry_behavior"));
  assert.ok(keys.has("rolling_grace_window_hours"));
  assert.ok(keys.has("violation_threshold"));
  assert.ok(keys.has("auto_match_confidence"));
  assert.ok(keys.has("payment_sync_window_seconds"));
});

test("rendered operational timestamps are stable in Central Time",()=>{
  assert.equal(formatCentralTime("2026-08-11T09:02:11-05:00"),"9:02 AM");
  assert.equal(formatCentralTime("2026-08-11T09:02:11-05:00",{seconds:true,hour12:false}),"09:02:11");
  assert.match(formatCentralDateTime("2026-08-11T09:02:11-05:00"),/Aug 11, 2026, 9:02:11 AM CDT/);
  assert.equal(formatCentralDayLabel("2026-08-11T23:30:00Z"),"Tuesday · August 11");
});
