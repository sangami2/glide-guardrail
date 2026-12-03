"use client";
import { BookOpenText, ChevronRight, X } from "lucide-react";
import { policyById } from "@/lib/policy";

export function PolicyCitation({clauseId,onOpen}:{clauseId:string;onOpen:(id:string)=>void}) {
  const clause=policyById[clauseId];
  if(!clause)return null;
  return <button className="policy-citation" onClick={()=>onOpen(clauseId)}><BookOpenText size={13}/><span><b>{clauseId}</b><small>{clause.title}</small></span><ChevronRight size={13}/></button>;
}

export function PolicyDrawer({clauseId,onClose}:{clauseId:string;onClose:()=>void}) {
  const clause=policyById[clauseId];
  if(!clause)return null;
  return <div className="drawer-layer"><button className="drawer-scrim" onClick={onClose} aria-label="Close policy clause"/><aside className="policy-drawer" role="dialog" aria-modal="true" aria-labelledby="policy-drawer-title"><header><div><span>Northbridge University Parking Policy</span><code>{clause.id}</code></div><button onClick={onClose} aria-label="Close"><X size={18}/></button></header><div className="policy-drawer-body"><span className="policy-section-name">{clause.section}</span><h2 id="policy-drawer-title">{clause.title}</h2><p className="clause-text">{clause.text}</p><div className="policy-source"><span>Policy source</span><dl><div><dt>Document</dt><dd>Northbridge Parking Policy</dd></div><div><dt>Version</dt><dd>2026.3</dd></div><div><dt>Effective</dt><dd>August 1, 2026</dd></div><div><dt>Owner</dt><dd>Parking & Transportation</dd></div></dl></div><div className="citation-integrity"><BookOpenText size={16}/><p><b>Validated citation</b><span>This clause ID exists in the policy context supplied to the investigation.</span></p></div></div><footer><a href={`/app/policy?clause=${clauseId}`}>Open in Parking Policy <ChevronRight size={14}/></a></footer></aside></div>;
}
