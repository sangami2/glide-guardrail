"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertTriangle, ArrowDown, ArrowRight, ArrowUpRight, BadgeCheck, BellRing, BookOpen,
  Check, CheckCircle2, ChevronRight, CircleDot, Clock3, Code2, Database, ExternalLink,
  FileSearch, GitBranch, HelpCircle, Linkedin, LockKeyhole, Mail, Menu, Network, ParkingCircle,
  Play, Radio, Search, ShieldCheck, SlidersHorizontal, TestTube2, Users, X
} from "lucide-react";

const contact = {
  name: "Akash Sangami",
  linkedin: "https://www.linkedin.com/in/akashsangami",
  email: "akashsangami@gmail.com"
};

function PublicNav() {
  const [open,setOpen]=useState(false);
  return <header className="public-nav">
    <Link className="public-brand" href="/"><span><ShieldCheck size={18}/></span><b>GLIDE Guardrail</b></Link>
    <nav id="public-navigation" className={open?"public-links open":"public-links"} aria-label="Public navigation">
      <Link href="/#product" onClick={()=>setOpen(false)}>Product</Link>
      <Link href="/#how-it-works" onClick={()=>setOpen(false)}>How it works</Link>
      <Link href="/#principles" onClick={()=>setOpen(false)}>Principles</Link>
      <Link href="/case-study" onClick={()=>setOpen(false)}>Case study</Link>
      <div className="mobile-contact"><a href={`mailto:${contact.email}`}><Mail size={15}/>Email</a><a href={contact.linkedin} target="_blank" rel="noreferrer"><Linkedin size={15}/>LinkedIn</a></div>
    </nav>
    <div className="public-actions">
      <span className="public-owner"><strong>Akash Sangami</strong><a href={`mailto:${contact.email}`}>{contact.email}</a></span>
      <div className="header-contact" aria-label="Creator contact links">
        <a href={contact.linkedin} target="_blank" rel="noreferrer" aria-label="Akash Sangami on LinkedIn" title="LinkedIn"><Linkedin size={15}/></a>
      </div>
      <Link className="public-cta" href="/app">Open live product <ArrowRight size={14}/></Link>
    </div>
    <button className="public-menu" onClick={()=>setOpen(!open)} aria-label={open?"Close menu":"Open menu"} aria-expanded={open} aria-controls="public-navigation">{open?<X/>:<Menu/>}</button>
  </header>;
}

function PublicFooter() {
  return <footer className="public-footer">
    <div><span className="public-brand"><span><ShieldCheck size={17}/></span><b>GLIDE Guardrail</b></span><p>Independent product exploration by {contact.name}.</p></div>
    <div className="footer-links"><Link href="/app">Live product</Link><Link href="/case-study">Case study</Link><Link href="/about">About</Link><a href={contact.linkedin} target="_blank" rel="noreferrer"><Linkedin size={14}/>LinkedIn</a><a href={`mailto:${contact.email}`}><Mail size={14}/>{contact.email}</a></div>
    <p className="footer-disclaimer">Not affiliated with or endorsed by Premium Parking or GLIDEPARCS. No proprietary systems, data, or designs were used.</p>
  </footer>;
}

const previewEvents = [
  { plate:"V92 8KL", meta:"SpotHero reservation", state:"Review required", reason:"External confirmation exists; internal entitlement missing.", tone:"review" },
  { plate:"ABC 1234", meta:"Student permit", state:"Compliant", reason:"Permit active before the 4:30 PM relocation cutoff.", tone:"healthy" },
  { plate:"PARK 77", meta:"Student permit", state:"Violation", reason:"15-minute event relocation grace expired.", tone:"danger" }
];

