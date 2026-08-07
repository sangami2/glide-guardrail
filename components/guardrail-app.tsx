"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity, AlertTriangle, ArrowDown, ArrowLeft, ArrowRight, Bell, BookOpenCheck, Bot, Box, Building2,
  Check, CheckCircle2, ChevronDown, ChevronRight, CircleDot, ClipboardCheck, Clock3, Cloud,
  Code2, Command, Copy, Database, ExternalLink, Eye, FileCheck2, FileText, Filter, Gauge,
  GitBranch, HelpCircle, History, Import, Info, KeyRound, Layers3, LoaderCircle, LockKeyhole, FileSearch,
  Menu, Network, OctagonAlert, ParkingCircle, Play, Plus, Radio, RefreshCw, Search, Settings,
  ShieldCheck, SlidersHorizontal, Sparkles, SquareArrowOutUpRight, Terminal, TestTube2, User,
  Users, WandSparkles, X, Zap
} from "lucide-react";
import { auditEvents, feedEvents, incidentTrace, integrations, locations, policyProfiles, tenant } from "@/lib/data";
import type { ComplianceState, FeedEvent, Health, Role } from "@/lib/types";

export type AppPage = "command" | "policy" | "simulator" | "integrations" | "release" | "audit" | "settings";
type Page = AppPage;
type ModalName = "policyImport" | "defect" | "approval" | "blocker" | "confirm" | "retry" | "escalate" | "publish" | null;

const navItems: { id: Page; label: string; icon: typeof Gauge }[] = [
  { id: "command", label: "Command Center", icon: Gauge },
  { id: "policy", label: "Policy Studio", icon: SlidersHorizontal },
  { id: "simulator", label: "Simulator", icon: TestTube2 },
  { id: "integrations", label: "Integrations", icon: Network },
  { id: "release", label: "Release Readiness", icon: ClipboardCheck },
  { id: "audit", label: "Audit Log", icon: History }
];

const rolePermissions: Record<Role, string[]> = {
  "Product Manager": ["analyze", "simulate", "defect", "approval", "edit"],
  "Compliance Admin": ["analyze", "simulate", "override", "publish", "edit"],
  "Site Admin": ["simulate", "configure", "edit"],
  "Viewer": []
};

function hasPermission(role: Role, permission: string) {
  return rolePermissions[role].includes(permission);
}

const pageRoutes: Record<Page, string> = {
  command: "/app",
  policy: "/app/policies",
  simulator: "/app/simulator",
  integrations: "/app/integrations",
  release: "/app/releases",
  audit: "/app/audit",
  settings: "/app/settings"
};

const locationProfiles: Record<string, {
  profile: string; version: string; state: string; description: string;
  milestones: [string,string][]; trust: string; holds: number;
}> = {
  "LOT C": {
    profile: "Basketball Event", version: "v3.2 staged", state: "Event conversion",
    description: "Stadium & Event Parking · 412 spaces",
    milestones: [["12:43 PM","Now"],["4:30 PM","Relocation cutoff"],["5:00 PM","Event parking"],["11:59 PM","Profile ends"]],
    trust: "Degraded · SpotHero", holds: 8
  },
  "NORTH GARAGE": {
    profile: "Normal Weekday", version: "v4.8 active", state: "Standard operations",
    description: "Faculty + Visitor · 780 spaces",
    milestones: [["12:43 PM","Now"],["2:30 PM","Visitor session"],["6:00 PM","Evening rate"],["11:59 PM","Profile ends"]],
    trust: "Healthy · all systems", holds: 0
  },
  "HEALTH SCIENCES DECK": {
    profile: "Healthcare Access", version: "v2.6 active", state: "Clinical access",
    description: "Hospital / Faculty / ADA · 526 spaces",
    milestones: [["12:43 PM","Now"],["3:00 PM","Shift change"],["5:00 PM","Visitor peak"],["11:59 PM","Profile ends"]],
    trust: "Healthy · all systems", holds: 0
  }
};

export default function GuardrailApp({ initialPage = "command", initialIncident = false }: { initialPage?: AppPage; initialIncident?: boolean }) {
  const router = useRouter();
  const [page, setPage] = useState<Page>(initialPage);
  const [role, setRole] = useState<Role>("Product Manager");
  const [environment, setEnvironment] = useState<"Production" | "Sandbox">("Production");
  const [location, setLocation] = useState("LOT C");
  const [selectedFeed, setSelectedFeed] = useState<FeedEvent | null>(null);
  const [incidentOpen, setIncidentOpen] = useState(initialIncident);
  const [modal, setModal] = useState<ModalName>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [alertsOpen,setAlertsOpen]=useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [toast, setToast] = useState("");
  const [operationsApprovalRequested,setOperationsApprovalRequested]=useState(false);
  const [policyTarget,setPolicyTarget]=useState("R-104");
  const [dense,setDense]=useState(true);
  const [integrationNotifications,setIntegrationNotifications]=useState(true);
  const [releaseNotifications,setReleaseNotifications]=useState(true);
  const [timezone,setTimezone]=useState<"America/Chicago (CT)"|"UTC">("America/Chicago (CT)");
  const [retryQueued,setRetryQueued]=useState(false);
  const [temporaryEntitlement,setTemporaryEntitlement]=useState(false);
  const [incidentEscalated,setIncidentEscalated]=useState(false);
  const [settingsTarget,setSettingsTarget]=useState<"workspace"|"notifications"|"access">("workspace");
  const alertsRef=useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedRole = localStorage.getItem("guardrail-role") as Role | null;
    if (savedRole && rolePermissions[savedRole]) setRole(savedRole);
    const savedEnvironment=localStorage.getItem("guardrail-environment");
    if(savedEnvironment==="Production"||savedEnvironment==="Sandbox") setEnvironment(savedEnvironment);
    const savedLocation=localStorage.getItem("guardrail-location");
    if(savedLocation&&locations.some(item=>item.code===savedLocation)) setLocation(savedLocation);
    setDense(localStorage.getItem("guardrail-density")!=="comfortable");
    setIntegrationNotifications(localStorage.getItem("guardrail-notify-integrations")!=="false");
    setReleaseNotifications(localStorage.getItem("guardrail-notify-release")!=="false");
    if(localStorage.getItem("guardrail-timezone")==="UTC")setTimezone("UTC");
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
      if (event.key === "Escape") {
        setSearchOpen(false); setAlertsOpen(false); setModal(null); setSelectedFeed(null); setMobileNav(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => localStorage.setItem("guardrail-role", role), [role]);
  useEffect(() => localStorage.setItem("guardrail-environment", environment), [environment]);
  useEffect(() => localStorage.setItem("guardrail-location", location), [location]);
  useEffect(() => localStorage.setItem("guardrail-density", dense?"compact":"comfortable"), [dense]);
  useEffect(() => localStorage.setItem("guardrail-notify-integrations", String(integrationNotifications)), [integrationNotifications]);
  useEffect(() => localStorage.setItem("guardrail-notify-release", String(releaseNotifications)), [releaseNotifications]);
  useEffect(() => localStorage.setItem("guardrail-timezone", timezone), [timezone]);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);
  useEffect(()=>{
    const close=(event:MouseEvent)=>{if(alertsRef.current&&!alertsRef.current.contains(event.target as Node))setAlertsOpen(false)};
    document.addEventListener("mousedown",close);
    return()=>document.removeEventListener("mousedown",close);
  },[]);

  const go = (next: Page) => {
    setPage(next); setIncidentOpen(false); setMobileNav(false);
    router.push(pageRoutes[next]);
  };
  const openIncident = () => {
    setPage("integrations"); setIncidentOpen(true);
    router.push("/app/integrations/incident");
  };
  const changeLocation=(next:string)=>{
    setLocation(next);
    setToast(`${next} selected · Command Center, Simulator, and Audit scope updated`);
  };
  const alertCount=(integrationNotifications?1:0)+(releaseNotifications?1:0)+1;

  return (
    <div className={`app-frame ${dense?"compact-density":"comfortable-density"}`}>
      <aside className={`sidebar ${mobileNav ? "is-open" : ""}`} aria-label="Primary navigation">
        <div className="brand">
          <button className="brand-home" onClick={() => router.push("/")} aria-label="Go to GLIDE Guardrail home">
            <span className="brand-mark"><ShieldCheck size={19}/></span>
            <span className="brand-copy"><strong>GLIDE Guardrail</strong><span>Independent Concept</span></span>
          </button>
          <button className="icon-btn nav-close" onClick={() => setMobileNav(false)} aria-label="Close navigation"><X size={18}/></button>
        </div>
        <div className="tenant-switcher" title="This concept contains one modeled tenant">
          <span className="tenant-icon"><Building2 size={16}/></span>
          <span><small>Tenant</small><b>Lakeview University</b></span>
        </div>
        <nav className="nav-list">
          <div className="nav-label">Operations</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return <button key={item.id} className={page === item.id ? "active" : ""} onClick={() => go(item.id)}>
              <Icon size={17}/><span>{item.label}</span>{item.id === "integrations" && <i className="nav-alert">1</i>}
            </button>;
          })}
        </nav>
        <div className="sidebar-bottom">
          <button onClick={() => router.push("/about")}><Info size={17}/><span>About concept</span><ChevronRight size={12} className="nav-trailing"/></button>
          <button onClick={() => {setSettingsTarget("workspace");go("settings")}} className={page === "settings" ? "active" : ""}><Settings size={17}/><span>Settings</span></button>
          <button className="user-card" onClick={() => {setSettingsTarget("access");go("settings")}} aria-label="Open profile and access settings">
            <div className="avatar">AS</div>
            <div><b>Akash</b><span>{role}</span></div>
            <ChevronRight size={15}/>
          </button>
          <div className="concept-note">Independent product concept.<br/>Not affiliated with or endorsed by Premium Parking or GLIDEPARCS.</div>
        </div>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <button className="icon-btn mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open navigation"><Menu size={19}/></button>
          <div className="context-bar">
            <div className="context-control static-context" title="This concept contains one modeled tenant"><span className="context-icon"><Building2 size={14}/></span><span className="context-copy"><small>Tenant</small><b>Lakeview University</b></span></div>
            <ShellSelect className="context-control location-control" label="Operational scope" value={location} icon={<ParkingCircle size={14}/>} options={locations.map(item=>({value:item.code,detail:`${item.name} · ${item.spaces} spaces`}))} onChange={changeLocation} footer="Updates Command Center activity, Simulator defaults, and Audit scope."/>
            <ShellSelect className={`environment ${environment.toLowerCase()}`} label="Environment" value={environment} icon={<span className="status-dot"/>} options={[{value:"Production",detail:"Live operational safeguards"},{value:"Sandbox",detail:"Non-production simulation"}]} onChange={value=>{setEnvironment(value as "Production"|"Sandbox");setToast(`${value} environment selected`)}}/>
          </div>
          <div className="top-actions">
            <button className="search-trigger" onClick={() => {setAlertsOpen(false);setSearchOpen(true)}}><Search size={15}/><span><b>Search operations</b><small>Plate, reservation, incident…</small></span><kbd>⌘ K</kbd></button>
            <div className="alerts-anchor" ref={alertsRef}><button className="icon-btn alert-button" aria-label="Open notifications" aria-expanded={alertsOpen} onClick={() => setAlertsOpen(!alertsOpen)}><Bell size={18}/>{alertCount>0&&<span/>}</button>{alertsOpen&&<div className="alerts-popover" role="dialog" aria-label="Notifications"><div className="alerts-head"><div><b>Notifications</b><span>{alertCount} require attention</span></div><button onClick={()=>{setAlertsOpen(false);setSettingsTarget("notifications");go("settings")}}>Preferences</button></div>
              {integrationNotifications&&<button onClick={()=>{setAlertsOpen(false);openIncident()}}><span className="alert-glyph danger"><Network size={15}/></span><span><b>SpotHero synchronization degraded</b><small>8 unresolved entitlements · 26 min</small></span><ChevronRight size={14}/></button>}
              {releaseNotifications&&<button onClick={()=>{setAlertsOpen(false);go("release")}}><span className="alert-glyph warning"><ClipboardCheck size={15}/></span><span><b>Release remains blocked</b><small>2 UAT scenarios require resolution</small></span><ChevronRight size={14}/></button>}
              <button onClick={()=>{setAlertsOpen(false);go("policy")}}><span className="alert-glyph neutral"><SlidersHorizontal size={15}/></span><span><b>Policy ambiguity unassigned</b><small>Reservation precedence before 5:00 PM</small></span><ChevronRight size={14}/></button>
            </div>}</div>
            <ShellSelect className="role-switcher" label="Demo role" hideLabel value={role} icon={<User size={15}/>} options={Object.keys(rolePermissions).map(value=>({value,detail:rolePermissions[value as Role].length?`${rolePermissions[value as Role].length} enabled capabilities`:"View-only access"}))} onChange={value=>{setRole(value as Role);setToast(`Demo role changed to ${value}`)}}/>
          </div>
        </header>

        <main className="main-content">
          {page === "command" && <CommandCenter location={location} timezone={timezone} environment={environment} onSelect={setSelectedFeed} onNavigate={go} onIncident={openIncident} notify={setToast}/>}
          {page === "policy" && <PolicyStudio role={role} location={location} initialRule={policyTarget} onModal={setModal} notify={setToast}/>}
          {page === "simulator" && <Simulator role={role} location={location} notify={setToast}/>}
          {page === "integrations" && (incidentOpen
            ? <IncidentWorkspace role={role} retryQueued={retryQueued} temporaryEntitlement={temporaryEntitlement} incidentEscalated={incidentEscalated} onBack={() => go("integrations")} onModal={setModal} notify={setToast}/>
            : <Integrations onIncident={openIncident} notify={setToast}/>)}
          {page === "release" && <ReleaseReadiness role={role} location={location} onModal={setModal} notify={setToast} approvalRequested={operationsApprovalRequested}/>}
          {page === "audit" && <AuditLog location={location} notify={setToast}/>}
          {page === "settings" && <SettingsPage initialSection={settingsTarget} role={role} setRole={setRole} environment={environment} setEnvironment={setEnvironment} location={location} setLocation={changeLocation} dense={dense} setDense={setDense} integrationNotifications={integrationNotifications} setIntegrationNotifications={setIntegrationNotifications} releaseNotifications={releaseNotifications} setReleaseNotifications={setReleaseNotifications} timezone={timezone} setTimezone={setTimezone} notify={setToast}/>}
        </main>
      </div>

      {selectedFeed && <VehicleDrawer event={selectedFeed} onClose={() => setSelectedFeed(null)} onGo={(target)=>{setSelectedFeed(null);go(target)}} onPolicy={rule=>{setSelectedFeed(null);setPolicyTarget(rule);go("policy")}} onIncident={()=>{setSelectedFeed(null);openIncident()}}/>}
      {searchOpen && <CommandPalette onClose={() => setSearchOpen(false)} onGo={(target, incident) => { incident ? openIncident() : go(target); setSearchOpen(false); }} onVehicle={event=>{setSelectedFeed(event);setSearchOpen(false);go("command")}} onLocation={next=>{changeLocation(next);setSearchOpen(false);go("command")}}/>}
      {modal === "policyImport" && <PolicyImport onClose={() => setModal(null)} notify={setToast}/>}
      {modal === "defect" && <DefectModal onClose={() => setModal(null)} notify={setToast}/>}
      {modal === "approval" && <ApprovalModal onClose={() => setModal(null)} notify={setToast} onRequest={()=>setOperationsApprovalRequested(true)}/>}
      {modal === "blocker" && <BlockerModal onClose={() => setModal(null)}/>}
      {modal === "confirm" && <ConfirmationModal onClose={() => setModal(null)} notify={setToast} onConfirm={()=>setTemporaryEntitlement(true)}/>}
      {modal === "retry" && <ActionConfirmModal kind="retry" onClose={()=>setModal(null)} notify={setToast} onConfirm={()=>setRetryQueued(true)}/>}
      {modal === "escalate" && <ActionConfirmModal kind="escalate" onClose={()=>setModal(null)} notify={setToast} onConfirm={()=>setIncidentEscalated(true)}/>}
      {modal === "publish" && <ActionConfirmModal kind="publish" onClose={()=>setModal(null)} notify={setToast}/>}
      {toast && <div className="toast" role="status" onClick={()=>setToast("")}><CheckCircle2 size={17}/><span>{toast}</span><button type="button" aria-label="Dismiss notification" onClick={()=>setToast("")}><X size={14}/></button></div>}
      {mobileNav && <button className="nav-scrim" aria-label="Close navigation" onClick={() => setMobileNav(false)}/>}
    </div>
  );
}

