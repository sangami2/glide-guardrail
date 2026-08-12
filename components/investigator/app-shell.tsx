"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Activity, Bell, BookOpenText, Braces, ChevronRight, CircleDot, FileSearch, Gauge, Menu, Plus, RotateCcw, Search, Settings2, X } from "lucide-react";
import { incidents } from "@/lib/incidents";
import OverviewPage from "./overview-page";
import IncidentsPage from "./incidents-page";
import IncidentWorkspace from "./incident-workspace";
import PolicyPage from "./policy-page";
import ConfigurationPage from "./configuration-page";
import LogsPage from "./logs-page";
import ProductMark from "@/components/product-mark";

export type InvestigatorView="overview"|"incidents"|"incident"|"policy"|"configuration"|"logs";

const nav=[
  {id:"overview" as const,label:"Overview",icon:Gauge,href:"/app"},
  {id:"incidents" as const,label:"Incidents",icon:FileSearch,href:"/app/incidents",count:incidents.filter(item=>item.status!=="Closed").length},
  {id:"policy" as const,label:"Parking Policy",icon:BookOpenText,href:"/app/policy"},
  {id:"configuration" as const,label:"System Configuration",icon:Settings2,href:"/app/configuration"},
  {id:"logs" as const,label:"Cross-system Logs",icon:Braces,href:"/app/logs"}
];

export default function InvestigatorApp({initialView,incidentId}:{initialView:InvestigatorView;incidentId?:string}) {
  const router=useRouter();
  const pathname=usePathname();
  const [mobileOpen,setMobileOpen]=useState(false);
  const [searchOpen,setSearchOpen]=useState(false);
  const [notice,setNotice]=useState(2);
  const [toast,setToast]=useState("");
  useEffect(()=>setMobileOpen(false),[pathname]);
  const generate=()=>{
    const key="glide-investigator-generation-index";
    const stored=Number.parseInt(localStorage.getItem(key)||"0",10);
    const index=Number.isFinite(stored)?stored%incidents.length:0;
    localStorage.setItem(key,String(index+1));
    router.push(`/app/incidents/${incidents[index].id}?generated=1`);
    setToast(`${incidents[index].id} generated with linked system evidence`);
  };
  const resetDemo=()=>{
    for(let index=localStorage.length-1;index>=0;index--){const key=localStorage.key(index);if(key?.startsWith("glide-investigator-"))localStorage.removeItem(key)}
    window.dispatchEvent(new Event("glide-investigator-reset"));setToast("Demo reset — saved investigations and reports cleared");
  };
  return <div className="investigator-shell">
    <aside className={`product-sidebar ${mobileOpen?"open":""}`}>
      <div className="tenant-card"><span>NB</span><div><small>Operating context</small><b>Northbridge University</b><em>Single tenant prototype</em></div></div>
      <nav aria-label="Product navigation"><span className="nav-heading">Investigation workspace</span>{nav.map(item=>{const Icon=item.icon;const active=initialView===item.id||(initialView==="incident"&&item.id==="incidents");return <Link key={item.id} href={item.href} className={active?"active":""}><Icon size={17}/><span>{item.label}</span>{item.count&&<em>{item.count}</em>}<ChevronRight className="nav-chevron" size={14}/></Link>})}</nav>
      <div className="sidebar-status"><div><CircleDot size={14}/><span><b>8 data sources connected</b><small>Last ingest 18 seconds ago</small></span></div><div><Activity size={14}/><span><b>Investigation service ready</b><small>Evidence validation active</small></span></div></div>
      <div className="sidebar-foot"><span>Independent product concept</span><small>Built by Akash Sangami</small></div>
    </aside>
    {mobileOpen&&<button className="mobile-scrim" aria-label="Close navigation" onClick={()=>setMobileOpen(false)}/>}
    <div className="product-workspace">
      <header className="product-topbar">
        <button className="icon-button mobile-only" onClick={()=>setMobileOpen(true)} aria-label="Open navigation"><Menu size={19}/></button>
        <Link className="topbar-brand" href="/" aria-label="GLIDE Investigator home"><ProductMark/><span><b>GLIDE Investigator</b><small>AI parking operations</small></span></Link>
        <div className="topbar-actions">
          <button className="global-search" onClick={()=>setSearchOpen(true)}><Search size={15}/><span>Search incidents, plates, events…</span></button>
          <button className="icon-button notification-button" aria-label="Notifications" onClick={()=>{setNotice(0);setToast("Notifications marked as read")}}><Bell size={18}/>{notice>0&&<i>{notice}</i>}</button>
          <Link className="creator-chip" href="/about" aria-label="About Akash Sangami"><span>AS</span><span><b>Akash Sangami</b><small>Product concept</small></span></Link>
          <button className="demo-reset-button" onClick={resetDemo} aria-label="Reset demo"><RotateCcw size={15}/><span>Reset demo</span></button>
          <button className="generate-button" onClick={generate}><Plus size={16}/>Generate Incident</button>
        </div>
      </header>
      <main className="product-main">
        {initialView==="overview"&&<OverviewPage onGenerate={generate}/>} 
        {initialView==="incidents"&&<IncidentsPage/>}
        {initialView==="incident"&&incidentId&&<IncidentWorkspace incidentId={incidentId} notify={setToast}/>}
        {initialView==="policy"&&<PolicyPage/>}
        {initialView==="configuration"&&<ConfigurationPage/>}
        {initialView==="logs"&&<LogsPage/>}
      </main>
    </div>
    {searchOpen&&<GlobalSearch onClose={()=>setSearchOpen(false)} onOpen={id=>{setSearchOpen(false);router.push(`/app/incidents/${id}`)}}/>}
    {toast&&<div className="product-toast" role="status"><CircleDot size={15}/><span>{toast}</span><button onClick={()=>setToast("")} aria-label="Dismiss notification"><X size={14}/></button></div>}
  </div>;
}

function GlobalSearch({onClose,onOpen}:{onClose:()=>void;onOpen:(id:string)=>void}) {
  const [query,setQuery]=useState("");
  useEffect(()=>{const listener=(event:KeyboardEvent)=>{if(event.key==="Escape")onClose()};document.addEventListener("keydown",listener);return()=>document.removeEventListener("keydown",listener)},[onClose]);
  const found=incidents.filter(item=>`${item.id} ${item.title} ${item.vehicle.plate} ${item.location}`.toLowerCase().includes(query.toLowerCase())).slice(0,6);
  return <div className="dialog-layer"><button className="dialog-scrim" onClick={onClose} aria-label="Close search"/><section className="command-dialog" role="dialog" aria-modal="true" aria-label="Search operations"><div className="command-search"><Search size={18}/><input autoFocus value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search incident, vehicle, location…"/><button type="button" onClick={onClose} aria-label="Close search"><X size={16}/></button></div><div className="command-results"><span>Investigations</span>{found.map(item=><button key={item.id} onClick={()=>onOpen(item.id)}><span className={`severity-dot ${item.severity.toLowerCase()}`}/><span><b>{item.title}</b><small>{item.id} · {item.vehicle.state} {item.vehicle.plate} · {item.location}</small></span><ChevronRight size={15}/></button>)}{found.length===0&&<div className="empty-search">No matching incidents or vehicles.</div>}</div></section></div>;
}