export function LandingPage() {
  const [preview,setPreview]=useState(0);
  return <div className="public-site">
    <PublicNav/>
    <main>
      <section className="landing-hero" id="product">
        <div className="hero-copy">
          <div className="public-eyebrow"><span/>Parking compliance, without the black box</div>
          <h1>Know why every vehicle<br/>was cleared, held, or flagged.</h1>
          <p>GLIDE Guardrail is an independent product concept exploring how parking operators could configure compliance policies, validate them before release, and trace decisions across permits, reservations, LPR systems, and external integrations.</p>
          <div className="hero-actions"><Link className="public-button primary" href="/app">Open live product <ArrowRight size={16}/></Link><Link className="public-button text" href="/case-study">Read the case study <ChevronRight size={15}/></Link></div>
          <div className="hero-note"><ShieldCheck size={15}/><span><b>Fail-safe by design.</b> Unresolved external state is reviewed—not automatically enforced.</span></div>
        </div>
        <HeroComposition/>
      </section>

      <section className="public-section operating-reality" id="how-it-works">
        <div className="section-intro"><div className="public-eyebrow"><span/>The operating reality</div><h2>One parking decision can depend on five different systems.</h2><p>A simple-looking status is the result of identity, entitlement, policy, time, and integration state agreeing.</p></div>
        <div className="public-system-flow">
          {[["01",Radio,"Vehicle observed","Fixed LPR · LOT C"],["02",Search,"Identity resolved","Plate + location"],["03",Database,"Entitlement checked","Permit · payment · reservation"],["04",SlidersHorizontal,"Policy evaluated","Event + location + time"],["05",ShieldCheck,"Decision produced","Clear · review · violation"]].map(([n,Icon,title,text],i)=><article key={String(title)}><span>{n as string}</span><div className="flow-icon"><Icon size={19}/></div><h3>{title as string}</h3><p>{text as string}</p>{i<4&&<ArrowRight className="flow-arrow" size={16}/>}</article>)}
        </div>
      </section>

      <section className="failure-section">
        <div className="failure-copy"><div className="public-eyebrow light"><span/>The failure mode</div><h2>A valid reservation should not become a bad citation because two systems stopped talking.</h2><p>Guardrail treats uncertainty as something to investigate, not automatically punish.</p><Link href="/case-study#review-required">Why “Review Required” exists <ArrowRight size={15}/></Link></div>
        <div className="failure-equation">
          <div><small>External reservation</small><b>CONFIRMED</b><span>SH-208291 · SpotHero</span></div><span className="equation-link healthy"><Check size={14}/></span>
          <div><small>Internal entitlement</small><b>MISSING</b><span>Synchronization timeout</span></div><span className="equation-link warning"><AlertTriangle size={14}/></span>
          <div><small>Correct outcome</small><b>REVIEW REQUIRED</b><span><LockKeyhole size={13}/>Enforcement held</span></div>
        </div>
      </section>

      <section className="capabilities public-section">
        <div className="section-intro narrow"><div className="public-eyebrow"><span/>Three connected workflows</div><h2>From policy text to a decision operations can defend.</h2></div>
        <EditorialCapability number="01" label="Define" title="Turn operational policy into rules people can actually inspect." href="/app/policies" link="Explore Policy Studio" visual={<PolicyVisual/>}/>
        <EditorialCapability reverse number="02" label="Test" title="See the decision before it reaches the parking lot." href="/app/simulator" link="Run a simulation" visual={<SimulatorVisual/>}/>
        <EditorialCapability number="03" label="Trace" title="Follow a failure across the entire decision chain." href="/app/integrations/incident" link="Investigate an incident" visual={<TraceVisual/>}/>
      </section>

      <section className="principles-section public-section" id="principles">
        <div className="section-intro"><div className="public-eyebrow"><span/>Product principles</div><h2>Automation with somewhere to point when it is wrong.</h2></div>
        <div className="principle-grid">
          <article className="large"><span>01</span><HelpCircle/><h3>Explainable by default</h3><p>Every decision links back to the vehicle, entitlement evidence, policy version, rule, and evaluation time that produced it.</p></article>
          <article><span>02</span><Users/><h3>Human controlled</h3><p>AI identifies ambiguity. Accountable people set policy and approve consequential actions.</p></article>
          <article><span>03</span><ShieldCheck/><h3>Fail safe</h3><p>Uncertain external state becomes Review Required—not an automatic violation.</p></article>
          <article className="wide"><span>04</span><GitBranch/><h3>Configurable</h3><p>Policies vary by tenant, site, time, and event without creating separate products or hidden logic.</p></article>
        </div>
      </section>

      <section className="live-preview public-section">
        <div className="section-intro split"><div><div className="public-eyebrow"><span/>Live operations preview</div><h2>See the status. Then see why.</h2></div><Link className="public-button outline" href="/app">Open Command Center <ArrowRight size={15}/></Link></div>
        <div className="preview-window">
          <div className="preview-nav"><div><ShieldCheck size={15}/><b>GLIDE Guardrail</b></div><span>Lakeview University</span><span className="preview-live"><CircleDot size={12}/>Live</span></div>
          <div className="preview-body">
            <div className="preview-list"><div className="preview-list-head"><span>Live compliance feed</span><small>Select an evaluation</small></div>{previewEvents.map((item,i)=><button key={item.plate} className={preview===i?"selected":""} onClick={()=>setPreview(i)}><span className="mini-plate">IL&nbsp; {item.plate}</span><span><b>{item.meta}</b><small>LOT C · 12:{41-i}:52 PM</small></span><em className={item.tone}>{item.state}</em><ChevronRight size={15}/></button>)}</div>
            <div className="preview-detail"><div className="preview-detail-top"><span>Decision explanation</span><em className={previewEvents[preview].tone}>{previewEvents[preview].state}</em></div><h3>{previewEvents[preview].plate}</h3><p>{previewEvents[preview].reason}</p><div className="mini-trace">{["Vehicle observed","Entitlement resolved","Policy evaluated","Decision recorded"].map((x,i)=><div key={x}><span>{i+1}</span><b>{x}</b>{i<3&&<i/>}</div>)}</div><Link href="/app">Inspect full trace <ArrowRight size={14}/></Link></div>
          </div>
        </div>
      </section>

      <section className="public-final-cta">
        <div><div className="public-eyebrow light"><span/>Explore the concept</div><h2>From policy text to an explainable parking decision.</h2></div>
        <div className="final-actions"><Link className="public-button white" href="/app">Open live product <ArrowRight size={16}/></Link><Link className="public-button dark-text" href="/case-study">Read full case study</Link></div>
        <p>Independent product exploration by {contact.name}.</p>
      </section>
    </main>
    <PublicFooter/>
  </div>;
}

