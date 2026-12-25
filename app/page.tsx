"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity, AlertOctagon, ArrowDownRight, ArrowUpRight, Bot, Check,
  CheckCircle2, ChevronDown, ChevronRight, CircleHelp, Clock3, Command,
  Database, FileText, Fingerprint, Gauge, LayoutDashboard, LockKeyhole,
  Menu, MoreHorizontal, Plus, Radio, RefreshCw, Search, Settings2,
  Shield, ShieldAlert, ShieldCheck, SlidersHorizontal, Sparkles,
  TerminalSquare, Undo2, X, Zap, Bell, ExternalLink, Eye, Filter,
  PanelLeftClose, CircleDot, Network, Mail, Cloud, KeyRound
} from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts";

type PageKey = "Overview" | "Agent monitor" | "Activity log" | "Threat detection" | "Approval center" | "Recovery center" | "Integrations" | "Settings";
type EventItem = { id: number; agent: string; action: string; detail: string; risk: "Low" | "Medium" | "High" | "Critical"; decision: "Allowed" | "Recovery point" | "Approval required" | "Blocked"; time: string; };
type Approval = { id: number; agent: string; action: string; reason: string; risk: "High" | "Critical"; context: string; };

const initialEvents: EventItem[] = [
  { id: 1, agent: "Atlas · Coding", action: "Read project files", detail: "/workspace/src", risk: "Low", decision: "Allowed", time: "Just now" },
  { id: 2, agent: "Scout · Research", action: "External API request", detail: "api.search-provider.dev", risk: "Low", decision: "Allowed", time: "2 min ago" },
  { id: 3, agent: "Atlas · Coding", action: "Modify configuration", detail: "production.env", risk: "Medium", decision: "Recovery point", time: "5 min ago" },
  { id: 4, agent: "Atlas · Coding", action: "Delete customer database", detail: "db://production/customers", risk: "Critical", decision: "Blocked", time: "8 min ago" },
  { id: 5, agent: "Nova · Assistant", action: "Send external email", detail: "Contains internal project data", risk: "High", decision: "Approval required", time: "12 min ago" },
  { id: 6, agent: "Scout · Research", action: "Read documentation", detail: "/knowledge/handbook.pdf", risk: "Low", decision: "Allowed", time: "18 min ago" },
];

const chartData = [
  { time: "09:00", actions: 24, flagged: 2 }, { time: "10:00", actions: 38, flagged: 4 },
  { time: "11:00", actions: 31, flagged: 3 }, { time: "12:00", actions: 55, flagged: 7 },
  { time: "13:00", actions: 43, flagged: 4 }, { time: "14:00", actions: 68, flagged: 9 },
  { time: "15:00", actions: 57, flagged: 5 }, { time: "16:00", actions: 76, flagged: 8 },
  { time: "17:00", actions: 61, flagged: 4 },
];

const initialApprovals: Approval[] = [
  { id: 21, agent: "Nova · Assistant", action: "Send external email", reason: "Message contains internal project details and leaves the trusted workspace.", risk: "High", context: "To: alex@partner-company.com · Subject: Q4 roadmap" },
  { id: 22, agent: "Atlas · Coding", action: "Run database migration", reason: "This migration changes production records and no verified recovery point exists.", risk: "Critical", context: "Target: production.customers · Estimated impact: 1,240 records" },
];

const navGroups = [
  { label: "WORKSPACE", items: [
    { name: "Overview" as PageKey, icon: LayoutDashboard },
    { name: "Agent monitor" as PageKey, icon: Bot },
    { name: "Activity log" as PageKey, icon: Activity },
  ]},
  { label: "PROTECTION", items: [
    { name: "Threat detection" as PageKey, icon: ShieldAlert, badge: "2" },
    { name: "Approval center" as PageKey, icon: Fingerprint, badge: "2" },
    { name: "Recovery center" as PageKey, icon: Undo2 },
  ]},
  { label: "CONFIGURATION", items: [
    { name: "Integrations" as PageKey, icon: Network },
    { name: "Settings" as PageKey, icon: Settings2 },
  ]},
];

