"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, ArrowRight, Braces, Car, Check, ChevronRight, Clock3, ExternalLink, FileText, MapPin, Radio, ScanSearch, ShieldAlert, UserRound } from "lucide-react";
import { incidentById } from "@/lib/incidents";
import type { EvidenceRecord, InvestigationResult, SystemName } from "@/lib/investigator-types";
import { ClassificationBadge, EmptyState, SeverityBadge, SourceIcon, StatusBadge } from "./shared";
import InvestigationPanel from "./investigation-panel";
import DefectReport from "./defect-report";
import { PolicyDrawer } from "./policy-citation";

type WorkspaceTab="Evidence"|"Investigation"|"Defect Report";
const resultStorageKey=(incidentId:string)=>`glide-investigator-result:${incidentId}`;
const tabStorageKey=(incidentId:string)=>`glide-investigator-tab:${incidentId}`;

export default function IncidentWorkspace({incidentId,notify}:{incidentId:string;notify:(text:string)=>void}) {
  const incident=incidentById[incidentId];
  const [tab,setTab]=useState<WorkspaceTab>("Evidence");const [result,setResult]=useState<InvestigationResult|null>(null);const [hydrated,setHydrated]=useState(false);const [clause,setClause]=useState<string|null>(null);const [selectedEvidence,setSelectedEvidence]=useState<EvidenceRecord|null>(null);
  useEffect(()=>{
    setHydrated(false);setResult(null);setTab("Evidence");
    try{
      const storedResult=localStorage.getItem(resultStorageKey(incidentId));
      const restored=storedResult?JSON.parse(storedResult) as InvestigationResult:null;
      const storedTab=localStorage.getItem(tabStorageKey(incidentId)) as WorkspaceTab|null;
      setResult(restored);
      if(storedTab==="Evidence"||storedTab==="Investigation"||(storedTab==="Defect Report"&&restored))setTab(storedTab);
    }catch{localStorage.removeItem(resultStorageKey(incidentId));localStorage.removeItem(tabStorageKey(incidentId))}
    finally{setHydrated(true)}
  },[incidentId]);
  useEffect(()=>{
    if(!hydrated)return;
    if(result)localStorage.setItem(resultStorageKey(incidentId),JSON.stringify(result));else localStorage.removeItem(resultStorageKey(incidentId));
    localStorage.setItem(tabStorageKey(incidentId),tab==="Defect Report"&&!result?"Evidence":tab);
  },[hydrated,incidentId,result,tab]);
  useEffect(()=>{
    const reset=()=>{setResult(null);setTab("Evidence");setClause(null);setSelectedEvidence(null)};
    window.addEventListener("glide-investigator-reset",reset);return()=>window.removeEventListener("glide-investigator-reset",reset);
  },[]);
  if(!incident)return <EmptyState title="Incident not found" detail="The requested incident ID does not exist in this prototype." action={<Link href="/app/incidents">Return to incidents</Link>}/>;
  const begin=()=>setTab("Investigation");
  return <div className="incident-workspace"><Link className="back-link" href="/app/incidents"><ArrowLeft size={14}/>All incidents</Link>
    <header className="incident-header"><div className="incident-heading"><span className="incident-id">{incident.id}</span><div className="incident-title-line"><h1>{incident.title}</h1><SeverityBadge value={incident.severity}/><StatusBadge value={result?"Ready for review":incident.status}/></div><p>{incident.summary}</p></div><div className="incident-header-actions"><button className="secondary-action" onClick={()=>notify("Incident link copied")}><ExternalLink size={15}/>Share</button><button className="primary-action" onClick={begin}><ScanSearch size={16}/>{result?"View Investigation":"Investigate with AI"}</button></div></header>
    <section className="incident-facts"><div><Car size={16}/><span><small>Vehicle</small><b>{incident.vehicle.state} {incident.vehicle.plate}</b><em>{incident.vehicle.make} · {incident.vehicle.color}</em></span></div><div><MapPin size={16}/><span><small>Location</small><b>{incident.location}</b><em>Northbridge University</em></span></div><div><Clock3 size={16}/><span><small>Time range</small><b>{incident.timeRange}</b><em>{incident.timeline.length} correlated events</em></span></div><div><ShieldAlert size={16}/><span><small>Detected anomaly</small><b>{incident.detectedAnomaly}</b><em>Rules-based monitor</em></span></div><div><UserRound size={16}/><span><small>Account</small><b>{incident.vehicle.account}</b><em>Identity resolved</em></span></div></section>
    <nav className="workspace-tabs" aria-label="Incident workspace sections">{(["Evidence","Investigation","Defect Report"] as WorkspaceTab[]).map(item=><button key={item} className={tab===item?"active":""} disabled={item==="Defect Report"&&!result} onClick={()=>setTab(item)}>{item==="Evidence"?<Radio size={15}/>:item==="Investigation"?<ScanSearch size={15}/>:<FileText size={15}/>}<span>{item}</span>{item==="Evidence"&&<em>{incident.evidence.length}</em>}{item==="Defect Report"&&result&&<Check size={13}/>}</button>)}</nav>
    {tab==="Evidence"&&<EvidenceView incident={incident} onInvestigate={begin} onSelect={setSelectedEvidence}/>} 
    {tab==="Investigation"&&<InvestigationPanel incident={incident} result={result} setResult={setResult} onCitation={setClause} onReport={()=>setTab("Defect Report")}/>} 
    {tab==="Defect Report"&&result&&<DefectReport incident={incident} result={result} onCitation={setClause} notify={notify}/>} 
    {clause&&<PolicyDrawer clauseId={clause} onClose={()=>setClause(null)}/>} 
    {selectedEvidence&&<EvidenceDrawer record={selectedEvidence} onClose={()=>setSelectedEvidence(null)}/>} 
  </div>;
}

