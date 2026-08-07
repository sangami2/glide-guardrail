import assert from "node:assert/strict";
import test from "node:test";
import { evaluateCompliance, requirementsCompleteness, roleCan } from "./compliance.ts";

test("externally confirmed reservation with missing internal entitlement fails safe", () => {
  const result = evaluateCompliance({
    credential: "External Reservation",
    externalConfirmed: true,
    internalEntitlementPresent: false
  });

  assert.equal(result.entitlement, "Unresolved");
  assert.equal(result.decision, "Review Required");
  assert.equal(result.enforcement, "Held");
});

test("student entitlement and compliance decision remain separate through grace", () => {
  const duringGrace = evaluateCompliance({
    credential: "Student Permit",
    afterRelocationCutoff: true,
    graceExpired: false
  });
  const afterGrace = evaluateCompliance({
    credential: "Student Permit",
    afterRelocationCutoff: true,
    graceExpired: true
  });

  assert.equal(duringGrace.entitlement, "Invalid");
  assert.equal(duringGrace.decision, "Grace Period");
  assert.equal(duringGrace.enforcement, "Held");
  assert.equal(afterGrace.decision, "Violation");
  assert.equal(afterGrace.enforcement, "Eligible");
});

test("requirements completeness has explicit provenance", () => {
  const checks = Array.from({ length: 11 }, () => "complete" as const);
  assert.equal(requirementsCompleteness([...checks, "partial"]), 92);
  assert.equal(requirementsCompleteness([...checks, "missing"]), 92);
});

test("role permissions preserve consequential boundaries", () => {
  assert.equal(roleCan("Product Manager", "edit"), true);
  assert.equal(roleCan("Product Manager", "publish"), false);
  assert.equal(roleCan("Compliance Admin", "override"), true);
  assert.equal(roleCan("Site Admin", "publish"), false);
  assert.equal(roleCan("Viewer", "simulate"), false);
});
