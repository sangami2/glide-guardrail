"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Filter, Search } from "lucide-react";
import { classificationLabels, incidents } from "@/lib/incidents";
import type { Classification, IncidentStatus, Severity } from "@/lib/investigator-types";
import { ClassificationBadge, PageTitle, SeverityBadge, StatusBadge } from "./shared";

export default function IncidentsPage() {
  const [query,setQuery]=useState("");const [severity,setSeverity]=useState<Severity|"All">("All");const [classification,setClassification]=useState<Classification|"All">("All");const [status,setStatus]=useState<IncidentStatus|"All">("All");
  const visible=useMemo(()=>incidents.filter(item=>(severity==="All"||item.severity===severity)&&(classification==="All"||item.classificationHint===classification)&&(status==="All"||item.status===status)&&`${item.id} ${item.title} ${item.vehicle.plate} ${item.location}`.toLowerCase().includes(query.toLowerCase())),[query,severity,classification,status]);
  const reset=()=>{setQuery("");setSeverity("All");setClassification("All");setStatus("All")};
  return <div><PageTitle eyebrow="Investigation queue" title="Incidents" description="Operational anomalies correlated across parking systems and ready for evidence-led investigation."/>
    <section className="surface incident-table-surface">
      <div className="table-toolbar"><label className="search-field"><Search size={15}/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search incident, plate, or location"/></label><div className="filter-group"><Filter size={15}/><select aria-label="Severity" value={severity} onChange={event=>setSeverity(event.target.value as Severity|"All")}><option>All</option><option>Critical</option><option>High</option><option>Medium</option><option>Low</option></select><select aria-label="Classification" value={classification} onChange={event=>setClassification(event.target.value as Classification|"All")}><option value="All">All classifications</option>{Object.entries(classificationLabels).map(([value,label])=><option value={value} key={value}>{label}</option>)}</select><select aria-label="Status" value={status} onChange={event=>setStatus(event.target.value as IncidentStatus|"All")}><option>All</option><option>Unresolved</option><option>Investigating</option><option>Ready for review</option><option>Closed</option></select></div></div>
      <div className="result-summary"><span>{visible.length} incidents</span>{(query||severity!=="All"||classification!=="All"||status!=="All")&&<button onClick={reset}>Clear filters</button>}</div>
      <div className="incident-table-wrap"><table className="operations-table"><thead><tr><th>Incident</th><th>Vehicle</th><th>Location</th><th>Severity</th><th>Likely class</th><th>Status</th><th>Observed</th><th><span className="sr-only">Open</span></th></tr></thead><tbody>{visible.map(item=><tr key={item.id}><td><Link href={`/app/incidents/${item.id}`}><code>{item.id}</code><b>{item.title}</b><small>{item.detectedAnomaly}</small></Link></td><td><span className="table-plate"><small>{item.vehicle.state}</small>{item.vehicle.plate}</span><em>{item.vehicle.account}</em></td><td><b>{item.location}</b><small>{item.systems.length} sources</small></td><td><SeverityBadge value={item.severity}/></td><td><ClassificationBadge value={item.classificationHint}/></td><td><StatusBadge value={item.status}/></td><td><b>{new Date(item.observedAt).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})}</b><small>Today</small></td><td><Link className="row-open" aria-label={`Open ${item.id}`} href={`/app/incidents/${item.id}`}><ArrowRight size={15}/></Link></td></tr>)}</tbody></table></div>
      {visible.length===0&&<div className="table-empty"><Search size={21}/><b>No incidents match these filters.</b><p>Clear one or more filters to restore the investigation queue.</p><button onClick={reset}>Reset filters</button></div>}
    </section>
  </div>;
}