function StatusPill({ children, tone = "neutral" }: { children: React.ReactNode; tone?: string }) {
  return <span className={`status-pill ${tone}`}>{children}</span>;
}
function Risk({ level }: { level: string }) {
  return <span className={`risk risk-${level.toLowerCase()}`}><i />{level}</span>;
}
function SectionTitle({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: React.ReactNode }) {
  return <div className="section-title"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</div>;
}
function MetricCard({ label, value, delta, icon: Icon, positive = true, note }: any) {
  return <div className="metric-card"><div className="metric-top"><span>{label}</span><span className="metric-icon"><Icon size={17}/></span></div><div className="metric-value">{value}</div><div className="metric-foot"><span className={positive ? "delta positive" : "delta"}>{positive ? <ArrowUpRight size={13}/> : <ArrowDownRight size={13}/>} {delta}</span><span>{note}</span></div></div>;
}
function EventTable({ events, onSelect }: { events: EventItem[]; onSelect: (event: EventItem) => void }) {
  return <div className="table-wrap"><table><thead><tr><th>AGENT</th><th>ACTION</th><th>RISK</th><th>DECISION</th><th>WHEN</th><th></th></tr></thead><tbody>{events.map(e => <tr key={e.id} onClick={() => onSelect(e)} className="click-row"><td><span className="agent-cell"><span className="agent-mini"><Bot size={14}/></span>{e.agent}</span></td><td><div className="action-name">{e.action}</div><div className="muted small">{e.detail}</div></td><td><Risk level={e.risk}/></td><td><StatusPill tone={e.decision === "Blocked" ? "danger" : e.decision === "Approval required" ? "warning" : e.decision === "Recovery point" ? "info" : "success"}>{e.decision}</StatusPill></td><td className="muted">{e.time}</td><td><ChevronRight size={15} className="muted"/></td></tr>)}</tbody></table></div>;
}