function HeroComposition() {
  return <div className="hero-composition" aria-label="Vehicle to compliance decision product visualization">
    <div className="hero-grid-lines"/>
    <div className="hero-event card-piece"><span className="piece-label"><Radio size={12}/>Vehicle observed</span><div className="hero-plate"><small>IL</small>V92 8KL</div><p>LOT C · 12:41:52 PM</p></div>
    <div className="hero-entitlement card-piece"><span className="piece-label"><Database size={12}/>Entitlement</span><b>External confirmed</b><p>Internal synchronization missing</p><span className="hold-line"><AlertTriangle size={12}/>Unresolved</span></div>
    <div className="hero-policy card-piece"><span className="piece-label"><SlidersHorizontal size={12}/>Policy rule R-112</span><b>Reservation valid during window</b><p>Hold enforcement if internal state is unresolved.</p></div>
    <div className="hero-decision card-piece"><span className="piece-label"><ShieldCheck size={12}/>Compliance decision</span><strong>REVIEW REQUIRED</strong><p><LockKeyhole size={12}/>Enforcement held</p></div>
    <svg className="hero-paths" viewBox="0 0 560 520" aria-hidden="true"><path d="M150 125 C240 125 215 208 305 208"/><path d="M405 245 C405 315 330 300 330 365"/><path d="M180 390 C245 390 230 405 286 405"/></svg>
  </div>;
}

