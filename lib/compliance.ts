import type { Role } from "./types.ts";

export type EnforcementState = "Held" | "Eligible" | "No action";

export interface EvaluationInput {
  credential: "Student Permit" | "Faculty Permit" | "External Reservation";
  afterRelocationCutoff?: boolean;
  graceExpired?: boolean;
  externalConfirmed?: boolean;
  internalEntitlementPresent?: boolean;
}

export interface EvaluationResult {
  entitlement: "Valid" | "Invalid" | "Unresolved";
  decision: "Compliant" | "Grace Period" | "Review Required" | "Violation";
  enforcement: EnforcementState;
  reason: string;
}

export function evaluateCompliance(input: EvaluationInput): EvaluationResult {
  if (input.credential === "External Reservation" && input.externalConfirmed && !input.internalEntitlementPresent) {
    return {
      entitlement: "Unresolved",
      decision: "Review Required",
      enforcement: "Held",
      reason: "Externally confirmed entitlement is unresolved internally."
    };
  }

  if (input.credential === "Student Permit" && input.afterRelocationCutoff) {
    if (!input.graceExpired) {
      return {
        entitlement: "Invalid",
        decision: "Grace Period",
        enforcement: "Held",
        reason: "The student entitlement is invalid, but the configured relocation grace period remains active."
      };
    }
    return {
      entitlement: "Invalid",
      decision: "Violation",
      enforcement: "Eligible",
      reason: "The student entitlement is invalid and the relocation grace period has expired."
    };
  }

  return {
    entitlement: "Valid",
    decision: "Compliant",
    enforcement: "No action",
    reason: "The credential remains valid under the active policy."
  };
}

const permissions: Record<Role, readonly string[]> = {
  "Product Manager": ["edit", "simulate", "approval", "defect"],
  "Compliance Admin": ["edit", "simulate", "override", "publish"],
  "Site Admin": ["edit", "simulate", "configure"],
  Viewer: []
};

export function roleCan(role: Role, permission: string): boolean {
  return permissions[role].includes(permission);
}

export function requirementsCompleteness(checks: readonly ("complete" | "partial" | "missing")[]): number {
  if (checks.length === 0) return 0;
  const earned = checks.reduce<number>((total, check) => total + (check === "complete" ? 1 : 0), 0);
  return Math.round((earned / checks.length) * 100);
}
