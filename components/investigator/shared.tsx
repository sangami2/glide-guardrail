import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Circle, CircleDot, Clock3, ExternalLink, XCircle } from "lucide-react";
import { classificationLabels } from "@/lib/incidents";
import type { Classification, IncidentStatus, Severity } from "@/lib/investigator-types";

export function PageTitle({eyebrow,title,description,actions}:{eyebrow:string;title:string;description:string;actions?:ReactNode}) {
  return <header className="page-title"><div><span>{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>{actions&&<div className="page-actions">{actions}</div>}</header>;
}
export function SeverityBadge({value}:{value:Severity}) {return <span className={`badge severity-${value.toLowerCase()}`}><span/>{value}</span>}
export function StatusBadge({value}:{value:IncidentStatus}) {const Icon=value==="Closed"?CheckCircle2:value==="Investigating"?Clock3:value==="Ready for review"?CircleDot:Circle;return <span className={`badge status-${value.toLowerCase().replaceAll(" ","-")}`}><Icon size={12}/>{value}</span>}
export function ClassificationBadge({value}:{value:Classification}) {return <span className={`classification-badge class-${value}`}><CircleDot size={12}/>{classificationLabels[value]}</span>}
export function EmptyState({title,detail,action}:{title:string;detail:string;action?:ReactNode}) {return <div className="empty-state"><Circle size={23}/><b>{title}</b><p>{detail}</p>{action}</div>}
export function Confidence({value}:{value:number}) {return <div className="confidence"><div><span>Confidence</span><b>{value}%</b></div><span className="confidence-track"><i style={{width:`${value}%`}}/></span></div>}
export function SourceIcon({status}:{status:"normal"|"warning"|"error"|"info"}) {return status==="normal"?<CheckCircle2 size={14}/>:status==="error"?<XCircle size={14}/>:status==="warning"?<AlertTriangle size={14}/>:<ExternalLink size={14}/>}