function EditorialCapability({number,label,title,href,link,visual,reverse=false}:{number:string;label:string;title:string;href:string;link:string;visual:React.ReactNode;reverse?:boolean}) {
  return <article className={reverse?"editorial-capability reverse":"editorial-capability"}><div className="capability-copy"><span>{number} / {label}</span><h3>{title}</h3><p>{label==="Define"?"Structure location, credential, timing, grace, and decision behavior without burying policy in code.":label==="Test"?"Run representative vehicle and integration scenarios against staged rules before operators depend on them.":"Move from reservation payload to timeout, compliance hold, defect context, and audit evidence without losing the thread."}</p><Link href={href}>{link} <ArrowRight size={15}/></Link></div><div className="capability-visual">{visual}</div></article>;
}

function PolicyVisual(){return <div className="policy-demo"><header><span>Basketball Event</span><b>v3.2 · Draft</b></header><div><small>WHEN</small><p>Location <b>LOT C</b> · Event <b>Basketball</b></p></div><div><small>IF</small><p>Credential <b>Student Permit</b></p></div><div className="invalid"><small>THEN</small><p>Entitlement <b>INVALID</b></p></div><div><small>GRACE</small><p><b>15 minutes</b> from relocation cutoff</p></div><div className="decision"><small>AFTER GRACE</small><p>Compliance decision <b>VIOLATION</b></p></div></div>}
function SimulatorVisual(){return <div className="sim-demo"><header><span>Evaluation trace</span><code>EVL-4107</code></header>{[["01","Vehicle matched","V92 8KL"],["02","Policy loaded","Basketball v3.2"],["03","Entitlement lookup","Missing internally"],["04","Safe decision","Review Required"]].map(([n,t,d],i)=><div key={n} className={i===2?"warning":""}><span>{n}</span><p><b>{t}</b><small>{d}</small></p>{i===2?<AlertTriangle size={14}/>:<Check size={14}/>}</div>)}</div>}
function TraceVisual(){return <div className="trace-demo"><header><span>INC-2048 · SEV-2</span><b>SpotHero degraded</b></header><div className="trace-route"><span className="ok">Reservation received</span><ChevronRight/><span className="ok">Validated</span><ChevronRight/><span className="fail">Entitlement timeout</span></div><div className="trace-impact"><AlertTriangle/><p><b>8 unresolved reservations</b><span>Enforcement holds active</span></p></div><footer><code>HTTP 504 · 5,002 ms</code><span>2 retries failed</span></footer></div>}

