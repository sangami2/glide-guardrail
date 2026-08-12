"use client";
import Link from "next/link";
import { ArrowRight, CheckCircle2, CircleAlert, Clock3, FileSearch, Plus, ScanSearch, SearchCheck, ShieldAlert, SlidersHorizontal } from "lucide-react";
import { incidents } from "@/lib/incidents";
import { formatCentralDayLabel, formatCentralTime } from "@/lib/time";
import { ClassificationBadge, PageTitle, SeverityBadge, StatusBadge } from "./shared";

export default function OverviewPage({onGenerate}:{onGenerate:()=>void}) {
  return <div><PageTitle eyebrow={formatCentralDayLabel()} title="Operations overview" description="Evidence health, open anomalies, and recent AI investigations across Northbridge University." actions={<button className="primary-action" onClick={onGenerate}><Plus size={16}/>Generate Incident</button>}/>
    <section className="metric-strip">
      <article><span className="metric-icon warn"><CircleAlert size={17}/></span><div><small>Incidents today</small><b>12</b><em>4 since 8:00 AM</em></div></article>
      <article><span className="metric-icon risk"><ShieldAlert size={17}/></span><div><small>Unresolved</small><b>5</b><em>1 high priority</em></div></article>
      <article><span className="metric-icon neutral"><FileSearch size={17}/></span><div><small>Violations generated</small><b>148</b><em>3 under review</em></div></article>
      <article><span className="metric-icon good"><SearchCheck size={17}/></span><div><small>Investigations complete</small><b>7</b><em>Median 2m 14s</em></div></article>
      <article><span className="metric-icon warn"><SlidersHorizontal size={17}/></span><div><small>Configuration anomalies</small><b>3</b><em>2 require approval</em></div></article>
    </section>
    <div className="overview-grid">
      <section className="surface recent-incidents"><div className="surface-header"><div><span>Active queue</span><h2>Recent incidents</h2></div><Link href="/app/incidents">View all <ArrowRight size={14}/></Link></div>
        <div className="incident-list">{incidents.slice(0,5).map(item=><Link href={`/app/incidents/${item.id}`} key={item.id}><span className={`incident-marker ${item.severity.toLowerCase()}`}/><div className="incident-main"><span><code>{item.id}</code><SeverityBadge value={item.severity}/></span><b>{item.title}</b><small>{item.vehicle.state} {item.vehicle.plate} · {item.location}</small></div><div className="incident-state"><StatusBadge value={item.status}/><span>{formatCentralTime(item.observedAt)}</span></div><ArrowRight size={15}/></Link>)}</div>
      </section>
      <aside className="overview-side">
        <section className="surface investigation-posture"><div className="surface-header"><div><span>Investigation posture</span><h2>Cause distribution</h2></div><small>Last 30 days</small></div>
          {[{name:"Configuration",value:31,tone:"blue"},{name:"Integration / payment",value:27,tone:"amber"},{name:"Policy gaps",value:18,tone:"purple"},{name:"Software defects",value:14,tone:"red"},{name:"Expected behavior",value:10,tone:"green"}].map(item=><div className="cause-row" key={item.name}><span>{item.name}</span><div><i className={item.tone} style={{width:`${item.value*2.2}%`}}/></div><b>{item.value}%</b></div>)}
          <p><CheckCircle2 size={14}/><span><b>86% evidence-complete</b> before an investigation begins.</span></p>
        </section>
        <section className="surface investigator-callout"><div><span className="ai-orbit"><ScanSearch size={20}/></span><small>Suggested investigation</small><h2>Student parked in Faculty Lot F3 and didn’t get a violation</h2><p>ARK 4821 is linked to a student permit and was observed in the faculty lot. No violation was generated.</p></div><Link href="/app/incidents/INC-2026-0042">Open INC-2026-0042 <ArrowRight size={14}/></Link></section>
      </aside>
    </div>
    <section className="surface evidence-health"><div className="surface-header"><div><span>Data availability</span><h2>Evidence source health</h2></div><small><Clock3 size={13}/> Live snapshot</small></div><div>{["LPR","Sessions","Permits","Enforcement","Violations","Payments","Configuration","Integrations"].map((system,index)=><Link href={`/app/logs?system=${system}`} key={system}><span className={`source-health ${index===7?"delayed":"healthy"}`}/><b>{system}</b><small>{index===7?"2 delayed events":"Healthy"}</small><ArrowRight size={13}/></Link>)}</div></section>
  </div>;
}
