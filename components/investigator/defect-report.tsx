"use client";
import { useState } from "react";
import { Check, Clipboard, Download, FileText } from "lucide-react";
import type { Incident, InvestigationResult } from "@/lib/investigator-types";
import { PolicyCitation } from "./policy-citation";

export default function DefectReport({incident,result,onCitation,notify}:{incident:Incident;result:InvestigationResult;onCitation:(id:string)=>void;notify:(text:string)=>void}) {
  const [copied,setCopied]=useState(false);
  const markdown=buildMarkdown(incident,result);
  const copy=async()=>{await navigator.clipboard?.writeText(markdown);setCopied(true);notify("Investigation report copied as Markdown");window.setTimeout(()=>setCopied(false),1600)};
  const exportJson=()=>{const blob=new Blob([JSON.stringify({incident,result},null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const anchor=document.createElement("a");anchor.href=url;anchor.download=`${incident.id.toLowerCase()}-investigation.json`;anchor.click();URL.revokeObjectURL(url);notify("Structured investigation exported")};
  return <section className="defect-report"><div className="report-toolbar"><div><span><FileText size={14}/>Generated remediation report</span><small>Review before sending to policy, configuration, or engineering owners.</small></div><div><button onClick={copy}>{copied?<Check size={15}/>:<Clipboard size={15}/>} {copied?"Copied":"Copy Report"}</button><button onClick={exportJson}><Download size={15}/>Export JSON</button></div></div>
    <article className="report-document"><header><div><span>{result.recommendation.actionType.replaceAll("_"," ")}</span><h2>{result.defectReport.title}</h2><p>{incident.id} · Northbridge University · {incident.location}</p></div><strong>{result.defectReport.severity}</strong></header>
      <ReportSection title="Description"><p>{result.defectReport.description}</p></ReportSection>
      <div className="report-two"><ReportSection title="Expected behavior"><p>{result.defectReport.expectedBehavior}</p></ReportSection><ReportSection title="Actual behavior"><p>{result.defectReport.actualBehavior}</p></ReportSection></div>
      <ReportSection title="Steps to reproduce"><ol>{result.defectReport.reproductionSteps.map(step=><li key={step}>{step}</li>)}</ol></ReportSection>
      <ReportSection title="Root cause"><p>{result.rootCause}</p></ReportSection>
      <ReportSection title="Evidence references"><div className="report-evidence">{result.evidence.map(item=><span key={item.id}><code>{item.id}</code>{item.description}</span>)}</div></ReportSection>
      <ReportSection title="Policy references"><div className="citation-row">{result.policyCitations.map(item=><PolicyCitation key={item.clauseId} clauseId={item.clauseId} onOpen={onCitation}/>)}</div></ReportSection>
      <ReportSection title="Configuration implicated"><div className="report-config">{result.configurationFindings.length?result.configurationFindings.map(item=><div key={item.key}><code>{item.key}</code><b>{item.currentValue}</b><p>{item.problem}</p></div>):<p>No configuration mismatch was supported by the evidence.</p>}</div></ReportSection>
      <ReportSection title="Proposed remediation"><p>{result.recommendation.primaryAction}</p>{result.recommendation.proposedConfig&&<pre>{JSON.stringify(result.recommendation.proposedConfig,null,2)}</pre>}</ReportSection>
      <div className="report-two"><ReportSection title="Acceptance criteria"><ol>{result.defectReport.acceptanceCriteria.map(item=><li key={item}>{item}</li>)}</ol></ReportSection><ReportSection title="Regression tests"><ol>{result.defectReport.regressionTests.map(item=><li key={item}>{item}</li>)}</ol></ReportSection></div>
    </article>
  </section>;
}

function ReportSection({title,children}:{title:string;children:React.ReactNode}) {return <section className="report-section"><h3>{title}</h3>{children}</section>}
function buildMarkdown(incident:Incident,result:InvestigationResult){return `# ${result.defectReport.title}\n\n**Incident:** ${incident.id}\n**Severity:** ${result.defectReport.severity}\n**Classification:** ${result.classification}\n**Environment:** Northbridge University · ${incident.location}\n\n## Description\n${result.defectReport.description}\n\n## Expected behavior\n${result.defectReport.expectedBehavior}\n\n## Actual behavior\n${result.defectReport.actualBehavior}\n\n## Steps to reproduce\n${result.defectReport.reproductionSteps.map((step,index)=>`${index+1}. ${step}`).join("\n")}\n\n## Root cause\n${result.rootCause}\n\n## Policy references\n${result.policyCitations.map(item=>`- ${item.clauseId}: ${item.explanation}`).join("\n")}\n\n## Acceptance criteria\n${result.defectReport.acceptanceCriteria.map(item=>`- [ ] ${item}`).join("\n")}\n\n## Regression tests\n${result.defectReport.regressionTests.map(item=>`- ${item}`).join("\n")}`}