function ShellSelect({className,label,value,icon,options,onChange,footer,hideLabel=false}:{
  className:string; label:string; value:string; icon:React.ReactNode;
  options:{value:string;detail:string}[]; onChange:(value:string)=>void; footer?:string; hideLabel?:boolean;
}) {
  const [open,setOpen]=useState(false);
  const root=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const close=(event:MouseEvent)=>{if(root.current&&!root.current.contains(event.target as Node))setOpen(false)};
    const escape=(event:KeyboardEvent)=>{if(event.key==="Escape")setOpen(false)};
    document.addEventListener("mousedown",close);
    document.addEventListener("keydown",escape);
    return()=>{document.removeEventListener("mousedown",close);document.removeEventListener("keydown",escape)};
  },[]);
  const selected=options.find(option=>option.value===value);
  return <div ref={root} className={`shell-select ${open?"open":""}`}>
    <button className={className} type="button" aria-label={`${label}: ${value}`} aria-haspopup="listbox" aria-expanded={open} onClick={()=>setOpen(current=>!current)}>
      {className.includes("context-control")?<span className="context-icon">{icon}</span>:icon}
      <span className={className.includes("environment")?"environment-copy":"context-copy"}>{!hideLabel&&<small>{label}</small>}<b>{value}</b></span>
      <ChevronDown size={12}/>
    </button>
    {open&&<div className="shell-menu" role="listbox" aria-label={label}>
      <div className="shell-menu-title"><span>{label}</span><small>{selected?.detail}</small></div>
      {options.map(option=><button type="button" role="option" aria-selected={option.value===value} className={option.value===value?"selected":""} key={option.value} onClick={()=>{onChange(option.value);setOpen(false)}}>
        <span>{option.value===value?<Check size={14}/>:<span className="option-placeholder"/>}</span><span><b>{option.value}</b><small>{option.detail}</small></span>
      </button>)}
      {footer&&<p>{footer}</p>}
    </div>}
  </div>;
}

function PageHeader({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description?: string; actions?: React.ReactNode }) {
  return <div className="page-header">
    <div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1>{description && <p>{description}</p>}</div>
    {actions && <div className="header-actions">{actions}</div>}
  </div>;
}

function Status({ value }: { value: ComplianceState | Health | string }) {
  const cls = value.toLowerCase().replaceAll(" ", "-");
  const Icon = value === "Healthy" || value === "Compliant" || value === "Pass" ? CheckCircle2 :
    value === "Violation" || value === "Incident" || value === "Blocked" || value === "Fail" ? OctagonAlert :
    value === "Grace Period" ? Clock3 : AlertTriangle;
  return <span className={`status ${cls}`}><Icon size={12}/>{value}</span>;
}

function RoleAccessBanner({role,area}:{role:Role;area:"policy"|"simulator"|"incident"|"release"}) {
  const messages={
    policy:hasPermission(role,"edit")?"Can edit draft rules; publishing still follows role permissions.":"View-only policy access; editing and analysis controls are locked.",
    simulator:hasPermission(role,"simulate")?"Can run and save deterministic policy simulations.":"Simulation execution is locked for this role.",
    incident:hasPermission(role,"override")?"Can retry synchronization and approve temporary entitlements.":hasPermission(role,"defect")?"Can create engineering defects; operational overrides require Compliance Admin.":"Can inspect and escalate; consequential actions require another role.",
    release:hasPermission(role,"approval")?"Can request Operations approval and run release checks.":hasPermission(role,"analyze")?"Can run release checks; approval requests require Product Manager.":"Release controls are view-only for this role."
  };
  return <div className="role-access-banner"><User size={14}/><span>Viewing as <b>{role}</b></span><i/>{messages[area]}</div>;
}