function EvidenceView({incident,onInvestigate,onSelect}:{incident:NonNullable<(typeof incidentById)[string]>;onInvestigate:()=>void;onSelect:(item:EvidenceRecord)=>void}) {
  const [system,setSystem]=useState<SystemName|"All">("All");
  const visible=useMemo(()=>system==="All"?incident.evidence:incident.evidence.filter(item=>item.system===system),[incident,system]);
  return <div className="evidence-layout"><section className="surface incident-timeline"><div className="surface-header"><div><span>Chronological reconstruction</span><h2>Incident timeline</h2></div><small>{incident.timeline.length} events · CT</small></div><div className="timeline-list">{incident.timeline.map((event,index)=><button key={event.id} className={`timeline-event ${event.tone}`} onClick={()=>{const record=incident.evidence.find(item=>event.evidenceIds.includes(item.id));if(record)onSelect(record)}}><div className="timeline-rail"><span>{event.tone==="pattern"?<Braces size={13}/>:event.tone==="error"?<AlertTriangle size={13}/>:<Check size={13}/>}</span>{index<incident.timeline.length-1&&<i/>}</div><time>{new Date(event.timestamp).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit",second:"2-digit"})}</time><div><span>{event.system}</span><b>{event.label}</b><p>{event.detail}</p><small>{event.evidenceIds.join(" · ")}</small></div><ChevronRight size={14}/></button>)}</div><div className="pattern-callout"><Braces size={18}/><div><b>Repeated-entry pattern visible in raw evidence</b><p>Three short sessions total 37 minutes and 30 seconds, but each independent session stays below the 15-minute threshold.</p></div></div></section>
    <aside className="evidence-side"><section className="surface identity-card"><div className="surface-header"><div><span>Resolved identity</span><h2>{incident.vehicle.state} {incident.vehicle.plate}</h2></div><span className="identity-confidence">Verified</span></div><dl><div><dt>Account</dt><dd>{incident.vehicle.account}</dd></div><div><dt>Permit</dt><dd>{incident.evidence.find(item=>item.system==="Permits")?.fields.permit?.toString()||"Account record"}</dd></div><div><dt>Observed lot</dt><dd>{incident.location}</dd></div><div><dt>Systems linked</dt><dd>{incident.systems.length}</dd></div></dl></section><section className="surface investigate-card"><span><ScanSearch size={19}/></span><h2>Evidence package is ready</h2><p>{incident.evidence.length} records have linked identities and timestamps. Start the investigation to compare behavior with policy and configuration.</p><button onClick={onInvestigate}>Investigate with AI <ArrowRight size={14}/></button></section></aside>
    <section className="surface raw-evidence"><div className="surface-header"><div><span>Manual inspection</span><h2>Correlated source records</h2></div><label>System<select value={system} onChange={event=>setSystem(event.target.value as SystemName|"All")}><option>All</option>{incident.systems.map(item=><option key={item}>{item}</option>)}</select></label></div><div className="record-grid">{visible.map(record=><button key={record.id} onClick={()=>onSelect(record)}><span className={`record-icon ${record.status}`}><SourceIcon status={record.status}/></span><span><small>{record.system} · {new Date(record.timestamp).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit",second:"2-digit"})}</small><b>{record.title}</b><p>{record.detail}</p><code>{record.id}</code></span><ChevronRight size={14}/></button>)}</div></section>
  </div>;
}

function EvidenceDrawer({record,onClose}:{record:EvidenceRecord;onClose:()=>void}) {return <div className="drawer-layer"><button className="drawer-scrim" onClick={onClose} aria-label="Close evidence"/><aside className="evidence-drawer" role="dialog" aria-modal="true" aria-labelledby="evidence-title"><header><div><span>{record.system} source record</span><code>{record.id}</code></div><button onClick={onClose} aria-label="Close"><span aria-hidden>×</span></button></header><div><span className={`record-status ${record.status}`}><SourceIcon status={record.status}/>{record.status}</span><h2 id="evidence-title">{record.title}</h2><p>{record.detail}</p><dl><div><dt>Timestamp</dt><dd>{new Date(record.timestamp).toLocaleString("en-US",{dateStyle:"medium",timeStyle:"long"})}</dd></div><div><dt>Incident</dt><dd>{record.incidentId}</dd></div><div><dt>Source system</dt><dd>{record.system}</dd></div></dl><h3>Record fields</h3><div className="field-table">{Object.entries(record.fields).map(([key,value])=><div key={key}><code>{key}</code><span>{String(value)}</span></div>)}</div></div></aside></div>}