export function CaseStudyPage() {
  return <div className="public-site case-study">
    <PublicNav/><main>
      <section className="case-hero"><div className="public-eyebrow"><span/>Product case study</div><h1>Designing a safer operating layer for parking compliance.</h1><p>GLIDE Guardrail explores a product problem at the intersection of policy configuration, third-party integrations, compliance decisions, and operational traceability.</p><div className="case-meta">{[["Role","Product Strategy / UX / Prototype"],["Product type","B2B SaaS / Operations"],["Focus","Compliance + Integrations"],["Prototype","Functional"]].map(([k,v])=><div key={k}><span>{k}</span><b>{v}</b></div>)}</div><Link className="public-button primary" href="/app">Open live product <ArrowRight size={15}/></Link></section>
      <CaseSection number="01" eyebrow="The problem" title="Parking compliance is a distributed systems problem disguised as a simple yes/no decision."><div className="case-two-col"><p className="case-lead">A vehicle’s status may depend on LPR observation, a permit system, payment session, aggregator reservation, location policy, event override, grace period, and current integration health.</p><div className="question-stack">{["What happened?","Which system failed?","What policy applied?","Was enforcement safe?","Who changed the outcome?"].map(q=><span key={q}><HelpCircle size={14}/>{q}</span>)}</div></div></CaseSection>
      <CaseSection number="02" eyebrow="Target users" title="Four teams, one shared decision chain."><div className="jobs-grid">{[["Product Manager","Can engineering build and test this rule without three follow-up meetings?"],["Compliance Operations","Why was this vehicle flagged, and is enforcement safe?"],["Integration / Engineering","Where did the entitlement pipeline fail?"],["Site Administrator","Can I configure an event rule without asking for custom code?"]].map(([r,q],i)=><article key={r}><span>0{i+1}</span><h3>{r}</h3><p>“{q}”</p></article>)}</div></CaseSection>
      <CaseSection number="03" eyebrow="Product thesis" title="Make policy executable, uncertainty visible, and every decision traceable."><div className="bets">{[["01","Structured policy","beats prose-only requirements."],["02","Simulation","catches operational failures before release."],["03","Integration uncertainty","should block enforcement—not become non-compliance."]].map(([n,a,b])=><div key={n}><span>{n}</span><p><b>{a}</b> {b}</p></div>)}</div></CaseSection>
      <CaseSection number="04" eyebrow="Key workflow" title="Humans remain responsible at every consequential boundary."><div className="case-workflow">{["Policy text","Policy extraction","Human review","Structured rule","Simulation","UAT","Publish","Live evaluation","Audit trail"].map((s,i)=><div key={s} className={["Human review","Publish"].includes(s)?"human":""}><span>{String(i+1).padStart(2,"0")}</span><b>{s}</b>{["Human review","Publish"].includes(s)&&<small><Users size={12}/>Human decision</small>}{i<8&&<ArrowDown size={14}/>}</div>)}</div></CaseSection>
      <section className="review-decision" id="review-required"><div className="public-eyebrow light"><span/>Important product decision</div><h2>Why “Review Required” exists.</h2><div className="review-comparison"><div><span>SpotHero says</span><b>Reservation valid</b></div><div><span>Internal entitlement says</span><b>Missing</b></div><div className="bad"><span>Bad system behavior</span><b>Violation</b></div><div className="good"><span>Guardrail behavior</span><b>Review Required</b><small><LockKeyhole size={13}/>Enforcement held</small></div></div><p>Absence of synchronized data is not equivalent to proof of non-compliance. The system protects the parker while giving operations a measurable state to investigate.</p></section>
      <CaseSection number="05" eyebrow="Role of AI" title="AI finds ambiguity. Humans set policy."><div className="ai-boundary"><div><h3><CheckCircle2/>AI can</h3>{["Extract candidate rules","Identify missing conditions","Detect conflicting requirements","Summarize incidents","Recommend investigation steps"].map(x=><p key={x}>{x}</p>)}</div><div><h3><LockKeyhole/>AI cannot</h3>{["Publish policies","Create violations","Silently override compliance","Resolve consequential incidents without approval"].map(x=><p key={x}>{x}</p>)}</div></div></CaseSection>
      <CaseSection number="06" eyebrow="Information architecture" title="The product follows the work—not the system diagram."><div className="ia-map">{[["Operations","Command Center"],["Policy","Policy Studio · Simulator"],["Reliability","Integrations"],["Delivery","Release Readiness"],["Traceability","Audit Log"]].map(([a,b])=><div key={a}><span>{a}</span><b>{b}</b></div>)}</div><p className="case-note">Configuration, validation, live operations, delivery governance, and evidence are separated so each workspace has one operational purpose—while stable IDs preserve the thread between them.</p></CaseSection>
      <CaseSection number="07" eyebrow="Proposed success metrics" title="Measure safety and operating quality—not dashboard activity."><div className="metrics-list">{[["Requirement quality","Engineering clarification cycles per feature"],["Release quality","Compliance defects escaping UAT"],["Integration reliability","Entitlement synchronization success rate"],["Operations","Median time to resolve ambiguous states"],["Safety","Incorrect enforcement caused by unresolved external state"],["Adoption","Policies validated through simulation before release"]].map(([a,b])=><div key={a}><span>{a}</span><b>{b}</b></div>)}</div></CaseSection>
      <CaseSection number="08" eyebrow="Tradeoffs" title="The prototype is opinionated about what it does not automate."><div className="tradeoffs">{[["Structured rules over free-form AI","Policy needs predictable evaluation, versioning, and review."],["Operational density over spacious dashboards","Operators need comparison and context without excessive navigation."],["No automatic enforcement override","Consequential decisions require authorization and evidence."],["Deterministic mock data","The concept is reliable to demonstrate without pretending live Premium APIs exist."],["Explicit tenant configuration","Different sites need reusable configuration—not separate products."]].map(([a,b])=><div key={a}><h3>{a}</h3><p>{b}</p></div>)}</div></CaseSection>
      <CaseSection number="09" eyebrow="What I would validate next" title="The prototype is a hypothesis, not proof."><ol className="validate-list">{["Actual operator policy-authoring workflow","Most common integration failure modes","Current UAT and approval process","Governance for enforcement overrides","Actions that require audit evidence","Latency tolerance for reservation synchronization","Appropriate tenant and location RBAC"].map(x=><li key={x}>{x}</li>)}</ol></CaseSection>
      <section className="case-close"><h2>Explore the working product.</h2><p>The prototype connects policy configuration, simulation, incident investigation, release governance, and audit evidence around one coherent operating story.</p><div><Link className="public-button white" href="/app">Open live product <ArrowRight size={15}/></Link><a href={contact.linkedin} target="_blank" rel="noreferrer" className="public-button dark-text">Connect on LinkedIn <Linkedin size={15}/></a></div></section>
      <div className="case-disclaimer"><ShieldCheck size={17}/><p><b>Independent concept.</b> Created using publicly available information and general parking-operations principles. No proprietary Premium Parking systems, APIs, workflows, data, or internal designs were used.</p></div>
    </main><PublicFooter/>
  </div>;
}

