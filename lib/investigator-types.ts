export type IncidentStatus = "Unresolved" | "Investigating" | "Ready for review" | "Closed";
export type Severity = "Critical" | "High" | "Medium" | "Low";
export type Classification =
  | "policy_gap"
  | "configuration"
  | "software_defect"
  | "integration"
  | "lpr_hardware"
  | "payment"
  | "permit_mismatch"
  | "expected_behavior"
  | "insufficient_evidence";

export type SystemName = "LPR" | "Sessions" | "Permits" | "Enforcement" | "Violations" | "Payments" | "Configuration" | "Integrations";

export interface PolicyClause {
  id: string;
  section: string;
  title: string;
  text: string;
  tags: string[];
}

export interface EvidenceRecord {
  id: string;
  incidentId: string;
  system: SystemName;
  timestamp: string;
  title: string;
  detail: string;
  status: "normal" | "warning" | "error" | "info";
  fields: Record<string, string | number | boolean>;
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  label: string;
  detail: string;
  system: SystemName;
  tone: "normal" | "warning" | "error" | "pattern";
  evidenceIds: string[];
}

export interface InvestigationResult {
  summary: string;
  classification: Classification;
  secondaryClassification?: Classification;
  failurePoint: { system: string; component: string; description: string };
  confidence: number;
  rootCause: string;
  evidence: { id: string; type: string; description: string }[];
  policyCitations: { clauseId: string; explanation: string }[];
  configurationFindings: { key: string; currentValue: string; problem: string }[];
  recommendation: {
    primaryAction: string;
    actionType: "policy_change" | "configuration_change" | "engineering_change" | "operational_change" | "no_change";
    rationale: string;
    alternatives: string[];
    proposedPolicy?: string;
    proposedConfig?: Record<string, string | number | boolean>;
  };
  defectReport: {
    title: string;
    severity: Severity;
    description: string;
    expectedBehavior: string;
    actualBehavior: string;
    reproductionSteps: string[];
    acceptanceCriteria: string[];
    regressionTests: string[];
  };
}

export interface Incident {
  id: string;
  title: string;
  detectedAnomaly: string;
  severity: Severity;
  status: IncidentStatus;
  vehicle: { plate: string; state: string; make: string; color: string; account: string };
  location: string;
  timeRange: string;
  observedAt: string;
  summary: string;
  systems: SystemName[];
  classificationHint: Classification;
  timeline: TimelineEvent[];
  evidence: EvidenceRecord[];
  result: InvestigationResult;
}

export interface InvestigationStage {
  id: string;
  agent: string;
  task: string;
  result: string;
  evidenceCount: number;
}
