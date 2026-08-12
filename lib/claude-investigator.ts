import "server-only";
import { incidentById } from "./incidents.ts";
import { parkingPolicy } from "./policy.ts";
import { investigationJsonSchema, validateInvestigation } from "./investigation-schema.ts";
import type { Incident, InvestigationResult } from "./investigator-types.ts";

type ClaudeResponse={content?:Array<{type:string;input?:unknown;text?:string}>;error?:{message?:string}};

function buildPrompt(incident:Incident) {
  return `Investigate this parking operations incident as an evidence-constrained investigation system.

Responsibilities:
1. Reconstruct the timeline from linked events.
2. Resolve identity, permit, location, and zone eligibility.
3. Compare behavior with policy clauses and production configuration.
4. Inspect integration, payment, LPR, enforcement, and violation evidence.
5. Classify the primary cause. Do not call a behavior a software defect unless evidence shows runtime behavior contradicting correct policy and configuration.
6. Recommend the smallest appropriate remediation and prepare a defect/remediation report.

Rules:
- Use only evidence IDs and policy clause IDs supplied below.
- Never invent a policy citation, event, or outcome.
- expected_behavior and insufficient_evidence are valid conclusions.
- Do not reveal private chain-of-thought. Return only structured findings through the provided tool.

INCIDENT
${JSON.stringify(incident,null,2)}

NORTHBRIDGE POLICY
${JSON.stringify(parkingPolicy,null,2)}`;
}

async function requestClaude(incident:Incident,repairNote?:string):Promise<unknown> {
  const apiKey=process.env.ANTHROPIC_API_KEY;
  if(!apiKey)throw new Error("ANTHROPIC_API_KEY is required when DEMO_MODE=false");
  const response=await fetch("https://api.anthropic.com/v1/messages",{
    method:"POST",
    headers:{"content-type":"application/json","x-api-key":apiKey,"anthropic-version":"2023-06-01"},
    body:JSON.stringify({
      model:process.env.ANTHROPIC_MODEL||"claude-sonnet-4-5",
      max_tokens:6000,
      temperature:0,
      system:"You are the synthesis layer in a parking-incident investigation workflow. Produce evidence-backed operational findings, not hidden reasoning.",
      messages:[{role:"user",content:`${buildPrompt(incident)}${repairNote?`\n\nVALIDATION REPAIR\n${repairNote}`:""}`}],
      tools:[{name:"submit_investigation",description:"Submit the validated final investigation result.",input_schema:investigationJsonSchema}],
      tool_choice:{type:"tool",name:"submit_investigation"}
    })
  });
  const payload=await response.json() as ClaudeResponse;
  if(!response.ok)throw new Error(payload.error?.message||`Claude API returned ${response.status}`);
  const tool=payload.content?.find(block=>block.type==="tool_use");
  if(!tool?.input)throw new Error("Claude did not return the required structured investigation tool output");
  return tool.input;
}

export async function investigateIncident(incidentId:string):Promise<{result:InvestigationResult;mode:"demo"|"claude"}> {
  const incident=incidentById[incidentId];
  if(!incident)throw new Error("Unknown incident");
  const demoMode=process.env.DEMO_MODE!=="false";
  if(demoMode)return {result:validateInvestigation(incident.result,incident),mode:"demo"};
  try {
    const first=await requestClaude(incident);
    return {result:validateInvestigation(first,incident),mode:"claude"};
  } catch(error) {
    if(error instanceof Error&&error.message.includes("unknown IDs")){
      const retry=await requestClaude(incident,`Your previous response failed validation: ${error.message}. Use only supplied evidence and policy IDs.`);
      return {result:validateInvestigation(retry,incident),mode:"claude"};
    }
    throw error;
  }
}

export async function answerClaudeQuestion(incidentId:string,question:string) {
  const incident=incidentById[incidentId];
  if(!incident)throw new Error("Unknown incident");
  if(process.env.DEMO_MODE!=="false")return {answer:answerDemoQuestion(incidentId,question),mode:"demo" as const};
  const apiKey=process.env.ANTHROPIC_API_KEY;
  if(!apiKey)throw new Error("ANTHROPIC_API_KEY is required when DEMO_MODE=false");
  const investigation=await investigateIncident(incidentId);
  const response=await fetch("https://api.anthropic.com/v1/messages",{
    method:"POST",
    headers:{"content-type":"application/json","x-api-key":apiKey,"anthropic-version":"2023-06-01"},
    body:JSON.stringify({
      model:process.env.ANTHROPIC_MODEL||"claude-sonnet-4-5",
      max_tokens:900,
      temperature:0,
      system:"Answer as a parking incident investigator. Use only the supplied incident evidence, validated investigation, configuration findings, and policy citations. If the evidence cannot answer the question, say so directly. Do not reveal private chain-of-thought.",
      messages:[{role:"user",content:`INCIDENT EVIDENCE\n${JSON.stringify(incident)}\n\nVALIDATED INVESTIGATION\n${JSON.stringify(investigation.result)}\n\nOPERATOR QUESTION\n${question}`}]
    })
  });
  const payload=await response.json() as ClaudeResponse;
  if(!response.ok)throw new Error(payload.error?.message||`Claude API returned ${response.status}`);
  const answer=payload.content?.filter(block=>block.type==="text").map(block=>block.text||"").join("\n").trim();
  if(!answer)throw new Error("Claude returned an empty follow-up response");
  return {answer,mode:"claude" as const};
}

export function answerDemoQuestion(incidentId:string,question:string) {
  const incident=incidentById[incidentId];
  if(!incident)throw new Error("Unknown incident");
  const normalized=question.toLowerCase();
  if(normalized.includes("engineering")||normalized.includes("bug"))return `This is classified as ${incident.result.classification.replaceAll("_"," ")}, not automatically as an engineering defect. ${incident.result.recommendation.rationale}`;
  if(normalized.includes("configuration"))return incident.result.configurationFindings.length?incident.result.configurationFindings.map(item=>`${item.key} = ${item.currentValue}: ${item.problem}`).join(" "):"The investigation found no configuration mismatch supported by the available evidence.";
  if(normalized.includes("policy"))return incident.result.policyCitations.map(item=>`${item.clauseId}: ${item.explanation}`).join(" ");
  if(normalized.includes("test"))return `Recommended regression coverage: ${incident.result.defectReport.regressionTests.join("; ")}`;
  if(normalized.includes("visitor"))return "The proposed control is scoped to unauthorized repeat entries in restricted lots. Visitor parking should remain unaffected unless the same rolling rule is explicitly enabled for a visitor zone.";
  return `${incident.result.summary} Recommended next step: ${incident.result.recommendation.primaryAction}`;
}
