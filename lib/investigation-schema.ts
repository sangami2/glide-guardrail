import { z } from "zod";
import { policyById } from "./policy.ts";
import type { Incident, InvestigationResult } from "./investigator-types.ts";

const classifications = ["policy_gap","configuration","software_defect","integration","lpr_hardware","payment","permit_mismatch","expected_behavior","insufficient_evidence"] as const;
const actionTypes = ["policy_change","configuration_change","engineering_change","operational_change","no_change"] as const;
const severities = ["Critical","High","Medium","Low"] as const;

export const investigationResultSchema = z.object({
  summary:z.string().min(20),
  classification:z.enum(classifications),
  secondaryClassification:z.enum(classifications).optional(),
  failurePoint:z.object({system:z.string().min(1),component:z.string().min(1),description:z.string().min(10)}),
  confidence:z.number().min(0).max(100),
  rootCause:z.string().min(30),
  evidence:z.array(z.object({id:z.string().min(1),type:z.string().min(1),description:z.string().min(5)})).min(1),
  policyCitations:z.array(z.object({clauseId:z.string().regex(/^POL-\d+\.\d+$/),explanation:z.string().min(5)})),
  configurationFindings:z.array(z.object({key:z.string().min(1),currentValue:z.string(),problem:z.string().min(5)})),
  recommendation:z.object({
    primaryAction:z.string().min(10),actionType:z.enum(actionTypes),rationale:z.string().min(20),alternatives:z.array(z.string()),
    proposedPolicy:z.string().optional(),proposedConfig:z.record(z.string(),z.union([z.string(),z.number(),z.boolean()])).optional()
  }),
  defectReport:z.object({title:z.string().min(8),severity:z.enum(severities),description:z.string().min(10),expectedBehavior:z.string().min(5),actualBehavior:z.string().min(5),reproductionSteps:z.array(z.string()).min(1),acceptanceCriteria:z.array(z.string()).min(1),regressionTests:z.array(z.string()).min(1)})
});

export function validateInvestigation(candidate:unknown,incident:Incident):InvestigationResult {
  const result=investigationResultSchema.parse(candidate);
  const evidenceIds=new Set(incident.evidence.map(item=>item.id));
  const missingEvidence=result.evidence.filter(item=>!evidenceIds.has(item.id)).map(item=>item.id);
  const missingCitations=result.policyCitations.filter(item=>!policyById[item.clauseId]).map(item=>item.clauseId);
  if(missingEvidence.length||missingCitations.length){
    throw new Error(`Investigation referenced unknown IDs: ${[...missingEvidence,...missingCitations].join(", ")}`);
  }
  return result;
}

export const investigationJsonSchema = z.toJSONSchema(investigationResultSchema,{target:"draft-7"});
