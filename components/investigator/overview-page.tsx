"use client";
import Link from "next/link";
import { ArrowRight, CheckCircle2, CircleAlert, Clock3, SearchCheck, ShieldAlert } from "lucide-react";
import { incidents } from "@/lib/incidents";
import { formatCentralDayLabel, formatCentralTime } from "@/lib/time";
import { PageTitle, SeverityBadge } from "./shared";

const overviewIncidents=[incidents[0],incidents[2],incidents[6],incidents[1],incidents[5]];
const causeGroup=(classification:string)=>classification==="policy_gap"||classification==="configuration"?{label:"Policy / configuration",tone:"blue"}:classification==="integration"||classification==="payment"?{label:"Integration / payment",tone:"amber"}:classification==="software_defect"?{label:"Software defect",tone:"red"}:{label:"Other",tone:"green"};

export default function OverviewPage() {
  return <div><PageTitle eyebrow={formatCentralDayLabel()} title="Operations overview" description="Evidence health, open anomalies, and recent AI investigations across Northbridge University." actions={<Link className="primary-action" href="/app/incidents/INC-2026-0042">Review priority case <ArrowRight size={15}/></Link>}/>
    <section className="metric-strip">
      <article><span className="metric-icon"><CircleAlert size={17}/></span><div><small>Open anomalies</small><b>9</b><em>Cases awaiting operator review</em></div></article>
      <article><span className="metric-icon risk"><ShieldAlert size={17}/></span><div><small>Urgent review</small><b>5</b><em>1 critical · 4 high severity</em></div></article>
      <article><span className="metric-icon good"><SearchCheck size={17}/></span><div><small>Evidence ready</small><b>86%</b><em>Sources linked before investigation</em></div></article>
    </section>
    <div className="overview-grid">
      <section className="surface recent-incidents"><div className="surface-header"><div><span>Active queue</span><h2>Recent incidents</h2></div><Link href="/app/incidents">View all <ArrowRight size={14}/></Link></div>
        <div className="incident-list">{overviewIncidents.map(item=>{const cause=causeGroup(item.classificationHint);const suggested=item.id==="INC-2026-0042";return <Link href={`/app/incidents/${item.id}`} key={item.id}><span className={`incident-marker cause-${cause.tone}`} aria-label={`${cause.label} cause`}/><div className="incident-main"><span><code>{item.id}</code><SeverityBadge value={item.severity}/></span><div className="incident-title-row"><b>{suggested?"Student parked in Faculty Lot F3 and didn’t get a violation":item.title}</b>{suggested&&<span className="suggested-tag">Suggested</span>}</div><small>{item.vehicle.state} {item.vehicle.plate} · {item.location}</small></div><div className="incident-state"><span className={`queue-cause cause-${cause.tone}`}>{cause.label}</span><span>{formatCentralTime(item.observedAt)}</span></div><ArrowRight size={15}/></Link>})}</div>
      </section>
      <aside className="overview-side">
        <section className="surface investigation-posture"><div className="surface-header"><div><span>Investigation posture</span><h2>Cause distribution</h2></div><small>Last 30 days</small></div>
          {[{name:"Policy / configuration",value:49,tone:"blue"},{name:"Integration / payment",value:27,tone:"amber"},{name:"Software defects",value:14,tone:"red"},{name:"Expected behavior",value:10,tone:"green"}].map(item=><div className="cause-row" key={item.name}><span><i className={`cause-key cause-${item.tone}`}/>{item.name}</span><div><i className={item.tone} style={{width:`${item.value/49*100}%`}}/></div><b>{item.value}%</b></div>)}
          <p><CheckCircle2 size={14}/><span><b>86% evidence-complete</b> before an investigation begins.</span></p>
        </section>
      </aside>
    </div>
    <section className="surface evidence-health"><div className="surface-header"><div><span>Data availability</span><h2>Evidence source health</h2></div><small><Clock3 size={13}/> Live snapshot</small></div><div>{["LPR","Sessions","Permits","Enforcement","Violations","Payments","Configuration","Integrations"].map((system,index)=><Link href={`/app/logs?system=${system}`} key={system}><span className={`source-health ${index===7?"delayed":"healthy"}`}/><b>{system}</b><small>{index===7?"2 delayed events":"Healthy"}</small><ArrowRight size={13}/></Link>)}</div></section>
  </div>;
}