function CommandCenter({ location, timezone, environment, onSelect, onNavigate, onIncident, notify }: { location:string; timezone:"America/Chicago (CT)"|"UTC";environment:"Production"|"Sandbox"; onSelect: (e: FeedEvent) => void; onNavigate: (p: Page) => void;onIncident:()=>void; notify:(s:string)=>void }) {
  const [filter, setFilter] = useState("All outcomes");
  const [refreshedAt,setRefreshedAt]=useState("12:43:00 PM");
  const context=locationProfiles[location]??locationProfiles["LOT C"];
  const scopedEvents=feedEvents.filter(event=>event.location===location);
  const visible = filter === "All outcomes" ? scopedEvents : scopedEvents.filter(e => e.state === filter);
  const displayTime=timezone==="UTC"?"5:43 PM UTC":"12:43 PM CT";
  return <div>
    <PageHeader eyebrow={`Friday · August 7, 2026 · ${displayTime}`} title="Command Center" description={`${location} · ${context.description}`}
      actions={<><span className={`live-indicator ${environment==="Sandbox"?"sandbox-mode":""}`}><Radio size={13}/>{environment==="Sandbox"?"Sandbox replay":"Live"}</span><button className="btn secondary" onClick={()=>{const next=new Date().toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit",second:"2-digit"});setRefreshedAt(next);notify(`${location} feed refreshed`)}}><RefreshCw size={14}/>Refresh</button></>}/>
    <div className={`scope-feedback ${environment==="Sandbox"?"scope-warning":""}`}><ParkingCircle size={14}/><span><b>Operational scope: {location}</b> · {scopedEvents.length} recent evaluations · refreshed {refreshedAt}{environment==="Sandbox"?" · deterministic sandbox replay; no production actions":""}</span></div>
    <section className="operations-ribbon">
      <div className="ribbon-profile"><span className="ribbon-icon"><ParkingCircle size={17}/></span><div><small>{location} operating profile</small><b>{context.profile} · {context.version}</b></div><button onClick={()=>onNavigate("policy")}>Inspect profile <ChevronRight size={13}/></button></div>
      <div className="event-clock">
        <div className="clock-track"><span className="now" style={{left:"4%"}}/><span style={{left:"49%"}}/><span style={{left:"63%"}}/><span style={{left:"96%"}}/></div>
        <div className="clock-labels">{context.milestones.map(([time,label])=><span key={label}><b>{time}</b><small>{label}</small></span>)}</div>
      </div>
      <button className={`trust-posture ${context.holds===0?"healthy":""}`} onClick={()=>onNavigate("integrations")}><span>{context.holds===0?<CheckCircle2 size={15}/>:<AlertTriangle size={15}/>}</span><div><small>Decision-chain trust</small><b>{context.trust}</b></div><strong>{context.holds} holds</strong><ChevronRight size={13}/></button>
    </section>
    <div className="command-grid">
      <section className="panel feed-panel">
        <div className="panel-header">
          <div><h2>Live compliance feed</h2><p>Vehicle evaluations update as operational events arrive.</p></div>
          <label className="inline-filter"><Filter size={14}/><span className="sr-only">Filter compliance outcomes</span><select value={filter} onChange={e => setFilter(e.target.value)}>
            <option>All outcomes</option><option>Compliant</option><option>Review Required</option><option>Grace Period</option><option>Violation</option>
          </select></label>
        </div>
        <div className="table-wrap">
          <table className="data-table feed-table">
            <thead><tr><th>Observed</th><th>Vehicle</th><th>Location / source</th><th>Credential</th><th>Decision</th><th></th></tr></thead>
            <tbody>{visible.map(event => <tr key={event.id} onClick={() => onSelect(event)}>
              <td className="mono muted">{event.time}</td>
              <td><div className="plate"><span>{event.vehicle.state}</span>{event.vehicle.plate}</div><small>{event.vehicle.make} · {event.vehicle.color}</small></td>
              <td><b>{event.location}</b><small>{event.source}</small></td>
              <td><span>{event.credential}</span><small>{event.id.toUpperCase()}</small></td>
              <td><Status value={event.state}/><small>{event.detail}</small></td>
              <td><button className="row-action" aria-label={`Open evaluation for ${event.vehicle.plate}`} onClick={eventClick=>{eventClick.stopPropagation();onSelect(event)}}><ChevronRight size={16}/></button></td>
            </tr>)}{visible.length===0&&<tr><td colSpan={6}><div className="table-empty"><Search size={20}/><b>No evaluations match these filters.</b><span>Choose another outcome to return to live activity.</span></div></td></tr>}</tbody>
          </table>
        </div>
        <button className="table-footer-link" onClick={()=>onNavigate("audit")}><span>View {location} audit activity</span><ArrowRight size={14}/></button>
      </section>
      <aside className="ops-context">
        {context.holds>0?<section className="panel active-profile safeguard-card">
          <div className="section-kicker">Decision safeguard in effect</div>
          <div className="profile-title"><div><h2>Unknown entitlement</h2><p>External evidence exists · internal state missing</p></div><span className="draft-tag safe">Active</span></div>
          <div className="safeguard-flow"><span>Review Required</span><ArrowRight size={13}/><span><LockKeyhole size={12}/>Enforcement held</span></div>
          <button className="text-link" onClick={() => onNavigate("simulator")}>Test the fail-safe scenario <ArrowRight size={14}/></button>
        </section>:<section className="panel active-profile clear-profile">
          <div className="section-kicker">Location posture</div><div className="profile-title"><div><h2>No active holds</h2><p>{context.profile} is evaluating normally.</p></div><span className="draft-tag safe">Healthy</span></div>
          <button className="text-link" onClick={()=>onNavigate("policy")}>Inspect {location} profile <ArrowRight size={14}/></button>
        </section>}
        <section className="panel health-panel">
          <div className="section-title"><h3>Current health</h3><span>5 systems</span></div>
          {[["LPR", "Healthy"], ["Permits", "Healthy"], ["Payments", "Healthy"], ["SpotHero", "Degraded"]].map(([name,status]) =>
            <button key={name} onClick={() => onNavigate("integrations")}><span><span className={`health-dot ${status.toLowerCase()}`}/>{name}</span><b>{status}</b></button>)}
        </section>
        {context.holds>0?<section className="panel attention-panel">
          <div className="section-title"><h3>Requires attention</h3><span className="count-badge">3</span></div>
          <button onClick={onIncident}><span className="attention-icon critical"><Network size={15}/></span><span><b>8 reservation sync delays</b><small>SpotHero · 26 min</small></span><ChevronRight size={15}/></button>
          <button onClick={() => onNavigate("simulator")}><span className="attention-icon warning"><TestTube2 size={15}/></span><span><b>2 rule simulation reviews</b><small>Basketball Event v3.2</small></span><ChevronRight size={15}/></button>
          <button onClick={() => onNavigate("release")}><span className="attention-icon neutral"><FileCheck2 size={15}/></span><span><b>UAT awaiting approval</b><small>Operations · Jordan Ellis</small></span><ChevronRight size={15}/></button>
        </section>:<section className="panel attention-panel all-clear"><div className="section-title"><h3>Requires attention</h3><span className="count-badge">0</span></div><div className="location-clear"><CheckCircle2 size={19}/><b>No {location} issues</b><span>Tenant-wide integration health remains available separately.</span></div><button onClick={()=>onNavigate("integrations")}><span className="attention-icon neutral"><Network size={15}/></span><span><b>View tenant-wide health</b><small>5 connected systems</small></span><ChevronRight size={15}/></button></section>}
      </aside>
    </div>
    <section className="panel chart-panel">
      <div className="panel-header compact"><div><h2>Compliance outcomes · last 12 hours</h2><p>Evaluations grouped by decision state</p></div>
        <div className="chart-legend"><span className="green">Compliant</span><span className="amber">Review</span><span className="red">Violation</span></div></div>
      <div className="chart-area"><svg className="outcome-chart" viewBox="0 0 1000 150" role="img" aria-label="Compliant evaluations increase through the morning while review and violation outcomes remain low">
        <defs><linearGradient id="greenFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#167a56" stopOpacity=".2"/><stop offset="1" stopColor="#167a56" stopOpacity="0"/></linearGradient></defs>
        {[25,60,95,130].map(y=><line key={y} x1="40" x2="985" y1={y} y2={y} stroke="#e5e3dd" strokeWidth="1"/>)}
        <path d="M40 105 C115 108 170 110 225 112 S335 117 380 110 S470 83 520 75 S630 58 675 44 S780 25 835 27 S930 34 985 20 L985 130 L40 130 Z" fill="url(#greenFill)"/>
        <path d="M40 105 C115 108 170 110 225 112 S335 117 380 110 S470 83 520 75 S630 58 675 44 S780 25 835 27 S930 34 985 20" fill="none" stroke="#167a56" strokeWidth="2.2"/>
        <path d="M40 127 C190 127 265 126 380 126 S540 121 675 123 S820 116 985 119" fill="none" stroke="#ad6b0b" strokeWidth="1.5"/>
        <path d="M40 132 C190 132 300 131 420 131 S600 128 730 129 S850 125 985 126" fill="none" stroke="#c93a35" strokeWidth="1.5"/>
        {["1a","3a","5a","7a","9a","11a","1p"].map((x,i)=><text key={x} x={40+i*157.5} y="146" textAnchor={i===6?"end":"middle"}>{x}</text>)}
      </svg></div>
    </section>
  </div>;
}

function VehicleDrawer({ event, onClose, onGo, onPolicy, onIncident }: { event: FeedEvent; onClose: () => void; onGo:(page:Page)=>void; onPolicy:(rule:string)=>void; onIncident:()=>void }) {
  const isExternalReview=event.state==="Review Required";
  const isReservation=event.source.includes("SpotHero");
  const ruleId=event.rule.split(" · ").at(-1)??"R-104";
  const knownRule=Boolean(policyRuleViews[ruleId]);
  const drawerRef=useRef<HTMLElement>(null);
  useFocusTrap(drawerRef,onClose);
  return <div className="drawer-layer"><button className="drawer-scrim" onClick={onClose} aria-label="Close vehicle details"/><aside ref={drawerRef} className="drawer" role="dialog" aria-modal="true" aria-labelledby="vehicle-title">
    <div className="drawer-header"><div><div className="eyebrow">Compliance evaluation</div><h2 id="vehicle-title"><span className="plate large"><span>{event.vehicle.state}</span>{event.vehicle.plate}</span></h2><p>{event.vehicle.make} · {event.vehicle.color}</p></div><button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18}/></button></div>
    <div className="decision-block"><div className="drawer-decisions"><span><small>Decision</small><Status value={event.state}/></span><span><small>Enforcement</small><b className={isExternalReview?"held-state":"decision-state"}>{isExternalReview?"Held":event.state==="Violation"?"Eligible":"No action"}</b></span></div><h3>{event.detail}</h3><p>Decision captured at {event.time} CT in {event.location}.</p></div>
    {isExternalReview&&<div className="entitlement-compare"><div><span>External entitlement</span><b>SpotHero · SH-208291</b><Status value="Compliant"/><small>Confirmed at 12:33:02 PM CT</small></div><div><span>Internal entitlement</span><b>Entitlement Service</b><Status value="Review Required"/><small>Missing after two synchronization attempts</small></div></div>}
    <div className="drawer-section"><h3>Why this decision?</h3><div className="explain-stack">
      <div><span>1</span><p><b>Vehicle observed</b><small>{event.source} matched {event.vehicle.state} {event.vehicle.plate}</small></p></div>
      <div><span>2</span><p><b>Credential resolved</b><small>{event.credential}</small></p></div>
      <div><span>3</span><p><b>Policy evaluated</b><small>{event.rule}</small></p></div>
      <div><span>4</span><p><b>Fail-safe decision applied</b><small>{event.state === "Review Required" ? "Externally confirmed entitlement is unresolved internally. Compliance is Review Required and enforcement is held." : event.detail}</small></p></div>
    </div></div>
    <div className="drawer-section definition-list"><h3>Evaluation context</h3><dl><div><dt>Evaluation ID</dt><dd>{event.id.toUpperCase()}</dd></div><div><dt>Location</dt><dd>{event.location}</dd></div><div><dt>Policy</dt><dd>{event.rule.split(" · ")[0]}</dd></div><div><dt>Rule</dt><dd className="mono">{event.rule.split(" · ")[1]}</dd></div></dl></div>
    <div className="drawer-links">{isReservation?<button onClick={onIncident}><ParkingCircle size={15}/>View reservation evidence <ArrowRight size={14}/></button>:<button onClick={()=>onGo("integrations")}><Database size={15}/>Inspect {event.source} <ArrowRight size={14}/></button>}<button onClick={()=>onPolicy(knownRule?ruleId:"R-104")}><SlidersHorizontal size={15}/>{knownRule?`View policy rule ${ruleId}`:"Open Policy Studio"} <ArrowRight size={14}/></button>{isExternalReview&&<button onClick={onIncident}><Network size={15}/>View integration incident <ArrowRight size={14}/></button>}<button onClick={()=>onGo("audit")}><History size={15}/>View audit trail <ArrowRight size={14}/></button></div>
  </aside></div>;
}

type PolicySectionName = "Eligibility" | "Permit Rules" | "Paid Parking" | "Grace Periods" | "Enforcement" | "Exceptions" | "External Entitlements" | "Audit & Publishing";

type PolicyCondition = {
  key: string;
  label: string;
  value: string;
  options: string[];
};

type PolicyRuleView = {
  title: string;
  summary: string;
  conditions: PolicyCondition[];
  resultLabel: string;
  resultValue: string;
  resultDetail: string;
  resultTone: "neutral" | "safe" | "risk";
  grace?: { duration: string; trigger: string };
  after?: { value: string; detail: string };
};

const policySections: Record<PolicySectionName, { title: string; description: string; ruleIds: string[] }> = {
  "Eligibility": {
    title: "Profile eligibility",
    description: "Credentials and vehicle classes evaluated when the event profile becomes active.",
    ruleIds: ["R-104", "R-105", "R-108", "R-112", "R-116", "R-121"]
  },
  "Permit Rules": {
    title: "Permit behavior",
    description: "How university-issued permits behave during the event conversion window.",
    ruleIds: ["R-104", "R-105", "R-108", "R-121"]
  },
  "Paid Parking": {
    title: "Paid parking access",
    description: "Payment and prepaid reservation requirements after LOT C converts to event parking.",
    ruleIds: ["R-116", "R-112"]
  },
  "Grace Periods": {
    title: "Transition safeguards",
    description: "Time-bound windows that prevent an immediate enforcement decision during a state change.",
    ruleIds: ["R-104", "R-112"]
  },
  "Enforcement": {
    title: "Decision and enforcement behavior",
    description: "The compliance outcome produced after eligibility, timing, and evidence are evaluated.",
    ruleIds: ["R-104", "R-116", "R-112"]
  },
  "Exceptions": {
    title: "Protected exceptions",
    description: "Credential classes that remain valid while the event profile is active.",
    ruleIds: ["R-105", "R-108", "R-121"]
  },
  "External Entitlements": {
    title: "External entitlement handling",
    description: "Fail-safe behavior when aggregator evidence and the internal entitlement record disagree.",
    ruleIds: ["R-112"]
  },
  "Audit & Publishing": {
    title: "Governance and release controls",
    description: "Ownership, evidence, approvals, and blockers required before this draft can become active.",
    ruleIds: []
  }
};

const policyRuleViews: Record<string, PolicyRuleView> = {
  "R-104": {
    title: "Student relocation restriction",
    summary: "Student permits become invalid after the relocation cutoff, followed by a 15-minute grace period.",
    conditions: [
      { key: "location", label: "Location", value: "is LOT C", options: ["is LOT C", "is NORTH GARAGE", "is any event lot"] },
      { key: "event", label: "Event type", value: "is Basketball", options: ["is Basketball", "is any home event", "is a sold-out event"] },
      { key: "time", label: "Time", value: "is after 4:30 PM", options: ["is after 4:30 PM", "is after 5:00 PM", "is within the event window"] },
      { key: "credential", label: "Credential", value: "is Student Permit", options: ["is Student Permit", "is Resident Student Permit", "is any student permit"] }
    ],
    resultLabel: "Entitlement",
    resultValue: "Invalid",
    resultDetail: "Credential validity changes at the relocation cutoff.",
    resultTone: "neutral",
    grace: { duration: "15 minutes", trigger: "at relocation cutoff" },
    after: { value: "Violation", detail: "Enforcement becomes eligible; no action is issued automatically." }
  },
  "R-105": {
    title: "Faculty event exemption",
    summary: "Faculty permits remain eligible in LOT C throughout the basketball event window.",
    conditions: [
      { key: "location", label: "Location", value: "is LOT C", options: ["is LOT C", "is any faculty lot", "is any event lot"] },
      { key: "event", label: "Event type", value: "is Basketball", options: ["is Basketball", "is any home event", "is any event"] },
      { key: "credential", label: "Credential", value: "is Faculty Permit", options: ["is Faculty Permit", "is Faculty Reserved", "is any faculty permit"] }
    ],
    resultLabel: "Entitlement",
    resultValue: "Remains valid",
    resultDetail: "The event restriction does not supersede an active faculty permit.",
    resultTone: "safe",
    after: { value: "Compliant", detail: "No enforcement action is eligible while the permit remains active." }
  },
  "R-108": {
    title: "ADA permit protection",
    summary: "Verified ADA credentials remain valid regardless of event parking conversion.",
    conditions: [
      { key: "location", label: "Location", value: "is LOT C", options: ["is LOT C", "is any campus lot", "is an ADA-designated space"] },
      { key: "credential", label: "Credential", value: "is ADA Permit", options: ["is ADA Permit", "is temporary ADA authorization", "is verified accessibility credential"] }
    ],
    resultLabel: "Entitlement",
    resultValue: "Remains valid",
    resultDetail: "Accessibility protection takes precedence over the event restriction.",
    resultTone: "safe",
    after: { value: "Compliant", detail: "No enforcement action is eligible from this event policy." }
  },
  "R-112": {
    title: "External reservation precedence",
    summary: "A confirmed SpotHero reservation is honored during its window; unresolved synchronization is held for review.",
    conditions: [
      { key: "source", label: "Source", value: "is SpotHero", options: ["is SpotHero", "is an approved aggregator", "is any prepaid partner"] },
      { key: "location", label: "Location", value: "is LOT C", options: ["is LOT C", "is any event lot", "matches reservation facility"] },
      { key: "window", label: "Arrival", value: "is in reservation window", options: ["is in reservation window", "is up to 30 minutes early", "is before event start"] },
      { key: "evidence", label: "Evidence", value: "is externally confirmed", options: ["is externally confirmed", "is internally synchronized", "has verified payment"] }
    ],
    resultLabel: "Entitlement",
    resultValue: "Valid",
    resultDetail: "Confirmed external evidence is accepted during the reservation window.",
    resultTone: "safe",
    grace: { duration: "Until resolved", trigger: "when internal synchronization is missing" },
    after: { value: "Review Required", detail: "Enforcement is held while external confirmation remains unresolved internally." }
  },
  "R-116": {
    title: "Visitor event payment",
    summary: "Visitors need a valid event-rate payment session after paid parking begins.",
    conditions: [
      { key: "location", label: "Location", value: "is LOT C", options: ["is LOT C", "is any paid event lot", "matches payment facility"] },
      { key: "time", label: "Time", value: "is after 5:00 PM", options: ["is after 5:00 PM", "is during event parking", "is within payment session"] },
      { key: "credential", label: "Credential", value: "is Visitor", options: ["is Visitor", "has no campus permit", "is transient parker"] }
    ],
    resultLabel: "Payment",
    resultValue: "Required",
    resultDetail: "The event rate must be active for the observed vehicle.",
    resultTone: "neutral",
    after: { value: "Violation", detail: "A violation is eligible only after the payment arrival grace expires." }
  },
  "R-121": {
    title: "Emergency vehicle exemption",
    summary: "Verified emergency vehicles are exempt from event restrictions.",
    conditions: [
      { key: "location", label: "Location", value: "is any campus lot", options: ["is any campus lot", "is LOT C", "is an emergency access zone"] },
      { key: "classification", label: "Vehicle", value: "is verified emergency", options: ["is verified emergency", "is campus public safety", "is authorized response vehicle"] }
    ],
    resultLabel: "Policy treatment",
    resultValue: "Exempt",
    resultDetail: "Emergency classification supersedes location and event restrictions.",
    resultTone: "safe",
    after: { value: "Compliant", detail: "No enforcement action is produced by this policy profile." }
  }
};

function PolicyStudio({ role, location, initialRule, onModal, notify }: { role: Role; location:string; initialRule:string; onModal: (m: ModalName) => void; notify: (s: string) => void }) {
  const policy = policyProfiles[0];
  const [selectedRule, setSelectedRule] = useState("R-104");
  const [section, setSection] = useState<PolicySectionName>("Permit Rules");
  const [checking, setChecking] = useState(false);
  const [checked, setChecked] = useState(false);
  const [qualityOpen,setQualityOpen]=useState(false);
  const [historyOpen,setHistoryOpen]=useState(false);
  const [editingCondition,setEditingCondition]=useState<PolicyCondition|null>(null);
  const [pendingValue,setPendingValue]=useState("");
  const [draftValues,setDraftValues]=useState<Record<string,string>>({});
  useEffect(()=>{
    if(!policyRuleViews[initialRule])return;
    setSelectedRule(initialRule);
    const matching=(Object.keys(policySections) as PolicySectionName[]).find(name=>policySections[name].ruleIds.includes(initialRule));
    if(matching)setSection(matching);
  },[initialRule]);
  const sectionView=policySections[section];
  const selectedRuleData=policy.rules.find(rule=>rule.id===selectedRule);
  const ruleView=policyRuleViews[selectedRule];
  const chooseSection=(next:PolicySectionName)=>{
    setSection(next);
    setEditingCondition(null);
    setHistoryOpen(false);
    if(policySections[next].ruleIds.length)setSelectedRule(policySections[next].ruleIds[0]);
  };
  const chooseRule=(ruleId:string)=>{
    setSelectedRule(ruleId);
    setEditingCondition(null);
    setHistoryOpen(false);
  };
  const editCondition=(condition:PolicyCondition)=>{
    setEditingCondition(condition);
    setPendingValue(draftValues[`${selectedRule}:${condition.key}`] ?? condition.value);
  };
  const saveCondition=()=>{
    if(!editingCondition)return;
    setDraftValues(current=>({...current,[`${selectedRule}:${editingCondition.key}`]:pendingValue}));
    notify(`${editingCondition.label} updated in ${selectedRule} draft`);
    setEditingCondition(null);
  };
  const runCheck = () => {
    setChecking(true); setChecked(false);
    window.setTimeout(() => { setChecking(false); setChecked(true); notify("Rule check complete — one edge case needs review"); }, 900);
  };
  return <div>
    <PageHeader eyebrow="Policy Studio / Event profiles" title={policy.name} description={`${policy.version} · ${policy.status}`}
      actions={<><button className="btn secondary" disabled={!hasPermission(role,"analyze")} title={!hasPermission(role,"analyze") ? "Available to Product and Compliance roles" : ""} onClick={() => onModal("policyImport")}><Import size={15}/>Import policy</button><button className="btn primary" disabled={!hasPermission(role,"publish")} title={!hasPermission(role,"publish") ? "Requires Compliance Admin" : ""} onClick={()=>onModal("publish")}><LockKeyhole size={14}/>Publish profile</button></>}/>
    <RoleAccessBanner role={role} area="policy"/>
    <div className={`scope-feedback ${location!=="LOT C"?"scope-warning":""}`}><ParkingCircle size={14}/><span>{location==="LOT C"?<><b>Policy scope matches operational scope: LOT C.</b> Draft changes affect this location after approval and publishing.</>:<><b>Operational scope is {location}; this artifact remains scoped to LOT C.</b> Location selection filters operations—it never silently rewrites a policy’s declared scope.</>}</span></div>
    <div className="policy-meta">
      <div><span>Scope</span><b>Lakeview University</b><small>LOT C</small></div><div><span>Effective</span><b>Event days</b><small>4:30 PM–11:59 PM</small></div><div><span>Current state</span><b>Draft changes</b><small>6 rules · 2 inherited</small></div>
      <div className="policy-role"><span>Access</span><b>{role}</b><small>{hasPermission(role,"publish") ? "Can publish" : "Review access"}</small></div>
    </div>
    <div className="policy-workspace">
      <aside className="policy-sections panel">
        <div className="section-kicker">Policy structure</div>
        {(Object.keys(policySections) as PolicySectionName[]).map((s,i) =>
          <button key={s} className={section === s ? "active" : ""} aria-current={section===s?"page":undefined} onClick={() => chooseSection(s)}><span>{String(i+1).padStart(2,"0")}</span>{s}{s === "External Entitlements" && <i title="One unresolved edge case">1</i>}</button>)}
      </aside>
      <section className="rule-canvas panel">
        <div className="panel-header policy-section-header"><div><div className="section-kicker">{section}</div><h2>{sectionView.title}</h2><p>{sectionView.description}</p></div>{section!=="Audit & Publishing"&&<button className={`icon-btn ${historyOpen?"active":""}`} onClick={()=>setHistoryOpen(!historyOpen)} aria-label="Toggle rule history" aria-expanded={historyOpen}><History size={16}/></button>}</div>
        {section==="Audit & Publishing" ? <div className="governance-view">
          <div className="governance-status"><div><span>Draft owner</span><b>Maya Chen</b><small>Compliance Admin</small></div><div><span>Last change</span><b>Today · 11:18 AM</b><small>R-112 precedence note</small></div><div><span>Approval path</span><b>Compliance → Operations</b><small>2 accountable reviewers</small></div></div>
          <div className="publish-readiness"><div><div className="section-kicker">Publication readiness</div><h3>Three blockers prevent production activation.</h3><p>The draft remains safe to edit and simulate. Publishing stays locked until policy quality, UAT, and integration gates pass.</p></div><strong>Blocked</strong></div>
          <div className="governance-gates">{[["Policy quality","11 / 12 checks complete","warning"],["Simulation & UAT","8 / 10 scenarios passed","warning"],["Integration health","INC-2048 active","risk"],["Approval evidence","Compliance review recorded","pass"]].map(([name,detail,tone])=><button key={name} onClick={()=>{if(name==="Policy quality"){setQualityOpen(true);notify("Opened the 12 policy-quality checks")}else if(name==="Simulation & UAT"||name==="Integration health")onModal("blocker");else{setHistoryOpen(true);notify("Opened the profile approval evidence")}}}><span className={`${tone}-dot`}/><p><b>{name}</b><small>{detail}</small></p><ChevronRight size={14}/></button>)}</div>
          <div className="governance-actions"><button className="btn secondary" onClick={()=>setHistoryOpen(!historyOpen)}><History size={14}/>View profile changelog</button><button className="btn primary" disabled={!hasPermission(role,"publish")} onClick={()=>onModal("publish")}><LockKeyhole size={14}/>Review publish blockers</button></div>
          {historyOpen&&<PolicyHistory profile/>}
        </div> : <>
          <div className="section-rule-strip"><span>Rules in this section</span><div>{sectionView.ruleIds.map(ruleId=>{const rule=policy.rules.find(item=>item.id===ruleId)!;return <button key={ruleId} className={selectedRule===ruleId?"active":""} onClick={()=>chooseRule(ruleId)}><code>{ruleId}</code><b>{rule.credential}</b>{rule.inherited&&<small>Inherited</small>}</button>})}</div></div>
          {historyOpen&&<PolicyHistory ruleId={selectedRule}/>}
          {ruleView&&selectedRuleData&&<div className="selected-rule">
            <div className="selected-rule-title"><div><span>Editing <code>{selectedRule}</code></span><h3>{ruleView.title}</h3><p>{ruleView.summary}</p></div><span className={draftValues && Object.keys(draftValues).some(key=>key.startsWith(`${selectedRule}:`))?"draft-chip changed":"draft-chip"}>{Object.keys(draftValues).some(key=>key.startsWith(`${selectedRule}:`))?"Unsaved changes":"Draft rule"}</span></div>
            {editingCondition&&<div className="condition-editor">
              <div><span>Editing condition</span><b>{editingCondition.label}</b><small>Changes remain in this draft until the profile is published.</small></div>
              <select aria-label={`Select ${editingCondition.label}`} value={pendingValue} onChange={event=>setPendingValue(event.target.value)}>{editingCondition.options.map(option=><option key={option}>{option}</option>)}</select>
              <button className="btn ghost" onClick={()=>setEditingCondition(null)}>Cancel</button><button className="btn primary" onClick={saveCondition}>Apply</button>
            </div>}
            <div className="logic-editor">
              <div className="logic-row"><span className="logic-label">When / If</span><div className="logic-conditions">{ruleView.conditions.map((condition,index)=><span className="condition-pair" key={condition.key}><button onClick={()=>editCondition(condition)} disabled={!hasPermission(role,"edit")} aria-label={`Edit ${condition.label} condition`}>{condition.label} <b>{draftValues[`${selectedRule}:${condition.key}`]??condition.value}</b><ChevronDown size={13}/></button>{index<ruleView.conditions.length-1&&<span className="connector">AND</span>}</span>)}</div></div>
              <div className={`logic-row entitlement-change ${ruleView.resultTone}`}><span className="logic-label">Then</span><div className="outcome-rule"><span>{ruleView.resultLabel}</span><strong>{ruleView.resultValue}</strong><small>{ruleView.resultDetail}</small></div></div>
              {ruleView.grace&&<div className="logic-row"><span className="logic-label">Safeguard</span><div className="outcome-rule safeguard-outcome"><span>Hold / grace</span><strong>{ruleView.grace.duration}</strong><small>Starts {ruleView.grace.trigger}</small></div></div>}
              {ruleView.after&&<div className={`logic-row consequence ${ruleView.after.value==="Compliant"?"safe":ruleView.after.value==="Review Required"?"warning":""}`}><span className="logic-label">{ruleView.grace?"After":"Decision"}</span><div className="outcome-rule decision-outcome"><span>Compliance decision</span><Status value={ruleView.after.value}/><small>{ruleView.after.detail}</small></div></div>}
            </div>
          </div>}
        </>}
      </section>
      <aside className="rule-quality panel">
        <div className="section-kicker">Rule quality</div><h2>Requirements completeness</h2>
        <div className="quality-score"><strong>92<span>%</span></strong><div><span style={{width:"92%"}}/></div></div>
        <div className="quality-provenance"><span><b>11 / 12</b> checks complete</span><button onClick={()=>setQualityOpen(!qualityOpen)} aria-expanded={qualityOpen}>{qualityOpen?"Hide":"View"} quality checks <ChevronDown size={13}/></button></div>
        {qualityOpen&&<div className="quality-checks">{["Scope defined","Effective period defined","Credential behavior defined","Grace behavior defined","Exceptions documented","External entitlement handling","Enforcement state","Audit owner","Rollback behavior","Simulation coverage","Approval owner"].map(x=><p key={x}><CheckCircle2 size={13}/>{x}</p>)}<p className="incomplete"><AlertTriangle size={13}/>Reservation pre-event behavior incomplete</p><small>Calculated from 12 policy-quality checks. A partially defined check remains incomplete until its owner resolves it.</small></div>}
        <div className="quality-metrics"><div><span className="warning-dot"/><b>1</b><small>Unresolved edge case</small></div><div><span className="neutral-dot"/><b>2</b><small>Inherited rules</small></div><div><span className="healthy-dot"/><b>0</b><small>Rule conflicts</small></div></div>
        {checked && <div className="analysis-result"><WandSparkles size={17}/><div><b>Rule check finding</b><p>Reservations beginning before 5:00 PM do not have an explicit precedence rule.</p><button onClick={()=>{chooseSection("External Entitlements");setSelectedRule("R-112");notify("Opened the affected external-entitlement rule");}}>Review edge case <ArrowRight size={13}/></button></div></div>}
        <button className="btn secondary full" disabled={checking || !hasPermission(role,"analyze")} onClick={runCheck}>{checking ? <LoaderCircle className="spin" size={15}/> : <Sparkles size={15}/>} {checking ? "Checking 6 rules…" : "Run rule check"}</button>
        <p className="permission-note"><ShieldCheck size={13}/>{hasPermission(role,"analyze") ? "Analysis suggests changes. A person must approve them." : "Your role has view-only access to rule analysis."}</p>
      </aside>
    </div>
  </div>;
}

function PolicyHistory({ruleId,profile=false}:{ruleId?:string;profile?:boolean}) {
  const entries=profile
    ? [["Today · 11:18 AM","Maya Chen","Clarified external reservation evidence precedence"],["Yesterday · 4:42 PM","Jordan Ellis","Recorded operations review feedback"],["Aug 3 · 9:05 AM","System","Created v3.2 draft from published v3.1"]]
    : [["Today · 11:18 AM","Maya Chen",`${ruleId} condition wording updated`],["Aug 5 · 3:34 PM","Jordan Ellis","Added operator review note"],["Aug 3 · 9:05 AM","System","Copied from published profile v3.1"]];
  return <div className="policy-history"><div><span>{profile?"Profile changelog":`${ruleId} change history`}</span><small>Audit evidence is immutable after publish.</small></div>{entries.map(([time,actor,change])=><div key={`${time}-${change}`}><time>{time}</time><b>{actor}</b><p>{change}</p></div>)}</div>;
}

function PolicyImport({ onClose, notify }: { onClose: () => void; notify: (s:string) => void }) {
  const [stage, setStage] = useState<"input"|"analyzing"|"results">("input");
  const [activeQuestion,setActiveQuestion]=useState<string|null>(null);
  const [resolutions,setResolutions]=useState<Record<string,string>>({});
  const [pendingResolution,setPendingResolution]=useState("");
  const policyText = "During basketball home games, Lot C will convert to paid event parking beginning at 5:00 PM. Student permit holders must relocate their vehicles by 4:30 PM. Faculty permit holders may remain parked. Visitors with a valid prepaid reservation may enter during their reservation window. ADA and emergency vehicles remain exempt from event restrictions.";
  const [sourceText,setSourceText]=useState(policyText);
  const questions=[
    {id:"grace",tone:"high",title:"No grace period is defined after the 4:30 PM cutoff.",prompt:"Should a vehicle become immediately enforceable at 4:30 PM?",options:["Add a 15-minute relocation grace","No grace period","Require Operations review"]},
    {id:"reservation",tone:"medium",title:"Reservations beginning before 5:00 PM are undefined.",prompt:"Should prepaid reservations override standard visitor rules?",options:["Honor confirmed reservation window","Apply visitor rules until 5:00 PM","Route to Review Required"]},
    {id:"expiry",tone:"medium",title:"Permit expiry during the event is undefined.",prompt:"What happens when a vehicle is already inside LOT C?",options:["Apply a 15-minute exit grace","Invalidate immediately","Route to Operations review"]}
  ];
  const openQuestion=(id:string,options:string[])=>{setActiveQuestion(id);setPendingResolution(resolutions[id]??options[0])};
  const saveResolution=()=>{if(!activeQuestion)return;setResolutions(current=>({...current,[activeQuestion]:pendingResolution}));notify("Human decision added to the draft");setActiveQuestion(null)};
  const analyze = () => { if(!sourceText.trim())return;setStage("analyzing"); window.setTimeout(() => setStage("results"), 1100); };
  return <Modal title="Import operational policy" subtitle="AI-assisted requirement extraction" onClose={onClose} wide>
    {stage === "input" && <><div className="ai-guardrail"><Bot size={18}/><div><b>Human review required</b><p>Guardrail will extract explicit requirements and surface ambiguity. It will not invent or publish policy.</p></div></div>
      <label className="field-label">Policy text<textarea value={sourceText} onChange={event=>setSourceText(event.target.value)} rows={8}/>{!sourceText.trim()&&<small>Enter policy text before analysis.</small>}</label>
      <div className="modal-footer"><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn primary" disabled={!sourceText.trim()} onClick={analyze}><Sparkles size={15}/>Analyze policy</button></div></>}
    {stage === "analyzing" && <div className="analyzing"><div className="analysis-orbit"><Bot size={25}/></div><h3>Structuring operational requirements</h3><p>Extracting conditions, actors, time boundaries and missing edge cases…</p><div className="progress-track"><span/></div></div>}
    {stage === "results" && <div className="intake-results">
      <div className="result-column"><div className="section-kicker">Extracted conditions</div>
        {[["Location","LOT C"],["Event","Basketball Home Game"],["Event parking start","5:00 PM"],["Student permit","Invalid after 4:30 PM"],["Faculty permit","Valid"],["External reservation","Valid during window"],["ADA / Emergency","Exempt"]].map(([k,v]) => <div className="extracted" key={k}><span>{k}</span><b>{v}</b><CheckCircle2 size={15}/></div>)}
      </div>
      <div className="result-column ambiguities"><div className="section-kicker">Ambiguities detected · {questions.length-Object.keys(resolutions).length} unresolved</div>
        {questions.map(question=><div className={`ambiguity ${question.tone} ${resolutions[question.id]?"resolved":""}`} key={question.id}><span>{resolutions[question.id]?"Resolved":question.tone}</span><b>{question.title}</b><p>{resolutions[question.id]??question.prompt}</p><button onClick={()=>openQuestion(question.id,question.options)}>{resolutions[question.id]?"Change decision":"Add decision"}</button>{activeQuestion===question.id&&<div className="ambiguity-editor"><select value={pendingResolution} onChange={event=>setPendingResolution(event.target.value)}>{question.options.map(option=><option key={option}>{option}</option>)}</select><button onClick={()=>setActiveQuestion(null)}>Cancel</button><button onClick={saveResolution}>Save</button></div>}</div>)}
      </div>
      <div className="human-approval"><ShieldCheck size={18}/><p><b>7 explicit requirements · {questions.length-Object.keys(resolutions).length} unresolved questions</b><span>Human decisions are recorded with the draft; no policy is published automatically.</span></p></div>
      <div className="modal-footer"><button className="btn ghost" onClick={() => setStage("input")}>Back to text</button><button className="btn primary" onClick={() => { notify(`Draft rules created · ${questions.length-Object.keys(resolutions).length} questions remain unresolved`); onClose(); }}><Plus size={15}/>Create draft rules</button></div>
    </div>}
  </Modal>;
}

const scenarios = [
  { id:"A", name:"Student after cutoff", plate:"IL · ABC 1234", credential:"Student Permit", window:"Entry 3:20 PM · Evaluate 5:06 PM", result:"Violation", detail:"Relocation grace expired at 4:45 PM", rules:["R-104","R-104-G"] },
  { id:"B", name:"Faculty during event", plate:"IL · LVU 512", credential:"Faculty Permit", window:"Entry 4:48 PM · Evaluate 5:12 PM", result:"Compliant", detail:"Faculty permit remains valid", rules:["R-105"] },
  { id:"C", name:"Prepaid reservation", plate:"WI · 22 SPOT", credential:"SpotHero · 5:00–9:00 PM", window:"Entry 5:17 PM · Evaluate 5:18 PM", result:"Compliant", detail:"Within confirmed reservation window", rules:["R-112"] },
  { id:"D", name:"Entitlement sync failure", plate:"IL · V92 8KL", credential:"SpotHero · external confirmed", window:"Entry 5:31 PM · Evaluate 5:33 PM", result:"Review Required", detail:"Entitlement missing; enforcement held", rules:["R-112","SAFE-02"] }
];

function Simulator({ role, location, notify }: { role: Role; location:string; notify:(s:string)=>void }) {
  const [scenario, setScenario] = useState(scenarios[3]);
  const [running, setRunning] = useState(false);
  const [testFilter, setTestFilter] = useState("All");
  const [plateInput,setPlateInput]=useState(scenarios[3].plate.replace(" · "," "));
  const [scenarioLocation,setScenarioLocation]=useState(location);
  const [evaluationTime,setEvaluationTime]=useState("17:33");
  const [entryTime,setEntryTime]=useState("15:20");
  const [date,setDate]=useState("2026-08-07");
  const [credentialSource,setCredentialSource]=useState("SpotHero");
  const [paymentState,setPaymentState]=useState("Paid / confirmed");
  const [evaluated,setEvaluated]=useState(false);
  const [saved,setSaved]=useState(false);
  const [showTests,setShowTests]=useState(false);
  useEffect(()=>{setScenarioLocation(location);setEvaluated(false)},[location]);
  const computedResult=!plateInput.trim()?"Review Required":scenario.id==="C"&&paymentState==="Pending"?"Review Required":scenario.id==="C"&&paymentState==="Unpaid"?"Violation":scenarioLocation==="LOT C"?scenario.result:scenario.id==="D"&&scenarioLocation==="NORTH GARAGE"?"Review Required":"Compliant";
  const computedDetail=!plateInput.trim()?"A vehicle identity is required before compliance can be determined.":scenario.id==="C"&&paymentState==="Pending"?"Payment confirmation is pending; enforcement is held.":scenario.id==="C"&&paymentState==="Unpaid"?"The prepaid reservation has no confirmed payment.":scenarioLocation==="LOT C"?scenario.detail:computedResult==="Review Required"?"External confirmation is unresolved at North Garage; enforcement is held.":`${locationProfiles[scenarioLocation]?.profile??"Active location"} does not apply the LOT C event restriction.`;
  const chooseScenario=(next:typeof scenarios[number])=>{
    setScenario(next);setPlateInput(next.plate.replace(" · "," "));setEvaluationTime(next.id==="A"?"17:06":"17:33");
    setCredentialSource(next.credential.split(" · ")[0]);setEvaluated(false);setSaved(false);
  };
  const run = () => { setRunning(true); setEvaluated(false); window.setTimeout(() => {setRunning(false);setEvaluated(true);notify(`${scenario.id} evaluated for ${scenarioLocation} · ${computedResult}`)}, 700); };
  const testCases=[["T-001","Student cutoff and grace","Passed"],["T-002","Faculty event exemption","Passed"],["T-003","Early reservation precedence","Review"],["T-004","Delayed entitlement synchronization","Review"]];
  const visibleTests=testFilter==="All"?testCases:testCases.filter(item=>item[2]===testFilter);
  return <div>
    <PageHeader eyebrow="Pre-publish validation" title="Compliance Simulator" description="Validate policy behavior against representative parking scenarios before publishing."
      actions={<button className="btn secondary" disabled={!evaluated||saved} title={!evaluated?"Run the scenario before saving it":saved?"This result is already saved":""} onClick={()=>{setSaved(true);notify(`Saved ${scenario.id} for ${scenarioLocation} as a draft test case`)}}><Plus size={15}/>{saved?"Test case saved":"Save as test case"}</button>}/>
    <RoleAccessBanner role={role} area="simulator"/>
    <div className="scope-feedback"><ParkingCircle size={14}/><span><b>Simulator default: {location}.</b> You can override location below without changing the global operational scope.</span></div>
    <div className="simulator-grid">
      <section className="panel scenario-builder">
        <div className="panel-header"><div><h2>Scenario builder</h2><p>Inputs are evaluated against the staged profile.</p></div><span className="sandbox-label">Sandbox</span></div>
        <div className="quick-scenarios">{scenarios.map(s => <button key={s.id} className={scenario.id === s.id ? "active" : ""} onClick={() => chooseScenario(s)}><span>{s.id}</span><b>{s.name}</b><Status value={s.result}/></button>)}</div>
        <div className="form-grid">
          <label>Location<select value={scenarioLocation} onChange={event=>{setScenarioLocation(event.target.value);setEvaluated(false)}}>{locations.map(item=><option key={item.id}>{item.code}</option>)}</select></label><label>Date<input type="date" value={date} onChange={event=>{setDate(event.target.value);setEvaluated(false)}}/></label>
          <label>Evaluation time<input type="time" value={evaluationTime} onChange={event=>{setEvaluationTime(event.target.value);setEvaluated(false)}}/></label><label>Event profile<div className="read-only-field"><b>{locationProfiles[scenarioLocation]?.profile}</b><span>{locationProfiles[scenarioLocation]?.version}</span></div></label>
          <label>License plate<input value={plateInput} onChange={e=>{setPlateInput(e.target.value.toUpperCase());setEvaluated(false)}}/></label><label>Credential source<select value={credentialSource} onChange={event=>{setCredentialSource(event.target.value);setEvaluated(false)}}><option>SpotHero</option><option>Cloud Permits</option><option>Payment Service</option><option>GLIDE Eye LPR</option></select></label>
          <label>Entry time<input type="time" value={entryTime} onChange={event=>{setEntryTime(event.target.value);setEvaluated(false)}}/></label><label>Payment state<select value={paymentState} onChange={event=>{setPaymentState(event.target.value);setEvaluated(false)}}><option>Paid / confirmed</option><option>Pending</option><option>Unpaid</option><option>Not applicable</option></select></label>
        </div>
        <button className="btn primary run-btn" onClick={run} disabled={running || !hasPermission(role,"simulate")}>{running ? <LoaderCircle className="spin" size={16}/> : <Play size={16}/>} {running ? "Evaluating policy…" : "Run evaluation"}</button>
        {!hasPermission(role,"simulate") && <p className="permission-note"><LockKeyhole size={13}/>Viewer role cannot run simulations.</p>}
        {evaluated?<div className={`simulation-result ${computedResult.toLowerCase().replaceAll(" ","-")}`}>
          <div><span>Decision · {scenarioLocation}</span><Status value={computedResult}/><h3>{computedDetail}</h3></div>
          {scenario.id === "A"&&scenarioLocation==="LOT C" ? <ol><li>Student permit valid until <b>4:30 PM</b></li><li>Grace period ends <b>4:45 PM</b></li><li>Evaluation performed <b>{evaluationTime}</b></li><li>Decision <b>Violation</b></li></ol> :
          computedResult==="Review Required" ? <p>External reservation confirmation exists, but the parking entitlement has not synchronized. Enforcement is held pending resolution.</p> :
          <p>{computedDetail} All required credential and time-window checks passed.</p>}
          <div className="rule-refs">{scenario.rules.map(r => <code key={r}>{r}</code>)}</div>
        </div>:<div className="simulation-empty"><Play size={19}/><b>Inputs changed</b><span>Run evaluation to produce a new decision and trace.</span></div>}
      </section>
      <aside className="panel evaluation-trace">
        <div className="panel-header"><div><h2>Evaluation trace</h2><p>Deterministic decision path</p></div><span className="trace-id">EVL-4107</span></div>
        {[
          ["LPR Event",evaluated?"Vehicle matched":"Awaiting evaluation",evaluated],["Tenant Resolution","Lakeview University",evaluated],["Location Policy",`${locationProfiles[scenarioLocation]?.profile} ${locationProfiles[scenarioLocation]?.version}`,evaluated],
          ["Credential Lookup",evaluated?credentialSource:"Awaiting evaluation",evaluated],["Integration Status",evaluated?(scenario.id === "D" ? "Entitlement missing" : "Verified"):"Awaiting evaluation",evaluated&&scenario.id !== "D"],
          ["Compliance Decision",evaluated?computedResult:"Pending",evaluated&&computedResult !== "Violation"]
        ].map(([name,detail,ok],i) => <div className={`trace-step ${ok ? "ok" : "warn"}`} key={String(name)}><div className="step-node">{String(i+1).padStart(2,"0")}</div><div><b>{name}</b><p>{detail}</p></div>{ok ? <Check size={15}/> : <AlertTriangle size={15}/>}</div>)}
        <div className="trace-principle"><ShieldCheck size={16}/><p><b>{evaluated&&computedResult==="Review Required"?"Safe failure applied":evaluated?"Deterministic evaluation complete":"Ready to evaluate"}</b><span>{evaluated&&computedResult==="Review Required"?"Uncertain state routes to review—not enforcement.":evaluated?`Inputs produced ${computedResult} under the selected profile.`:"Run the scenario to generate a complete trace."}</span></p></div>
      </aside>
    </div>
    <section className="panel test-suite">
      <div className="panel-header"><div><h2>Profile test suite</h2><p>50 representative scenarios · last run 12:32 PM</p></div><div className="segmented">{["All","Passed","Review"].map(v => <button className={testFilter===v?"active":""} onClick={() => setTestFilter(v)} key={v}>{v}</button>)}</div></div>
      <div className="suite-summary">{testFilter==="All"?<><div><strong>50</strong><span>Scenarios</span></div><div className="good"><strong>48</strong><span>Passed</span></div><div className="warn"><strong>2</strong><span>Review required</span></div><div><strong>0</strong><span>Unexpected violations</span></div></>:testFilter==="Passed"?<><div className="good"><strong>48</strong><span>Passed</span></div><div><strong>96%</strong><span>Coverage</span></div></>:<><div className="warn"><strong>2</strong><span>Review required</span></div><div><strong>0</strong><span>Unsafe outcomes</span></div></>}<button className="btn secondary" onClick={()=>setShowTests(!showTests)}>{showTests?"Hide test cases":"View test cases"} <ChevronDown size={14}/></button></div>
      {showTests&&<div className="test-case-list">{visibleTests.map(([id,name,result])=><div key={id}><code>{id}</code><b>{name}</b><Status value={result==="Passed"?"Pass":"Review Required"}/></div>)}</div>}
    </section>
  </div>;
}

function Integrations({ onIncident, notify }: { onIncident: () => void; notify:(s:string)=>void }) {
  const [query, setQuery] = useState("");
  const [updatedAt,setUpdatedAt]=useState("14 sec ago");
  const [selectedSystem,setSelectedSystem]=useState<{name:string;status:string;metric:string;detail:string}|null>(null);
  const filtered = integrations.filter(i => i.name.toLowerCase().includes(query.toLowerCase()));
  const inspect=(name:string,status:string,metric:string,detail:string)=>setSelectedSystem({name,status,metric,detail});
  const inspectIntegration=(item:typeof integrations[number])=>item.id==="int-spothero"?onIncident():inspect(item.name,item.status,`${item.success} success · ${item.latency} P95`,`${item.volume} requests or events · ${item.errors} errors · last incident ${item.incident}`);
  return <div>
    <PageHeader eyebrow="Reliability operations" title="Integrations" description="Observe the systems that contribute to a trustworthy compliance decision."
      actions={<button className="btn secondary" onClick={()=>{setUpdatedAt("just now");notify("Integration health refreshed")}}><RefreshCw size={15}/>Refresh health</button>}/>
    <div className="scope-feedback tenant-scope"><Network size={14}/><span><b>Tenant-wide reliability view.</b> All dependencies are shown because a service can affect more than the selected location.</span></div>
    <section className="panel flow-panel">
      <div className="panel-header"><div><h2>24h system flow health</h2><p>Events and entitlements flowing into the compliance engine</p></div><span className="updated">Updated {updatedAt}</span></div>
      <div className="architecture-map">
        <div className="source-bank">
          <span className="architecture-label">Entitlement sources</span>
          <div><button onClick={()=>inspect("Cloud Permits","Healthy","99.98% success · 43 ms P95","34,882 permit checks · 7 transient errors")}><Cloud size={14}/><span><b>Cloud Permits</b><small>Healthy · 43 ms</small></span><i className="healthy-dot"/></button><button className="degraded" onClick={onIncident}><ParkingCircle size={14}/><span><b>SpotHero</b><small>26 errors · 486 ms</small></span><i className="warning-dot"/></button><button onClick={()=>inspect("Payment Service","Healthy","99.95% success · 81 ms P95","18,291 payment checks · 9 transient errors")}><Zap size={14}/><span><b>Payments</b><small>Healthy · 81 ms</small></span><i className="healthy-dot"/></button></div>
          <div className="source-drop"><span>8 delayed</span><ArrowDown size={15}/></div>
        </div>
        <div className="pipeline-row">
          <ArchitectureNode icon={<Radio size={17}/>} title="GLIDE Eye LPR" metric="128,412 events" onClick={()=>inspect("GLIDE Eye LPR","Healthy","99.99% success · 18 ms P95","Vehicle observations are resolving normally across all three locations.")}/>
          <PipelineLink label="events"/>
          <ArchitectureNode icon={<CircleDot size={17}/>} title="Session Resolver" metric="99.99% resolved" onClick={()=>inspect("Session Resolver","Healthy","99.99% resolved","Plate, tenant, and location identities are resolving within target.")}/>
          <PipelineLink label="sessions"/>
          <ArchitectureNode emphasized icon={<Database size={17}/>} title="Entitlement Service" metric="8 delayed records" onClick={()=>inspect("Entitlement Service","Degraded","99.82% processed · 8 delayed","Delayed SpotHero writes are protected by the Review Required fail-safe.")}/>
          <PipelineLink label="evidence"/>
          <ArchitectureNode icon={<ShieldCheck size={17}/>} title="Compliance Engine" metric="132k evaluations" onClick={()=>inspect("Compliance Engine","Healthy","132,412 evaluations","8 evaluations are safely held for human review; no unsafe violations were produced.")}/>
          <PipelineLink label="decision"/>
          <ArchitectureNode icon={<LockKeyhole size={17}/>} title="Enforcement Decision" metric="8 active holds" onClick={()=>inspect("Enforcement Decision","Protected","8 active holds","All unresolved external entitlements remain excluded from enforcement eligibility.")}/>
        </div>
        <div className="architecture-foot"><ShieldCheck size={14}/><span><b>Fail-safe path active</b> · Externally confirmed reservations with missing internal entitlements are routed to Review Required and held from enforcement.</span></div>
      </div>
    </section>
    {selectedSystem&&<section className="panel system-inspector" aria-live="polite"><span className={`integration-icon ${selectedSystem.status==="Degraded"?"warning":""}`}><Activity size={17}/></span><div><span>Selected system</span><h2>{selectedSystem.name}</h2><p>{selectedSystem.detail}</p></div><div><Status value={selectedSystem.status}/><b>{selectedSystem.metric}</b></div><button className="icon-btn" aria-label="Close system details" onClick={()=>setSelectedSystem(null)}><X size={16}/></button></section>}
    <section className="panel integration-table-panel">
      <div className="table-toolbar"><div><h2>Connected systems</h2><p>Rolling 24-hour service indicators</p></div><label className="table-search"><Search size={14}/><input placeholder="Filter systems" value={query} onChange={e=>setQuery(e.target.value)}/></label></div>
      <div className="table-wrap"><table className="data-table integration-table"><thead><tr><th>System</th><th>Status</th><th>Requests / events</th><th>Success rate</th><th>P95 latency</th><th>Errors</th><th>Last incident</th><th>24h trend</th><th></th></tr></thead>
        <tbody>{filtered.map(item => <tr key={item.id} onClick={() => inspectIntegration(item)} className="clickable">
          <td><span className="integration-icon">{item.name==="GLIDE Eye LPR"?<Radio size={16}/>:<Cloud size={16}/>}</span><b>{item.name}</b></td><td><Status value={item.status}/></td><td className="mono">{item.volume}</td><td className="mono">{item.success}</td><td className={`mono ${item.status==="Degraded"?"bad-text":""}`}>{item.latency}</td><td className="mono">{item.errors}</td><td>{item.incident}</td><td><Sparkline values={item.trend} bad={item.status==="Degraded"}/></td><td><button className="row-action" aria-label={`Inspect ${item.name}`} onClick={event=>{event.stopPropagation();inspectIntegration(item)}}><ChevronRight size={15}/></button></td>
        </tr>)}{filtered.length===0&&<tr><td colSpan={9}><div className="table-empty"><Search size={19}/><b>No connected systems match “{query}”.</b><span>Clear the filter to restore all integrations.</span></div></td></tr>}</tbody></table></div>
    </section>
  </div>;
}

function Sparkline({ values, bad }: { values:number[]; bad:boolean }) {
  const min=Math.min(...values), max=Math.max(...values), range=max-min || 1;
  const points=values.map((v,i)=>`${i*(56/(values.length-1))},${20-((v-min)/range)*16}`).join(" ");
  return <svg className="sparkline" viewBox="0 0 56 22" aria-label="24 hour trend"><polyline fill="none" stroke={bad?"#c93a35":"#167a56"} strokeWidth="1.7" points={points}/></svg>;
}

function ArchitectureNode({icon,title,metric,onClick,emphasized=false}:{icon:React.ReactNode;title:string;metric:string;onClick:()=>void;emphasized?:boolean}) {
  return <button className={emphasized?"architecture-node emphasized":"architecture-node"} onClick={onClick}><span>{icon}</span><b>{title}</b><small>{metric}</small><ChevronRight size={13}/></button>;
}

function PipelineLink({label}:{label:string}) {
  return <div className="pipeline-link"><span>{label}</span><i/><ArrowRight size={14}/></div>;
}

function IncidentWorkspace({ role, retryQueued, temporaryEntitlement, incidentEscalated, onBack, onModal, notify }: { role: Role; retryQueued:boolean;temporaryEntitlement:boolean;incidentEscalated:boolean;onBack:()=>void; onModal:(m:ModalName)=>void; notify:(s:string)=>void }) {
  return <div>
    <button className="back-link" onClick={onBack}><ArrowLeft size={15}/>All integrations</button>
    <PageHeader eyebrow="Active incident · INC-2048" title="Reservation entitlement synchronization delays" description="SpotHero → Entitlement Service"
      actions={<><span className="severity">SEV-2{incidentEscalated?" · Escalated":""}</span><button className="btn secondary" disabled={incidentEscalated} onClick={()=>onModal("escalate")}><ExternalLink size={15}/>{incidentEscalated?"Escalated":"Escalate incident"}</button></>}/>
    <RoleAccessBanner role={role} area="incident"/>
    {(retryQueued||temporaryEntitlement||incidentEscalated)&&<div className="incident-action-state" aria-live="polite">{retryQueued&&<span><RefreshCw size={13}/>Retry attempt 3 queued</span>}{temporaryEntitlement&&<span><ShieldCheck size={13}/>Temporary entitlement pending approval</span>}{incidentEscalated&&<span><AlertTriangle size={13}/>Incident commander notified</span>}</div>}
    <div className="incident-summary">
      <div><span>Started</span><b>12:17 PM</b><small>26 minutes ago</small></div><div><span>Affected locations</span><b>LOT C · North Garage</b><small>2 of 3 locations</small></div><div><span>Impact</span><b>26 delayed entitlements</b><small>8 unresolved · 3 vehicles entered</small></div><div><span>Protection</span><b>Enforcement hold active</b><small>8 evaluations protected</small></div>
    </div>
    <div className="incident-grid">
      <section className="panel event-trace-panel"><div className="panel-header"><div><h2>Event trace</h2><p>Reservation SH-208291 · request REQ-8C91A</p></div><span className="representative-label">Representative event</span></div>
        <div className="event-trace">{incidentTrace.map((e,i)=><div className={`event-row ${e.status}`} key={e.time}><div className="event-rail"><span>{e.status==="pass"?<Check size={12}/>:e.status==="fail"?<X size={12}/>:<Clock3 size={12}/>}</span>{i<incidentTrace.length-1&&<i/>}</div><time>{e.time}</time><div><b>{e.name}</b><small>{e.detail}</small></div>{e.status==="fail"&&<span className="error-code">FAIL</span>}</div>)}</div>
        <div className="payload-panel"><div><span>Payload preview</span><button onClick={()=>{navigator.clipboard?.writeText("SH-208291 · V92 8KL · LVU-LOT-C");notify("Payload copied")}}><Copy size={13}/>Copy</button></div><pre>{`{
  "source_id": "SH-208291",
  "vehicle": { "state": "IL", "plate": "V92 8KL" },
  "facility": "LVU-LOT-C",
  "starts_at": "2026-08-07T17:00:00-05:00",
  "ends_at": "2026-08-07T21:00:00-05:00",
  "payment_state": "PAID"
}`}</pre></div>
      </section>
      <aside className="panel diagnosis-panel"><div className="ai-label"><Bot size={16}/>AI-assisted diagnosis <span>Advisory</span></div><div className="diagnosis-confidence"><span>Likely failure point</span><h2>Entitlement Service</h2><div><b>High confidence</b><span style={{width:"88%"}}/></div></div>
        <div className="evidence"><h3>Evidence</h3>{["Reservation validation succeeded","Upstream payload was complete","Entitlement creation timed out twice","Other integration sources remain healthy"].map(e=><p key={e}><CheckCircle2 size={14}/>{e}</p>)}</div>
        <div className="action-stack"><h3>Recommended actions</h3>
          <button disabled={!hasPermission(role,"override")||retryQueued} title={!hasPermission(role,"override")?"Requires Compliance Admin":retryQueued?"Retry already queued":""} onClick={()=>onModal("retry")}><RefreshCw size={15}/><span><b>{retryQueued?"Retry queued":"Retry synchronization"}</b><small>{retryQueued?"Attempt 3 of 3 is pending":"Re-submit failed entitlement"}</small></span><ChevronRight size={14}/></button>
          <button disabled={!hasPermission(role,"override")||temporaryEntitlement} title={!hasPermission(role,"override")?"Compliance Admin permission required":temporaryEntitlement?"Temporary entitlement already requested":""} onClick={()=>onModal("confirm")}><ShieldCheck size={15}/><span><b>{temporaryEntitlement?"Entitlement requested":"Temporarily honor reservation"}</b><small>{temporaryEntitlement?"Pending compliance approval":"Requires confirmation and reason"}</small></span><ChevronRight size={14}/></button>
          <button disabled={!hasPermission(role,"defect")} onClick={()=>onModal("defect")}><Code2 size={15}/><span><b>Create engineering defect</b><small>Generate a reviewable brief</small></span><ChevronRight size={14}/></button>
          <button disabled={incidentEscalated} onClick={()=>onModal("escalate")}><AlertTriangle size={15}/><span><b>{incidentEscalated?"Incident escalated":"Escalate incident"}</b><small>{incidentEscalated?"Incident commander notified":"Notify incident commander"}</small></span><ChevronRight size={14}/></button>
        </div>
        <div className="ai-limit"><LockKeyhole size={14}/>Diagnosis cannot execute operational actions.</div>
      </aside>
    </div>
  </div>;
}

function DefectModal({ onClose, notify }: { onClose:()=>void; notify:(s:string)=>void }) {
  const markdown=`# SpotHero reservation received but entitlement not created\n\n## Problem\nValid SpotHero reservations are received and validated but some do not produce parking entitlements.\n\n## Expected\nValid reservations produce an entitlement within 60 seconds.\n\n## Acceptance criteria\n1. Valid aggregator reservations generate an entitlement within 60 seconds.\n2. Duplicate events remain idempotent.\n3. Failed synchronization generates an operational alert.\n4. Enforcement is held while an externally confirmed reservation is unresolved.\n5. Retry behavior is visible in the audit trail.\n6. Resolution propagates to compliance evaluation.`;
  return <Modal title="Create engineering defect" subtitle="Generated from incident INC-2048 · review before copying" onClose={onClose} wide>
    <div className="defect-layout"><div className="defect-main"><label className="field-label">Title<input defaultValue="SpotHero reservation received but entitlement not created"/></label>
      <label className="field-label">Problem<textarea rows={3} defaultValue="Valid SpotHero reservations are successfully received and validated but some are not producing parking entitlements."/></label>
      <div className="two-fields"><label className="field-label">Expected<textarea rows={2} defaultValue="Valid reservations produce an entitlement within 60 seconds."/></label><label className="field-label">Actual<textarea rows={2} defaultValue="Entitlement creation timed out after repeated attempts."/></label></div>
      <div className="acceptance"><span>Acceptance criteria</span>{markdown.split("## Acceptance criteria\n")[1].split("\n").map(x=><p key={x}>{x}</p>)}</div></div>
      <aside className="defect-aside"><label>Severity<select defaultValue="High"><option>High</option><option>Medium</option></select></label><div><span>Affected systems</span>{["SpotHero","Reservation Service","Entitlement Service","Compliance Engine"].map(x=><b key={x}>{x}</b>)}</div><div className="impact-note"><AlertTriangle size={15}/><p>A valid parker may incorrectly appear non-compliant.</p></div></aside></div>
    <div className="modal-footer"><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn primary" onClick={async()=>{await navigator.clipboard?.writeText(markdown); notify("Defect copied as Markdown"); onClose();}}><Copy size={15}/>Copy as Markdown</button></div>
  </Modal>;
}

function ReleaseReadiness({ role, location, onModal, notify, approvalRequested }: { role:Role; location:string; onModal:(m:ModalName)=>void; notify:(s:string)=>void; approvalRequested:boolean }) {
  const [running,setRunning]=useState(false);
  const [selectedGate,setSelectedGate]=useState<string|null>(null);
  const [selectedUat,setSelectedUat]=useState<string|null>(null);
  const gates=[
    ["Requirements","12 / 12 complete","Pass","All acceptance criteria mapped"],
    ["Rule quality","1 open ambiguity","Warning","Reservation precedence before 5:00 PM"],
    ["Simulation","48 / 50 passed","Warning","2 review-required outcomes"],
    ["Integrations","4 healthy · 1 degraded","Warning","SpotHero sync incident INC-2048"],
    ["UAT","8 / 10 passed","Blocked","2 scenarios awaiting resolution"]
  ];
  return <div>
    <PageHeader eyebrow="Release control" title="Basketball Event Rules" description="v3.2 · Target August 15, 2026"
      actions={<><button className="btn secondary" disabled={!hasPermission(role,"approval")||approvalRequested} title={!hasPermission(role,"approval")?"Requires Product Manager":approvalRequested?"Approval request already sent":""} onClick={()=>onModal("approval")}><Users size={15}/>{approvalRequested?"Approval requested":"Request approval"}</button><button className="btn primary" disabled={running||!hasPermission(role,"analyze")} onClick={()=>{setRunning(true);setTimeout(()=>{setRunning(false);notify("Final checks complete — release remains on hold");},900)}}>{running?<LoaderCircle className="spin" size={15}/>:<Play size={15}/>}Run final checks</button></>}/>
    <RoleAccessBanner role={role} area="release"/>
    <div className={`scope-feedback ${location!=="LOT C"?"scope-warning":""}`}><ParkingCircle size={14}/><span><b>This release artifact is scoped to LOT C.</b>{location!=="LOT C"?` Your operational selector is ${location}; release evidence remains attached to its declared location.`:" Operational scope and release scope match."}</span></div>
    <div className="release-banner"><div><span className="release-state"><OctagonAlert size={15}/>Not ready</span><h2>Release recommendation: <strong>HOLD</strong></h2><p>Two UAT scenarios remain unresolved and SpotHero entitlement synchronization is degraded.</p></div><div><span>Owner</span><b>Akash</b><small>Product Manager</small></div><div><span>Target</span><b>August 15</b><small>8 days remaining</small></div></div>
    <div className="release-grid">
      <section className="panel gate-panel"><div className="panel-header"><div><h2>Release gates</h2><p>All blocking gates must pass before production publishing.</p></div><span>3 warnings · 1 blocked</span></div>
        {gates.map(([name,value,status,detail])=><button className={`gate-row ${selectedGate===name?"selected":""}`} key={name} aria-expanded={selectedGate===name} onClick={()=>setSelectedGate(selectedGate===name?null:name)}><span className={`gate-icon ${status.toLowerCase()}`}>{status==="Pass"?<Check size={15}/>:status==="Blocked"?<X size={15}/>:<AlertTriangle size={15}/>}</span><span><b>{name}</b><small>{detail}</small></span><strong>{value}</strong><Status value={status}/><ChevronRight size={15}/></button>)}
        {selectedGate&&(()=>{const gate=gates.find(item=>item[0]===selectedGate)!;return <div className="gate-inspector"><div><span>{gate[2]} gate</span><b>{gate[0]} · {gate[1]}</b><p>{gate[3]}. {gate[2]==="Pass"?"Evidence is complete and this gate needs no action.":"This gate must be resolved or explicitly reviewed before publishing."}</p></div>{gate[2]!=="Pass"&&<button className="btn secondary" onClick={()=>onModal("blocker")}>Review blocker <ArrowRight size={13}/></button>}</div>})()}
      </section>
      <aside className="panel approvals-panel"><div className="panel-header"><div><h2>Approvals</h2><p>3 of 4 complete</p></div></div>
        {[["Product","Akash","Approved"],["Compliance","Maya Chen","Approved"],["Operations","Jordan Ellis",approvalRequested?"Requested":"Pending"],["Engineering","Luis Martinez","Approved"]].map(([team,name,status])=><div className="approval-row" key={team}><div className="avatar mini">{name.split(" ").map(n=>n[0]).join("")}</div><span><b>{team}</b><small>{name}</small></span>{status==="Approved"?<span className="approval-ok"><Check size={13}/>Approved</span>:<span className="approval-pending"><Clock3 size={13}/>{status}</span>}</div>)}
        <button className="btn secondary full" disabled={!hasPermission(role,"approval")||approvalRequested} title={!hasPermission(role,"approval")?"Requires Product Manager":approvalRequested?"Request already sent":""} onClick={()=>onModal("approval")}>{approvalRequested?"Approval requested":"Request Operations approval"}</button>
      </aside>
    </div>
    <section className="panel uat-panel"><div className="panel-header"><div><h2>UAT scenarios</h2><p>Operational acceptance for LOT C event conversion</p></div><span className="muted">Last updated 11:48 AM</span></div>
      <table className="data-table"><thead><tr><th>Case</th><th>Scenario</th><th>Owner</th><th>Result</th><th>Evidence</th></tr></thead><tbody>
        {[["UAT-008","Faculty vehicle remains valid after cutoff","Maya Chen","Pass","Trace EVL-4011"],["UAT-009","Aggregator reservation with delayed sync","Jordan Ellis","Blocked","INC-2048"],["UAT-010","Reservation begins before event parking","Jordan Ellis","Blocked","Policy ambiguity"]].map(r=><tr key={r[0]} className={selectedUat===r[0]?"selected":""} onClick={()=>setSelectedUat(selectedUat===r[0]?null:r[0])}><td><code>{r[0]}</code></td><td><b>{r[1]}</b></td><td>{r[2]}</td><td><Status value={r[3]}/></td><td><button className="row-evidence" aria-label={`Open ${r[0]} evidence`} onClick={event=>{event.stopPropagation();setSelectedUat(selectedUat===r[0]?null:r[0])}}>{r[4]}<ChevronRight size={13}/></button></td></tr>)}
      </tbody></table>
      {selectedUat&&<div className="uat-detail"><div><span>Selected UAT evidence</span><b>{selectedUat}</b><p>{selectedUat==="UAT-008"?"Passed against trace EVL-4011. Faculty entitlement remained valid after the cutoff.":"This scenario is blocked and its linked operational evidence needs review."}</p></div>{selectedUat!=="UAT-008"&&<button className="btn secondary" onClick={()=>onModal("blocker")}>Open linked blocker</button>}</div>}
    </section>
  </div>;
}

function AuditLog({location,notify}:{location:string;notify:(s:string)=>void}) {
  const [query,setQuery]=useState(""); const [type,setType]=useState("All events"); const [auditLocation,setAuditLocation]=useState(location); const [expanded,setExpanded]=useState<string|null>("aud-885");
  const [moreOpen,setMoreOpen]=useState(false);const [actor,setActor]=useState("All actors");const [source,setSource]=useState("All sources");
  useEffect(()=>setAuditLocation(location),[location]);
  const visible=auditEvents.filter(e=>(type==="All events"||e.type===type)&&(auditLocation==="All locations"||e.location===auditLocation)&&(actor==="All actors"||e.actor===actor)&&(source==="All sources"||e.source===source)&&`${e.title} ${e.actor} ${e.objectId} ${e.requestId}`.toLowerCase().includes(query.toLowerCase()));
  const exportCsv=()=>{
    const quote=(value:string)=>`"${value.replaceAll('"','""')}"`;
    const rows=[["Time","Title","Actor","Source","Object ID","Type","Location","Detail","Request ID"],...visible.map(event=>[event.time,event.title,event.actor,event.source,event.objectId,event.type,event.location,event.detail,event.requestId])];
    const blob=new Blob([rows.map(row=>row.map(quote).join(",")).join("\n")],{type:"text/csv;charset=utf-8"});
    const url=URL.createObjectURL(blob);const anchor=document.createElement("a");anchor.href=url;anchor.download=`guardrail-audit-${auditLocation.toLowerCase().replaceAll(" ","-")}.csv`;anchor.click();URL.revokeObjectURL(url);
    notify(`Exported ${visible.length} audit events as CSV`);
  };
  return <div><PageHeader eyebrow="Traceability" title="Audit Log" description="A complete, immutable record of operational and compliance decisions." actions={<button className="btn secondary" disabled={visible.length===0} onClick={exportCsv}><ExternalLink size={15}/>Export {visible.length} events</button>}/>
    <div className="scope-feedback"><ParkingCircle size={14}/><span><b>Audit scope synchronized to {location}.</b> Choose “All locations” below to widen this view without changing the global selector.</span></div>
    <section className="panel audit-panel">
      <div className="audit-filters"><label className="audit-search"><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search object, actor, request ID…"/></label>
        <label><span>Location</span><select value={auditLocation} onChange={e=>setAuditLocation(e.target.value)}><option>All locations</option><option>LOT C</option><option>NORTH GARAGE</option><option>HEALTH SCIENCES DECK</option></select></label><label><span>Event type</span><select value={type} onChange={e=>setType(e.target.value)}><option>All events</option><option>Reservation</option><option>Validation</option><option>Entitlement</option><option>Error</option><option>Compliance</option><option>Override</option></select></label>
        <div className="static-filter"><span>Date</span><b>August 7, 2026</b></div><button className={`btn ghost ${moreOpen?"active":""}`} aria-expanded={moreOpen} onClick={()=>setMoreOpen(!moreOpen)}><SlidersHorizontal size={15}/>{moreOpen?"Hide filters":"More filters"}</button>
      </div>
      {moreOpen&&<div className="audit-more-filters"><label><span>Actor</span><select value={actor} onChange={event=>setActor(event.target.value)}><option>All actors</option>{Array.from(new Set(auditEvents.map(event=>event.actor))).map(value=><option key={value}>{value}</option>)}</select></label><label><span>Source</span><select value={source} onChange={event=>setSource(event.target.value)}><option>All sources</option>{Array.from(new Set(auditEvents.map(event=>event.source))).map(value=><option key={value}>{value}</option>)}</select></label><button className="btn ghost" onClick={()=>{setQuery("");setType("All events");setAuditLocation(location);setActor("All actors");setSource("All sources")}}>Reset filters</button></div>}
      <div className="audit-story"><div className="story-head"><span>Trace story</span><b>Reservation SH-208291 → Vehicle V92 8KL</b><small>7 events · 2 services · 1 human action</small></div>
        {visible.map((e,i)=><div className={`audit-event ${expanded===e.id?"expanded":""}`} key={e.id}>
          <div className="audit-rail"><span className={e.type.toLowerCase()}>{e.type==="Error"?<X size={12}/>:e.type==="Override"?<User size={12}/>:<Check size={12}/>}</span>{i<visible.length-1&&<i/>}</div>
          <time>{e.time}</time><button className="audit-summary" aria-expanded={expanded===e.id} onClick={()=>setExpanded(expanded===e.id?null:e.id)}><span><b>{e.title}</b><small>{e.actor} · {e.source}</small></span><code>{e.objectId}</code><ChevronDown size={15}/></button>
          {expanded===e.id&&<div className="audit-detail"><p>{e.detail}</p><dl><div><dt>Actor</dt><dd>{e.actor}</dd></div><div><dt>Source</dt><dd>{e.source}</dd></div><div><dt>Location</dt><dd>{e.location}</dd></div><div><dt>Request ID</dt><dd className="mono">{e.requestId}</dd></div><div><dt>Rule version</dt><dd>Basketball Event v3.2</dd></div></dl>{e.before&&<div className="change-preview"><span><small>Before</small>{e.before}</span><ArrowRight size={15}/><span><small>After</small>{e.after}</span></div>}</div>}
        </div>)}{visible.length===0&&<div className="table-empty"><FileSearch size={20}/><b>No audit events match these filters.</b><span>Clear a filter or search another object ID.</span></div>}
      </div>
    </section>
  </div>;
}

function SettingsPage({ initialSection, role, setRole, environment, setEnvironment, location, setLocation, dense, setDense, integrationNotifications, setIntegrationNotifications, releaseNotifications, setReleaseNotifications, timezone, setTimezone, notify }: {
  initialSection:"workspace"|"notifications"|"access";
  role: Role; setRole:(role:Role)=>void; environment:"Production"|"Sandbox";
  setEnvironment:(value:"Production"|"Sandbox")=>void; location:string; setLocation:(value:string)=>void;
  dense:boolean;setDense:(value:boolean)=>void;integrationNotifications:boolean;setIntegrationNotifications:(value:boolean)=>void;
  releaseNotifications:boolean;setReleaseNotifications:(value:boolean)=>void;timezone:"America/Chicago (CT)"|"UTC";setTimezone:(value:"America/Chicago (CT)"|"UTC")=>void;notify:(s:string)=>void;
}) {
  const [activeSection,setActiveSection]=useState<"workspace"|"notifications"|"access">(initialSection);
  const [saved,setSaved]=useState(false);
  useEffect(()=>{setActiveSection(initialSection);if(initialSection!=="workspace")window.setTimeout(()=>document.getElementById(initialSection)?.scrollIntoView({block:"start"}),0)},[initialSection]);
  const update=<T,>(setter:(value:T)=>void,value:T)=>{setter(value);setSaved(false)};
  const scrollTo=(id:"workspace"|"notifications"|"access")=>{setActiveSection(id);document.getElementById(id)?.scrollIntoView({behavior:"smooth",block:"start"})};
  const save=()=>{
    localStorage.setItem("guardrail-role",role);localStorage.setItem("guardrail-environment",environment);localStorage.setItem("guardrail-location",location);
    localStorage.setItem("guardrail-density",dense?"compact":"comfortable");localStorage.setItem("guardrail-notify-integrations",String(integrationNotifications));
    localStorage.setItem("guardrail-notify-release",String(releaseNotifications));localStorage.setItem("guardrail-timezone",timezone);
    setSaved(true);notify("Workspace preferences saved to this browser");
  };
  return <div className="settings-page">
    <PageHeader eyebrow="Workspace preferences" title="Settings" description="Configure your demo workspace, notifications, and default operational context."
      actions={<button className="btn primary" onClick={save}><Check size={15}/>{saved?"Preferences saved":"Save preferences"}</button>}/>
    <div className="settings-layout">
      <nav className="panel settings-nav" aria-label="Settings sections">
        <button className={activeSection==="workspace"?"active":""} onClick={()=>scrollTo("workspace")}><SlidersHorizontal size={16}/>Workspace</button>
        <button className={activeSection==="notifications"?"active":""} onClick={()=>scrollTo("notifications")}><Bell size={16}/>Notifications</button>
        <button className={activeSection==="access"?"active":""} onClick={()=>scrollTo("access")}><KeyRound size={16}/>Access preview</button>
      </nav>
      <div className="settings-sections">
        <section className="panel settings-section" id="workspace">
          <div className="settings-heading"><div><h2>Workspace defaults</h2><p>These selections persist for the current browser.</p></div><Building2 size={19}/></div>
          <div className="settings-form">
            <label>Default tenant<div className="read-only-field"><b>Lakeview University</b><span>Single modeled tenant</span></div><small>This concept contains one fully modeled tenant.</small></label>
            <label>Default location<select value={location} onChange={e=>update(setLocation,e.target.value)}>{locations.map(l=><option key={l.id}>{l.code}</option>)}</select></label>
            <label>Default environment<select value={environment} onChange={e=>update(setEnvironment,e.target.value as "Production"|"Sandbox")}><option>Production</option><option>Sandbox</option></select><small>Production actions retain human confirmation gates.</small></label>
            <label>Timezone<select value={timezone} onChange={e=>update(setTimezone,e.target.value as "America/Chicago (CT)"|"UTC")}><option>America/Chicago (CT)</option><option>UTC</option></select></label>
          </div>
          <div className="settings-toggle"><div><b>Compact operational density</b><p>Use the information-dense table and timeline layout.</p></div><button role="switch" aria-label="Compact operational density" aria-checked={dense} className={dense?"toggle on":"toggle"} onClick={()=>update(setDense,!dense)}><span/></button></div>
        </section>
        <section className="panel settings-section" id="notifications">
          <div className="settings-heading"><div><h2>Operational notifications</h2><p>Control the demo alerts shown in the app shell.</p></div><Bell size={19}/></div>
          <div className="settings-toggle"><div><b>Integration incidents</b><p>Alert when a connected system degrades or fails.</p></div><button role="switch" aria-label="Integration incident notifications" aria-checked={integrationNotifications} className={integrationNotifications?"toggle on":"toggle"} onClick={()=>update(setIntegrationNotifications,!integrationNotifications)}><span/></button></div>
          <div className="settings-toggle"><div><b>Release gate changes</b><p>Alert when UAT, approval, or rule-quality state changes.</p></div><button role="switch" aria-label="Release gate change notifications" aria-checked={releaseNotifications} className={releaseNotifications?"toggle on":"toggle"} onClick={()=>update(setReleaseNotifications,!releaseNotifications)}><span/></button></div>
        </section>
        <section className="panel settings-section" id="access">
          <div className="settings-heading"><div><h2>Access preview</h2><p>Switch roles to demonstrate permission boundaries.</p></div><Users size={19}/></div>
          <label className="role-setting">Current demo role<select value={role} onChange={e=>update(setRole,e.target.value as Role)}>{Object.keys(rolePermissions).map(r=><option key={r}>{r}</option>)}</select><small>Changing role immediately updates action permissions throughout the product.</small></label>
          <div className="permission-matrix">
            <div><span>Capability</span><b>Current access</b></div>
            {[["Edit policy drafts","edit"],["Run simulations","simulate"],["Manage release approvals","approval"],["Approve temporary entitlement","override"],["Publish production policy","publish"]].map(([label,permission])=><div key={label}><span>{label}</span>{hasPermission(role,permission)?<b className="allowed"><Check size={13}/>Allowed</b>:<b className="restricted"><LockKeyhole size={13}/>Requires another role</b>}</div>)}
          </div>
        </section>
      </div>
    </div>
  </div>;
}

function About() {
  return <div className="about-page"><PageHeader eyebrow="Product concept" title="GLIDE Guardrail" description="Compliance & Integration Operations Studio"/>
    <div className="about-hero panel"><div className="about-mark"><ShieldCheck size={31}/></div><div><span>Independent product exploration</span><h2>A traceable operations layer for parking compliance.</h2><p>Guardrail explores how product, compliance, operations and engineering teams could configure, validate and observe interconnected parking workflows—without obscuring consequential decisions behind automation.</p></div></div>
    <div className="about-grid"><section className="panel"><div className="section-kicker">The problem</div><h3>One parking decision depends on many systems.</h3><p>Parking platforms coordinate permits, payments, reservations, LPR systems and location-specific compliance rules. A failure or ambiguous requirement can create incorrect enforcement, lost revenue or operational work.</p><div className="mini-flow"><span>LPR event</span><ArrowRight size={13}/><span>Entitlement</span><ArrowRight size={13}/><span>Policy</span><ArrowRight size={13}/><span>Decision</span></div></section>
      <section className="panel"><div className="section-kicker">The concept</div><h3>Configure, prove and observe.</h3><p>Guardrail brings policy design, pre-publish simulation, integration reliability, incident investigation and release evidence into one explainable workspace.</p></section></div>
    <section className="panel principles"><div className="section-kicker">Product principles</div><div>{[["Layers3","Configurable by tenant","Reusable profiles adapt to location operations."],["HelpCircle","Explainable by default","Every decision shows the inputs and rules involved."],["Users","Human-controlled automation","AI advises; accountable people approve."],["ShieldCheck","Safe failure states","Uncertain entitlement becomes review—not violation."],["GitBranch","End-to-end traceability","Move from vehicle to audit evidence without losing context."]].map(([icon,title,text],i)=>{const I=[Layers3,HelpCircle,Users,ShieldCheck,GitBranch][i];return <article key={title}><I size={19}/><b>{title}</b><p>{text}</p></article>})}</div></section>
    <div className="disclaimer"><Info size={15}/><span><b>Independent product concept.</b> Not affiliated with or endorsed by Premium Parking or GLIDEPARCS. Built as an independent product exploration.</span></div>
  </div>;
}

type CommandItem={title:string;subtitle:string;page:Page;incident?:boolean;vehicleId?:string;location?:string};

function CommandPalette({ onClose,onGo,onVehicle,onLocation }: { onClose:()=>void; onGo:(p:Page,incident?:boolean)=>void;onVehicle:(event:FeedEvent)=>void;onLocation:(location:string)=>void }) {
  const [query,setQuery]=useState(""); const [selected,setSelected]=useState(0); const input=useRef<HTMLInputElement>(null); const paletteRef=useRef<HTMLDivElement>(null);useFocusTrap(paletteRef,onClose); useEffect(()=>input.current?.focus(),[]);
  const groups:{name:string;items:CommandItem[]}[]=[
    {name:"Vehicles",items:feedEvents.slice(0,6).map(event=>({title:event.vehicle.plate,subtitle:`${event.credential} · ${event.location}`,page:"command",vehicleId:event.id}))},
    {name:"Reservations",items:[{title:"SH-208291",subtitle:"SpotHero · synchronization delayed",page:"integrations",incident:true}]},
    {name:"Incidents",items:[{title:"INC-2048",subtitle:"Entitlement synchronization delays",page:"integrations",incident:true}]},
    {name:"Locations",items:locations.map(item=>({title:item.code,subtitle:`${item.name} · ${item.spaces} spaces`,page:"command",location:item.code}))},
    {name:"Policies",items:[{title:"Basketball Event",subtitle:"Profile v3.2 · Draft · LOT C",page:"policy"}]}
  ];
  const filteredGroups=groups.map(group=>({...group,items:group.items.filter(item=>`${item.title} ${item.subtitle}`.toLowerCase().includes(query.toLowerCase()))})).filter(g=>g.items.length);
  const flat=filteredGroups.flatMap(g=>g.items);
  const openItem=(item:CommandItem)=>{
    if(item.vehicleId){const event=feedEvents.find(candidate=>candidate.id===item.vehicleId);if(event)onVehicle(event);return}
    if(item.location){onLocation(item.location);return}
    onGo(item.page,item.incident);
  };
  return <div className="modal-layer command-layer"><button className="modal-scrim" onClick={onClose} aria-label="Close search"/><div ref={paletteRef} className="command-palette" role="dialog" aria-modal="true" aria-label="Global search" onKeyDown={e=>{if(e.key==="ArrowDown"){e.preventDefault();setSelected(v=>Math.min(v+1,flat.length-1))}if(e.key==="ArrowUp"){e.preventDefault();setSelected(v=>Math.max(v-1,0))}if(e.key==="Enter"&&flat[selected]){e.preventDefault();openItem(flat[selected])}}}>
    <div className="command-input"><Search size={19}/><input ref={input} value={query} onChange={e=>{setQuery(e.target.value);setSelected(0)}} placeholder="Search vehicle, reservation, incident, location…"/><kbd>ESC</kbd></div>
    <div className="command-results">{filteredGroups.map(group=><div className="command-group" key={group.name}><span>{group.name}</span>{group.items.map(item=>{const index=flat.indexOf(item);return <button key={`${group.name}-${item.title}`} className={index===selected?"keyboard-selected":""} onMouseEnter={()=>setSelected(index)} onClick={()=>openItem(item)}><span className="result-icon">{group.name==="Vehicles"?<ParkingCircle size={16}/>:group.name==="Incidents"?<AlertTriangle size={16}/>:group.name==="Policies"?<SlidersHorizontal size={16}/>:<Box size={16}/>}</span><span><b>{item.title}</b><small>{item.subtitle}</small></span><ArrowRight size={14}/></button>})}</div>)}{flat.length===0&&<div className="command-empty"><Search size={22}/><b>No vehicles, policies, reservations, incidents, or locations found.</b><span>Check the ID or try a broader search.</span></div>}</div>
    <div className="command-footer"><span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span><span><kbd>↵</kbd> Open</span><span>Searches tenant-wide operational records</span></div>
  </div></div>;
}

function ApprovalModal({onClose,notify,onRequest}:{onClose:()=>void;notify:(s:string)=>void;onRequest:()=>void}) {
  return <Modal title="Request Operations approval" subtitle="Basketball Event Rules v3.2" onClose={onClose}><div className="approval-request">
    <div className="reviewer-card"><div className="avatar">JE</div><div><span>Reviewer</span><b>Jordan Ellis</b><small>Site Administrator · Lakeview University</small></div><CheckCircle2 size={17}/></div>
    <label className="field-label">Message<textarea rows={4} defaultValue="Please review the two remaining UAT scenarios and the active enforcement hold before approving the August 15 release."/></label>
    <div className="warning-box"><AlertTriangle size={16}/><p>Requesting approval does not bypass blocked release gates.</p></div></div>
    <div className="modal-footer"><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn primary" onClick={()=>{onRequest();notify("Approval request sent to Jordan Ellis");onClose();}}>Send request</button></div></Modal>;
}
function BlockerModal({onClose}:{onClose:()=>void}) {
  return <Modal title="Release blocker" subtitle="UAT-009 · Aggregator reservation with delayed sync" onClose={onClose}><div className="blocker-detail"><Status value="Blocked"/><h3>SpotHero entitlement is not available to the compliance engine.</h3><p>The expected fail-safe behavior is working: the vehicle remains in Review Required and enforcement is held. Operations approval is blocked until the integration incident is resolved or a documented contingency is accepted.</p><dl><div><dt>Related incident</dt><dd>INC-2048</dd></div><div><dt>Policy rule</dt><dd>R-112</dd></div><div><dt>Evaluation</dt><dd>EVL-4107</dd></div><div><dt>Owner</dt><dd>Jordan Ellis</dd></div></dl></div><div className="modal-footer"><button className="btn secondary" onClick={onClose}>Close</button></div></Modal>;
}
function ConfirmationModal({onClose,notify,onConfirm}:{onClose:()=>void;notify:(s:string)=>void;onConfirm:()=>void}) {
  const [note,setNote]=useState("");
  const valid=note.trim().length>=8;
  return <Modal title="Confirm consequential action" subtitle="Human approval required" onClose={onClose}><div className="confirmation"><div className="confirm-icon"><ShieldCheck size={22}/></div><h3>Temporarily honor externally confirmed reservations?</h3><p>This creates a time-bound entitlement for the affected reservation and records your identity, reason and source evidence in the audit log.</p><label className="field-label">Reason<select><option>External reservation evidence verified</option><option>Incident contingency approved</option></select></label><label className="field-label">Operator note<textarea rows={3} value={note} onChange={event=>setNote(event.target.value)} placeholder="Add context for the audit record…"/><small>Required · minimum 8 characters</small></label></div><div className="modal-footer"><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn danger" disabled={!valid} onClick={()=>{onConfirm();notify("Action recorded and queued for compliance approval");onClose();}}>Confirm and record</button></div></Modal>;
}

function ActionConfirmModal({kind,onClose,notify,onConfirm}:{kind:"retry"|"escalate"|"publish";onClose:()=>void;notify:(s:string)=>void;onConfirm?:()=>void}) {
  const [note,setNote]=useState("");
  if(kind==="publish") return <Modal title="Production publish blocked" subtitle="Basketball Event v3.2" onClose={onClose}><div className="blocker-detail"><Status value="Blocked"/><h3>This profile cannot be published safely.</h3><p>Guardrail found one incomplete policy-quality check, two UAT blockers, and an active SpotHero incident affecting the rule’s external entitlement path.</p><dl><div><dt>Policy quality</dt><dd>11 / 12 checks complete</dd></div><div><dt>UAT</dt><dd>8 / 10 passed</dd></div><div><dt>Integration</dt><dd>INC-2048 active</dd></div></dl><div className="warning-box"><LockKeyhole size={15}/><p>Production publishing remains locked until all blocking gates pass. This attempt is recorded in the audit log.</p></div></div><div className="modal-footer"><button className="btn primary" onClick={()=>{notify("Publish attempt recorded · profile remains blocked");onClose();}}>Acknowledge blockers</button></div></Modal>;
  const isRetry=kind==="retry";
  const valid=note.trim().length>=8;
  return <Modal title={isRetry?"Confirm synchronization retry":"Escalate incident"} subtitle={isRetry?"Reservation SH-208291 · Entitlement Service":"INC-2048 · SEV-2"} onClose={onClose}><div className="confirmation"><div className="confirm-icon">{isRetry?<RefreshCw size={22}/>:<AlertTriangle size={22}/>}</div><h3>{isRetry?"Re-submit the failed entitlement?":"Notify the incident commander?"}</h3><p>{isRetry?"This creates retry attempt 3 of 3. The vehicle remains Review Required and enforcement stays held while the request is unresolved.":"This raises the incident to the on-call engineering lead and records the escalation reason in the audit trail."}</p><label className="field-label">Reason<div className="read-only-field"><b>{isRetry?"Operator-authorized retry after external confirmation":"Customer-impact risk · active vehicle entries"}</b><span>Recorded with this action</span></div></label><label className="field-label">Operator note<textarea rows={3} value={note} onChange={event=>setNote(event.target.value)} placeholder="Add context for the audit record…"/><small>Required · minimum 8 characters</small></label></div><div className="modal-footer"><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn danger" disabled={!valid} onClick={()=>{onConfirm?.();notify(isRetry?"Retry queued · enforcement hold remains active":"Incident escalation sent to on-call lead");onClose();}}>{isRetry?"Confirm retry":"Escalate incident"}</button></div></Modal>;
}

function Modal({ title, subtitle, onClose, wide=false, children }: {title:string;subtitle?:string;onClose:()=>void;wide?:boolean;children:React.ReactNode}) {
  const modalRef=useRef<HTMLElement>(null);
  useFocusTrap(modalRef,onClose);
  return <div className="modal-layer"><button className="modal-scrim" aria-label="Close dialog" onClick={onClose}/><section ref={modalRef} className={`modal ${wide?"wide":""}`} role="dialog" aria-modal="true" aria-labelledby="modal-title"><header><div><h2 id="modal-title">{title}</h2>{subtitle&&<p>{subtitle}</p>}</div><button className="icon-btn" aria-label="Close" onClick={onClose} autoFocus><X size={18}/></button></header><div className="modal-body">{children}</div></section></div>;
}

function useFocusTrap(ref: React.RefObject<HTMLElement | null>, onClose:()=>void) {
  useEffect(()=>{
    const previous=document.activeElement as HTMLElement|null;
    const root=ref.current;
    if(!root)return;
    const focusable=()=>Array.from(root.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'));
    focusable()[0]?.focus();
    const handle=(event:KeyboardEvent)=>{
      if(event.key==="Escape"){event.preventDefault();event.stopPropagation();onClose();return}
      if(event.key!=="Tab")return;
      const items=focusable(); if(items.length===0)return;
      const first=items[0],last=items[items.length-1];
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
    };
    document.addEventListener("keydown",handle);
    return()=>{document.removeEventListener("keydown",handle);previous?.focus()};
  },[ref,onClose]);
}