function CaseSection({number,eyebrow,title,children}:{number:string;eyebrow:string;title:string;children:React.ReactNode}) {
  return <section className="case-section"><aside><span>{number}</span><p>{eyebrow}</p></aside><div><h2>{title}</h2>{children}</div></section>;
}

export function PublicAboutPage() {
  return <div className="public-site about-public"><PublicNav/><main>
    <section className="about-public-hero"><div><div className="public-eyebrow"><span/>About the project</div><h1>A product exploration in operational trust.</h1><p>GLIDE Guardrail asks a focused question: how might parking product, compliance, operations, and engineering teams share one explainable view of policy and system behavior?</p></div><div className="about-contact"><span>Created by</span><h2>{contact.name}</h2><p>Product strategy · Enterprise UX · Functional prototype</p><a href={contact.linkedin} target="_blank" rel="noreferrer"><Linkedin size={16}/>LinkedIn <ArrowUpRight size={14}/></a><a href={`mailto:${contact.email}`}><Mail size={16}/>{contact.email}</a></div></section>
    <section className="about-public-grid"><article><span>01</span><h2>The concept</h2><p>A configuration and operations layer for translating parking policy into structured rules, validating decisions before release, observing integration health, and preserving audit evidence.</p></article><article><span>02</span><h2>The product stance</h2><p>Unknown state is not non-compliance. AI can assist interpretation but cannot publish policy, punish a parker, or resolve a consequential incident without an accountable human.</p></article><article><span>03</span><h2>The prototype</h2><p>A deterministic Next.js application with one coherent fictional tenant, typed domain data, role-aware actions, responsive workflows, and no external parking APIs.</p></article></section>
    <section className="about-disclaimer"><ShieldCheck size={24}/><div><h2>Independent by design.</h2><p>This concept was created using publicly available information and general parking-operations principles. It is not affiliated with or endorsed by Premium Parking or GLIDEPARCS. No proprietary systems, APIs, workflows, data, logos, or internal designs were used.</p></div></section>
    <section className="about-next"><h2>See the thinking—and the product.</h2><div><Link className="public-button primary" href="/app">Open live product <ArrowRight size={15}/></Link><Link className="public-button outline" href="/case-study">Read case study</Link></div></section>
  </main><PublicFooter/></div>;
}