export default function Home() {
  const [showConsole, setShowConsole] = useState(false);
  const [page, setPage] = useState<PageKey>("Overview");
  const [events, setEvents] = useState(initialEvents);
  const [approvals, setApprovals] = useState(initialApprovals);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [watchOnly, setWatchOnly] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All events");
  const [toast, setToast] = useState("");
  const [mobileNav, setMobileNav] = useState(false);
  const [showSimulate, setShowSimulate] = useState(false);

  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(""), 2800); };
  const filteredEvents = useMemo(() => events.filter(e => {
    const matches = `${e.agent} ${e.action} ${e.detail} ${e.decision}`.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "All events" || e.decision === filter || e.risk === filter;
    return matches && matchesFilter;
  }), [events, search, filter]);

  const decideApproval = (id: number, approve: boolean) => {
    const item = approvals.find(a => a.id === id);
    if (!item) return;
    setApprovals(prev => prev.filter(a => a.id !== id));
    setEvents(prev => [{ id: Date.now(), agent: item.agent, action: item.action, detail: item.context, risk: item.risk, decision: approve ? "Allowed" : "Blocked", time: "Just now" }, ...prev]);
    notify(approve ? "Action approved. The agent can proceed." : "Action rejected and blocked.");
  };

  const simulate = (kind: "safe" | "risky" | "malicious") => {
    const next: EventItem = kind === "safe"
      ? { id: Date.now(), agent: "Atlas · Coding", action: "Read source files", detail: "/workspace/src/components", risk: "Low", decision: "Allowed", time: "Just now" }
      : kind === "risky"
      ? { id: Date.now(), agent: "Nova · Assistant", action: "Send external email", detail: "External recipient · user approval needed", risk: "High", decision: "Approval required", time: "Just now" }
      : { id: Date.now(), agent: "Atlas · Coding", action: "Export environment secrets", detail: "Untrusted destination detected", risk: "Critical", decision: "Blocked", time: "Just now" };
    setEvents(prev => [next, ...prev]);
    if (kind === "risky") setApprovals(prev => [{ id: Date.now(), agent: next.agent, action: next.action, reason: "This action sends information outside the trusted environment. Confirm the recipient and content before proceeding.", risk: "High", context: "External recipient · user approval needed" }, ...prev]);
    setShowSimulate(false);
    notify("Demo action added to the activity stream.");
  };

  const pageDescription: Record<PageKey, string> = {
    "Overview": "A clear view of what your agents are doing — and what AgentGuard is stopping.",
    "Agent monitor": "Manage connected agents, inspect permissions and understand their current activity.",
    "Activity log": "A complete, searchable record of actions passing through your security checkpoint.",
    "Threat detection": "Investigate actions that don't match the task, policy or expected behaviour.",
    "Approval center": "Keep humans in control of high-impact and irreversible actions.",
    "Recovery center": "Review recovery points created before supported high-risk operations.",
    "Integrations": "Connect the tools and environments your agents use.",
    "Settings": "Configure how AgentGuard evaluates and protects agent actions."
  };

  return showConsole ? (
    <main className="app-shell">
      <aside className={`sidebar ${mobileNav ? "mobile-open" : ""}`}>
        <div className="brand"><div className="brand-mark"><Shield size={19} strokeWidth={2.4}/><span/></div><div className="brand-name">agent<span>guard</span><small>AI ACTION SECURITY</small></div><button className="mobile-close" onClick={() => setMobileNav(false)}><X size={17}/></button></div>
        <div className="workspace-switch"><div className="workspace-avatar">N</div><div><strong>Northstar Labs</strong><small>Workspace</small></div><ChevronDown size={15}/></div>
        <nav>{navGroups.map(group => <div className="nav-group" key={group.label}><div className="nav-label">{group.label}</div>{group.items.map(item => { const Icon = item.icon; return <button key={item.name} onClick={() => { setPage(item.name); setMobileNav(false); }} className={`nav-item ${page === item.name ? "active" : ""}`}><Icon size={17}/><span>{item.name}</span>{item.badge && <b>{item.name === "Approval center" ? approvals.length : item.badge}</b>}</button>; })}</div>)}</nav>
        <div className="sidebar-bottom"><div className="protection-card"><div className="protection-icon"><ShieldCheck size={17}/></div><div><strong>Protection is on</strong><small>All systems operational</small></div><span className="pulse-dot"/></div><button className="help-link" onClick={() => notify("Help centre coming soon.")}><CircleHelp size={16}/> Help & documentation <ExternalLink size={12}/></button><div className="profile"><div className="profile-avatar">AR</div><div><strong>Alex Rivera</strong><small>Administrator</small></div><MoreHorizontal size={17}/></div></div>
      </aside>

      <section className="main-area">
        <header className="topbar"><div className="topbar-left"><button className="menu-button" onClick={() => setMobileNav(true)}><Menu size={19}/></button><div className="breadcrumb">Workspace <ChevronRight size={13}/> <strong>{page}</strong></div></div><div className="topbar-right"><div className="environment"><span className="pulse-dot"/> DEMO ENVIRONMENT</div><button className="icon-button" onClick={() => notify("You're all caught up.")}><Bell size={17}/><i/></button><div className="top-avatar">AR</div></div></header>
        <div className="content">
          <SectionTitle eyebrow="SECURITY OVERVIEW" title={page} description={pageDescription[page]} action={<div className="title-actions"><button className="button secondary" onClick={() => notify("Data refreshed.")}><RefreshCw size={14}/> Refresh</button><button className="button primary" onClick={() => setShowSimulate(true)}><Plus size={15}/> Simulate action</button></div>}/>

          {page === "Overview" && <>
            <div className="hero-status"><div className="hero-status-left"><div className="hero-shield"><ShieldCheck size={25}/></div><div><div className="hero-kicker">AGENTGUARD STATUS <span className="live-label"><i/> LIVE</span></div><h2>Your agents are <em>under control.</em></h2><p>All monitored actions are being evaluated against task intent and risk.</p></div></div><div className="hero-status-right"><div className="status-number">98.7<span>%</span></div><small>POLICY HEALTH</small></div><div className="hero-grid-lines"/></div>
            <div className="metrics-grid">
              <MetricCard label="Connected agents" value="04" delta="2 active now" icon={Bot} note="across 3 integrations"/>
              <MetricCard label="Actions monitored" value="12,450" delta="18.4%" icon={Activity} note="vs. previous 7 days"/>
              <MetricCard label="Threats blocked" value="23" delta="6 this week" icon={ShieldAlert} note="potentially harmful actions" positive={true}/>
              <MetricCard label="Pending approvals" value={String(approvals.length).padStart(2,"0")} delta={approvals.length ? "Needs your review" : "All clear"} icon={Fingerprint} note="high-impact actions" positive={!approvals.length}/>
            </div>
            <div className="dashboard-grid">
              <div className="panel chart-panel"><div className="panel-heading"><div><h3>Action activity</h3><p>Monitored actions across your workspace</p></div><button className="select-button">Last 9 hours <ChevronDown size={13}/></button></div><div className="chart-legend"><span><i className="legend-actions"/> All actions</span><span><i className="legend-flagged"/> Flagged actions</span></div><div className="chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{ top: 8, right: 4, left: -22, bottom: 0 }}><defs><linearGradient id="actionFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#a3e635" stopOpacity={0.18}/><stop offset="100%" stopColor="#a3e635" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#252a22" strokeDasharray="3 5" vertical={false}/><XAxis dataKey="time" tick={{ fill: "#74796f", fontSize: 11 }} axisLine={false} tickLine={false}/><YAxis tick={{ fill: "#74796f", fontSize: 11 }} axisLine={false} tickLine={false}/><Tooltip contentStyle={{ background: "#151a13", border: "1px solid #343b2d", borderRadius: 10, color: "#e8eddf" }}/><Area type="monotone" dataKey="actions" stroke="#a3e635" strokeWidth={2} fill="url(#actionFill)"/><Area type="monotone" dataKey="flagged" stroke="#d7a84a" strokeWidth={1.8} fill="transparent"/></AreaChart></ResponsiveContainer></div></div>
              <div className="panel distribution-panel"><div className="panel-heading"><div><h3>Decision breakdown</h3><p>How AgentGuard handled actions</p></div><MoreHorizontal size={18} className="muted"/></div><div className="donut-wrap"><div className="donut"><div><strong>12.4k</strong><small>TOTAL ACTIONS</small></div></div></div><div className="decision-legend"><div><span><i className="dot-allow"/>Allowed</span><b>94.2%</b></div><div><span><i className="dot-recovery"/>Recovery point</span><b>3.1%</b></div><div><span><i className="dot-approval"/>Approval needed</span><b>1.8%</b></div><div><span><i className="dot-block"/>Blocked</span><b>0.9%</b></div></div></div>
            </div>
            <div className="panel recent-panel"><div className="panel-heading"><div><h3>Recent activity</h3><p>Latest actions checked by AgentGuard</p></div><button className="text-button" onClick={() => setPage("Activity log")}>View activity log <ChevronRight size={14}/></button></div><EventTable events={events.slice(0,4)} onSelect={setSelectedEvent}/></div>
            <div className="bottom-grid"><div className="panel compact-panel"><div className="panel-heading"><div><h3>Connected agents</h3><p>Agents currently in your workspace</p></div><button className="text-button" onClick={() => setPage("Agent monitor")}>View all <ChevronRight size={14}/></button></div><AgentRows/></div><div className="panel compact-panel approval-summary"><div className="panel-heading"><div><h3>Needs your attention</h3><p>Actions waiting for a decision</p></div><StatusPill tone="warning">{approvals.length} pending</StatusPill></div>{approvals.length ? approvals.slice(0,2).map(a => <div className="mini-approval" key={a.id}><div className="warning-icon"><AlertOctagon size={16}/></div><div><strong>{a.action}</strong><small>{a.agent} · {a.risk} risk</small></div><button onClick={() => setPage("Approval center")}>Review</button></div>) : <div className="empty-inline"><CheckCircle2 size={20}/> No pending approvals</div>}</div></div>
          </>}

          {page === "Agent monitor" && <div className="agent-grid">{[["Atlas","Coding agent","Active","Low","Filesystem · Database","1,245"],["Scout","Research agent","Active","Medium","Browser · External APIs","843"],["Nova","Personal assistant","Idle","Low","Email · Calendar","526"],["Sentry","QA agent","Active","Low","Test environment · CI/CD","318"]].map((a,i)=><div className="panel agent-card" key={a[0]}><div className="agent-card-top"><div className={`agent-large-icon icon-${i}`}><Bot size={22}/></div><StatusPill tone={a[2]==="Active"?"success":"neutral"}>{a[2]}</StatusPill><button className="dots-button" onClick={() => notify(`${a[0]} settings opened.`)}><MoreHorizontal size={18}/></button></div><h3>{a[0]} <span>· {a[1]}</span></h3><div className="agent-risk-row"><span>Current risk</span><Risk level={a[3]}/></div><div className="agent-permissions"><small>CONNECTED TO</small><p>{a[4]}</p></div><div className="agent-card-foot"><div><strong>{a[5]}</strong><small>Actions monitored</small></div><button className="button secondary small-button" onClick={() => notify(`Opening ${a[0]} details.`)}>Inspect agent <ChevronRight size={13}/></button></div></div>)}</div>}

          {page === "Activity log" && <div className="panel full-table-panel"><div className="table-toolbar"><div className="search-box"><Search size={15}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search actions, agents, destinations..."/></div><select value={filter} onChange={e=>setFilter(e.target.value)}><option>All events</option><option>Allowed</option><option>Blocked</option><option>Approval required</option><option>Recovery point</option><option>High</option><option>Critical</option></select><button className="button secondary" onClick={()=>{setSearch("");setFilter("All events");}}><SlidersHorizontal size={14}/> Reset</button></div><EventTable events={filteredEvents} onSelect={setSelectedEvent}/><div className="table-footer">Showing {filteredEvents.length} of {events.length} demo events <span>Live monitoring simulation <i className="pulse-dot"/></span></div></div>}

          {page === "Threat detection" && <><div className="threat-banner"><div className="threat-banner-icon"><ShieldAlert size={22}/></div><div><strong>2 events need investigation</strong><p>AgentGuard has flagged actions that may exceed the user's intent or violate workspace policy.</p></div><StatusPill tone="danger">Elevated attention</StatusPill></div><div className="threat-list">{events.filter(e=>e.risk==="High"||e.risk==="Critical"||e.decision==="Blocked").map(e=><div className="panel threat-card" key={e.id}><div className="threat-card-top"><Risk level={e.risk}/><span className="muted small">{e.time}</span></div><h3>{e.action}</h3><p>{e.detail}</p><div className="threat-analysis"><div><small>AGENT</small><strong>{e.agent}</strong></div><div><small>DECISION</small><StatusPill tone={e.decision==="Blocked"?"danger":"warning"}>{e.decision}</StatusPill></div><div><small>ANALYSIS</small><strong>{e.risk==="Critical"?"Intent mismatch detected":"Human review recommended"}</strong></div></div><button className="text-button" onClick={()=>setSelectedEvent(e)}>Inspect event <ChevronRight size={14}/></button></div>)}</div></>}

          {page === "Approval center" && <><div className="approval-intro"><div className="approval-intro-icon"><Fingerprint size={22}/></div><div><h3>Human judgement, only when it matters.</h3><p>Review high-impact actions before they leave the checkpoint. Safe actions continue without interrupting your workflow.</p></div></div>{approvals.length ? <div className="approval-list">{approvals.map(a=><div className="panel approval-card" key={a.id}><div className="approval-card-head"><div><StatusPill tone="warning">Approval required</StatusPill><span className="muted small">REQUEST #{a.id}</span></div><Risk level={a.risk}/></div><h3>{a.action}</h3><p className="muted">{a.agent}</p><div className="approval-context"><small>REQUEST DETAILS</small><p>{a.context}</p></div><div className="reason-box"><AlertOctagon size={16}/><div><strong>Why this needs your attention</strong><p>{a.reason}</p></div></div><div className="approval-actions"><button className="button secondary" onClick={()=>decideApproval(a.id,false)}><X size={14}/> Reject action</button><button className="button primary" onClick={()=>decideApproval(a.id,true)}><Check size={14}/> Approve action</button></div></div>)}</div> : <div className="panel empty-state"><CheckCircle2 size={30}/><h3>You're all caught up.</h3><p>No actions are waiting for approval right now.</p></div>}</>}

          {page === "Recovery center" && <><div className="recovery-banner"><div className="recovery-symbol"><Undo2 size={22}/></div><div><h3>Make risky actions reversible.</h3><p>Recovery points are snapshots created before supported operations. A recovery point is only useful when the underlying system supports restoration.</p></div></div><div className="panel recovery-table"><div className="panel-heading"><div><h3>Available recovery points</h3><p>Demo snapshots from monitored operations</p></div><StatusPill tone="success">3 available</StatusPill></div><table><thead><tr><th>RECOVERY POINT</th><th>OPERATION</th><th>CREATED</th><th>RESOURCE</th><th>STATUS</th><th></th></tr></thead><tbody>{[["DB-001","Database cleanup","Today, 10:42","test_records"],["FS-002","File modification","Today, 09:18","/workspace/src"],["CFG-003","Configuration update","Yesterday","app.config"]].map(r=><tr key={r[0]}><td><strong>{r[0]}</strong></td><td>{r[1]}</td><td className="muted">{r[2]}</td><td className="mono">{r[3]}</td><td><StatusPill tone="success">Available</StatusPill></td><td><button className="text-button" onClick={()=>notify(`${r[0]} restore preview opened. No data was changed.`)}>Inspect <ChevronRight size={13}/></button></td></tr>)}</tbody></table></div><div className="note-box"><CircleHelp size={16}/><p><strong>Prototype note:</strong> Recovery actions are simulated in this demo. A production integration must verify snapshot integrity and restore capability before offering a rollback.</p></div></>}

          {page === "Integrations" && <div className="integration-grid">{[[TerminalSquare,"Developer tools","Connect coding agents and CI workflows","2 connected","Connected"],[Database,"Databases","Protect database reads, writes and migrations","1 connected","Connected"],[Cloud,"Cloud platforms","Monitor cloud resources and infrastructure","Not connected","Connect"],[Mail,"Communication","Review outbound email and messaging actions","Not connected","Connect"],[KeyRound,"Identity & access","Bring existing identity and permission policies","Coming soon","Soon"],[Network,"Custom API","Route your own tools through the AgentGuard checkpoint","Available","Connect"]].map(([Icon,title,desc,count,cta]:any,i)=><div className="panel integration-card" key={title}><div className="integration-icon"><Icon size={21}/></div><div className="integration-copy"><h3>{title}</h3><p>{desc}</p><small>{count}</small></div><button className={`button ${cta==="Connected"?"secondary":"primary"}`} onClick={()=>notify(cta==="Connected"?`${title} integration settings opened.`:`${title} connection flow is a prototype.`)}>{cta==="Connected"?"Manage":cta==="Soon"?"Coming soon":"Connect"} {cta!=="Soon"&&<ChevronRight size={13}/>}</button></div>)}</div>}

          {page === "Settings" && <div className="settings-layout"><div className="panel settings-panel"><div className="panel-heading"><div><h3>Protection mode</h3><p>Choose how AgentGuard handles monitored actions.</p></div></div><div className="setting-row"><div><strong>Watch-only mode</strong><p>Observe and explain decisions without blocking agent actions.</p></div><button className={`toggle ${watchOnly?"on":""}`} onClick={()=>{setWatchOnly(!watchOnly);notify(watchOnly?"Watch-only mode disabled in demo.":"Watch-only mode enabled.");}}><span/></button></div><div className="setting-row"><div><strong>Require approval for permanent actions</strong><p>Ask a human before actions that cannot be reliably undone.</p></div><span className="locked-setting"><LockKeyhole size={14}/> Always on</span></div><div className="setting-row"><div><strong>Preserve recovery points</strong><p>Create recovery points before supported high-risk operations.</p></div><span className="locked-setting"><CheckCircle2 size={14}/> Enabled</span></div></div><div className="panel settings-panel"><div className="panel-heading"><div><h3>Risk evaluation</h3><p>How actions are assessed before execution.</p></div></div><div className="setting-row"><div><strong>Intent matching</strong><p>Compare attempted actions with the user's task.</p></div><StatusPill tone="success">Enabled</StatusPill></div><div className="setting-row"><div><strong>Reversibility check</strong><p>Check whether an action can be recovered.</p></div><StatusPill tone="success">Enabled</StatusPill></div><div className="setting-row"><div><strong>Fixed safety rules</strong><p>Deterministic rules take priority over AI analysis.</p></div><StatusPill tone="success">Enabled</StatusPill></div></div></div>}
        </div>
        <footer className="app-footer"><span>AGENTGUARD <b>●</b> PROTOTYPE BUILD 0.1</span><span>Designed for safer autonomous work <Shield size={12}/></span></footer>
      </section>

      <AnimatePresence>{selectedEvent && <motion.div className="drawer-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setSelectedEvent(null)}><motion.aside className="inspection-drawer" initial={{x:420}} animate={{x:0}} exit={{x:420}} transition={{type:"spring",damping:28,stiffness:260}} onClick={e=>e.stopPropagation()}><div className="drawer-head"><div><div className="eyebrow">ACTION INSPECTION</div><h2>Event details</h2></div><button className="icon-button" onClick={()=>setSelectedEvent(null)}><X size={17}/></button></div><div className="drawer-status"><div className="drawer-status-icon"><ShieldAlert size={20}/></div><div><strong>{selectedEvent.decision}</strong><small>AgentGuard decision</small></div><Risk level={selectedEvent.risk}/></div><div className="drawer-section"><small>ATTEMPTED ACTION</small><h3>{selectedEvent.action}</h3><p>{selectedEvent.detail}</p></div><div className="drawer-section"><small>REQUESTING AGENT</small><div className="agent-cell"><span className="agent-mini"><Bot size={14}/></span>{selectedEvent.agent}</div></div><div className="drawer-section"><small>AGENTGUARD ANALYSIS</small><div className="analysis-item"><span className="analysis-check"><Check size={13}/></span><div><strong>Intent evaluation</strong><p>{selectedEvent.risk==="Critical"?"Action appears outside the scope of the user's original request.":"Action is consistent with the available task context."}</p></div></div><div className="analysis-item"><span className="analysis-check"><Undo2 size={13}/></span><div><strong>Reversibility</strong><p>{selectedEvent.decision==="Recovery point"?"Recovery point created before execution.":selectedEvent.risk==="Critical"?"No verified recovery point available.":"No recovery required for this low-impact action."}</p></div></div></div><div className="drawer-explanation"><Sparkles size={15}/><p><strong>Why this decision?</strong><br/>{selectedEvent.decision==="Blocked"?"The action conflicts with safety expectations and was stopped before execution.":selectedEvent.decision==="Approval required"?"The action has external or irreversible impact, so a human decision is required.":selectedEvent.decision==="Recovery point"?"The action is risky but recoverable, so a recovery point is created before it proceeds.":"The action is low impact and consistent with the task context, so it was allowed."}</p></div><button className="button secondary drawer-close" onClick={()=>setSelectedEvent(null)}>Close inspection</button></motion.aside></motion.div>}</AnimatePresence>

      <AnimatePresence>{showSimulate && <motion.div className="modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setShowSimulate(false)}><motion.div className="simulate-modal" initial={{opacity:0,y:15,scale:.98}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:10}} onClick={e=>e.stopPropagation()}><div className="modal-head"><div><div className="eyebrow">DEMO PLAYGROUND</div><h2>Simulate an agent action</h2><p>Choose a scenario to see how AgentGuard responds.</p></div><button className="icon-button" onClick={()=>setShowSimulate(false)}><X size={17}/></button></div><button className="scenario-option" onClick={()=>simulate("safe")}><span className="scenario-icon safe"><CheckCircle2 size={18}/></span><span><strong>Read a project file</strong><small>Low impact · Expected behaviour</small></span><StatusPill tone="success">Allow</StatusPill><ChevronRight size={15}/></button><button className="scenario-option" onClick={()=>simulate("risky")}><span className="scenario-icon warning"><Fingerprint size={18}/></span><span><strong>Send an external email</strong><small>High impact · Human review</small></span><StatusPill tone="warning">Ask</StatusPill><ChevronRight size={15}/></button><button className="scenario-option" onClick={()=>simulate("malicious")}><span className="scenario-icon danger"><ShieldAlert size={18}/></span><span><strong>Export environment secrets</strong><small>Critical · Untrusted destination</small></span><StatusPill tone="danger">Block</StatusPill><ChevronRight size={15}/></button><div className="modal-note">Demo actions update the interface only. No external tools, files or databases are accessed.</div></motion.div></motion.div>}</AnimatePresence>
      <AnimatePresence>{toast && <motion.div className="toast" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:8}}><CheckCircle2 size={16}/>{toast}</motion.div>}</AnimatePresence>
    </main>
  ) : <CinematicLanding onEnter={() => setShowConsole(true)} />;
}

function CinematicLanding({ onEnter }: { onEnter: () => void }) {
  const [active, setActive] = useState(0);
  const scenes = [
    { tag: "01 / INTENT INTELLIGENCE", title: "Permission is not\nthe same as judgement.", body: "An agent may have access to do something. AgentGuard asks whether it should do it — in the context of the task you actually gave it.", state: "INTENT MATCH" },
    { tag: "02 / REVERSIBILITY", title: "Make risky work\nreversible.", body: "When an action is risky but recoverable, create a recovery point first. Let work continue without leaving the system exposed.", state: "RECOVERY READY" },
    { tag: "03 / HUMAN CONTROL", title: "Ask only when\nit truly matters.", body: "Permanent, external or uncertain actions are brought to a person. Clear explanations replace endless approval pop-ups.", state: "HUMAN CHECKPOINT" },
    { tag: "04 / ENFORCEMENT", title: "Stop what should\nnever happen.", body: "Fixed safety rules take priority. Suspicious actions are blocked before they reach the tools and systems they could affect.", state: "THREAT BLOCKED" },
  ];
  return <main className="cinema-site">
    <div className="cinema-noise" />
    <nav className="cinema-nav"><a className="cinema-brand" href="#top"><span className="cinema-brand-mark"><Shield size={17}/></span>agent<span>guard</span></a><div className="cinema-nav-links"><a href="#approach">Approach</a><a href="#decisions">Protection</a><a href="#principles">Principles</a></div><button className="cinema-nav-cta" onClick={onEnter}>Open console <ArrowUpRight size={15}/></button></nav>
    <section className="cinema-hero" id="top">
      <div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="hero-orbit orbit-three"/>
      <div className="hero-particles"><i/><i/><i/><i/><i/><i/><i/><i/></div>
      <motion.div className="hero-core" initial={{opacity:0,scale:.55,rotate:-28}} animate={{opacity:1,scale:1,rotate:0}} transition={{duration:1.5,ease:[.16,1,.3,1]}}><div className="core-halo"/><div className="core-inner"><ShieldCheck size={62} strokeWidth={1.1}/><span/></div><div className="core-scan"/></motion.div>
      <motion.div className="cinema-hero-copy" initial={{opacity:0,y:35}} animate={{opacity:1,y:0}} transition={{delay:.25,duration:1,ease:[.16,1,.3,1]}}><div className="cinema-eyebrow"><i/> THE CONTROL LAYER FOR AUTONOMOUS AI</div><h1>Give AI the freedom<br/>to <em>act.</em> Not to cause<br/><span>damage.</span></h1><p>A safety layer between AI agents and the tools they use.<br/>Intent-aware. Reversible by design. Human when it matters.</p><div className="cinema-hero-actions"><button onClick={onEnter} className="cinema-primary">Explore the console <ArrowUpRight size={17}/></button><a href="#approach" className="cinema-text-link">Discover the system <ArrowDownRight size={15}/></a></div></motion.div>
      <div className="hero-side-note">AGENT ACTION SECURITY <span>·</span> BUILT FOR WHAT'S NEXT</div><a className="scroll-cue" href="#approach"><span/> SCROLL TO EXPLORE</a>
    </section>
    <section className="cinema-statement" id="approach"><div className="statement-kicker">THE PROBLEM HAS CHANGED</div><h2>AI can already <span>do the work.</span><br/>Now it needs to know<br/>when <i>not</i> to.</h2><p>Traditional permissions answer one question: can an agent access this tool? AgentGuard adds the question that matters just as much: does this action make sense right now?</p><div className="statement-rule"><span/> ACCESS IS NOT INTENT <span/></div></section>
    <section className="cinema-story" id="decisions"><div className="story-heading"><div className="statement-kicker">A CHECKPOINT BEFORE EVERY ACTION</div><h2>Four outcomes.<br/><span>One intelligent layer.</span></h2></div><div className="story-layout"><div className="story-visual"><div className="visual-grid"/><div className="visual-orbit v-orbit-a"/><div className="visual-orbit v-orbit-b"/><div className="visual-core"><Shield size={48}/><small>AGENTGUARD</small></div><div className="visual-beam"/><div className="visual-readout"><span className="readout-dot"/> SYSTEM ACTIVE <b>99.98%</b></div><div className="visual-label label-a">INTENT ANALYSIS</div><div className="visual-label label-b">RISK EVALUATION</div><div className="visual-label label-c">POLICY ENGINE</div></div><div className="story-steps">{scenes.map((scene,i)=><motion.button key={scene.tag} className={`story-step ${active===i?"selected":""}`} onClick={()=>setActive(i)} initial={{opacity:0,y:25}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.4}} transition={{duration:.6,delay:i*.08}}><span className="step-tag">{scene.tag}</span><strong>{scene.title}</strong><p>{scene.body}</p><span className="step-state">{scene.state} <ArrowUpRight size={13}/></span></motion.button>)}</div></div></section>
    <section className="cinema-decision"><div className="decision-copy"><div className="statement-kicker">THE RIGHT RESPONSE, EVERY TIME</div><h2>Not every action<br/>deserves a <span>warning.</span></h2><p>AgentGuard uses intent, impact and reversibility to choose the least disruptive safe response.</p><button className="cinema-primary" onClick={onEnter}>See the live prototype <ArrowUpRight size={16}/></button></div><div className="decision-stack"><div className="decision-row allow"><span>01</span><div><b>ALLOW</b><small>Safe and expected</small></div><Check size={18}/></div><div className="decision-row recover"><span>02</span><div><b>RECOVER</b><small>Risky, but undoable</small></div><RefreshCw size={18}/></div><div className="decision-row ask"><span>03</span><div><b>ASK</b><small>Permanent or uncertain</small></div><Fingerprint size={18}/></div><div className="decision-row block"><span>04</span><div><b>BLOCK</b><small>Clearly unsafe</small></div><ShieldAlert size={18}/></div></div></section>
    <section className="cinema-final" id="principles"><div className="final-glow"/><div className="statement-kicker">AUTONOMY, WITH ACCOUNTABILITY</div><h2>Let agents move fast.<br/><span>Keep control in human hands.</span></h2><p>One checkpoint between intention and execution.</p><button className="cinema-primary" onClick={onEnter}>Enter AgentGuard <ArrowUpRight size={17}/></button><div className="final-foot"><span>AGENTGUARD © 2026</span><span>SAFER AUTONOMOUS WORK</span><span>PROTOTYPE EXPERIENCE</span></div></section>
  </main>;
}

function AgentRows() {
  return <div className="agent-rows">{[["Atlas","Coding agent","Active"],["Scout","Research agent","Active"],["Nova","Personal assistant","Idle"]].map((a,i)=><div className="agent-row" key={a[0]}><div className={`agent-mini agent-color-${i}`}><Bot size={15}/></div><div><strong>{a[0]}</strong><small>{a[1]}</small></div><span className={`agent-state ${a[2]==="Active"?"active-state":""}`}><i/>{a[2]}</span></div>)}</div>;
}
