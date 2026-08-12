"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, Clock3, Filter, Search } from "lucide-react";
import { allEvidence } from "@/lib/incidents";
import type { EvidenceRecord, SystemName } from "@/lib/investigator-types";
import { formatCentralTime } from "@/lib/time";
import { PageTitle, SourceIcon } from "./shared";

export default function LogsPage() {
  const [query,setQuery]=useState("");const [system,setSystem]=useState<SystemName|"All">("All");const [status,setStatus]=useState<EvidenceRecord["status"]|"All">("All");const [expanded,setExpanded]=useState<string|null>(null);
  useEffect(()=>{const value=new URLSearchParams(window.location.search).get("system") as SystemName|null;if(value)setSystem(value)},[]);
  const systems=Array.from(new Set(allEvidence.map(item=>item.system)));
  const visible=useMemo(()=>allEvidence.filter(item=>(system==="All"||item.system===system)&&(status==="All"||item.status===status)&&`${item.id} ${item.incidentId} ${item.title} ${item.detail} ${Object.values(item.fields).join(" ")}`.toLowerCase().includes(query.toLowerCase())),[query,status,system]);
  return <div><PageTitle eyebrow="Unified evidence explorer" title="Cross-system Logs" description="Inspect the source records that investigations correlate across LPR, sessions, permits, enforcement, payments, and integrations." actions={<span className="live-ingest"><i/>Live ingest · 8 sources</span>}/>
    <section className="surface logs-explorer"><div className="table-toolbar"><label className="search-field"><Search size={15}/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search event ID, incident, plate, transaction…"/></label><div className="filter-group"><Filter size={14}/><select aria-label="System" value={system} onChange={event=>setSystem(event.target.value as SystemName|"All")}><option>All</option>{systems.map(item=><option key={item}>{item}</option>)}</select><select aria-label="Log status" value={status} onChange={event=>setStatus(event.target.value as EvidenceRecord["status"]|"All")}><option>All</option><option>normal</option><option>warning</option><option>error</option><option>info</option></select></div></div><div className="log-count"><Clock3 size={13}/>{visible.length} records · timestamps normalized to Central Time</div>
      <div className="log-stream">{visible.map(record=><article className={`log-record ${expanded===record.id?"expanded":""}`} key={record.id}><div className="log-record-row"><button className="log-expand" aria-label={`${expanded===record.id?"Collapse":"Expand"} ${record.id}`} onClick={()=>setExpanded(expanded===record.id?null:record.id)}><span className={`record-icon ${record.status}`}><SourceIcon status={record.status}/></span></button><time>{formatCentralTime(record.timestamp,{seconds:true,hour12:false})}</time><span className="log-system">{record.system}</span><code>{record.id}</code><button className="log-message" onClick={()=>setExpanded(expanded===record.id?null:record.id)}><b>{record.title}</b><small>{record.detail}</small></button><Link href={`/app/incidents/${record.incidentId}`}>{record.incidentId}</Link><button className="log-chevron" aria-label={`${expanded===record.id?"Collapse":"Expand"} details for ${record.id}`} onClick={()=>setExpanded(expanded===record.id?null:record.id)}><ChevronRight size={14}/></button></div>{expanded===record.id&&<div className="log-detail"><div>{Object.entries(record.fields).map(([key,value])=><span key={key}><code>{key}</code><b>{String(value)}</b></span>)}</div><Link href={`/app/incidents/${record.incidentId}`}>Open incident workspace <ChevronRight size={13}/></Link></div>}</article>)}{visible.length===0&&<div className="table-empty"><Search size={20}/><b>No source records match.</b><button onClick={()=>{setQuery("");setSystem("All");setStatus("All")}}>Reset filters</button></div>}</div>
    </section>
  </div>;
}
