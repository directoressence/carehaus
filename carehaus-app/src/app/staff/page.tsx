"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Bar, Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, registerables } from "chart.js";
import { db, type Appointment, type Prescription, type Referral } from "@/lib/db";
import { emr } from "@/lib/emr";
import { fhir, PROCEDURE_OPTIONS } from "@/lib/fhir";
import { allStaff, addStaff, setStaffActive, staffLogin, currentStaff, staffLogout, lastLogin, type StaffMember } from "@/lib/staff";
import { SERVICES } from "@/lib/services";
import { scribeToSOAP, summarizeChart, safetyReview } from "@/lib/ai";
import WeekSchedule from "@/components/WeekSchedule";
import Disclaimer from "@/components/Disclaimer";
import Logo from "@/components/Logo";
import DemoNotice from "@/components/DemoNotice";
import { AUTHORITY, ROLES, TAB_LABEL, type RoleKey, type TabKey } from "@/lib/roles";

ChartJS.register(...registerables);

const badgeRx = "bg-[#E6F0F5] text-[#3B6E86]";
// internal practitioner roster — staff-only, never shown publicly
const PRACTITIONERS = ["Unassigned", "Dr. A. Okafor", "Dr. M. Reyes", "Dr. S. Patel", "Care Team"];
const RX_FLOW: Prescription["status"][] = ["Issued", "Sent to pharmacy", "Delivered"];


// staffing & wages (Head Office) — payout model per role
const COMP: Record<RoleKey, { model: string; rate: number }> = {
  clinician: { model: "Contractor · per encounter", rate: 60 },
  practitioner: { model: "Salary", rate: 0 },
  receptionist: { model: "Salary", rate: 0 },
  pharmacy: { model: "Salary", rate: 0 },
  finance: { model: "Salary", rate: 0 },
  marketing: { model: "Salary", rate: 0 },
  admin: { model: "Salary", rate: 0 },
};


// compounded / dispensing stock (demo seed)
const STOCK = [
  { item: "Compounded peptide blend", form: "5mg vial", onHand: 18, par: 20, batch: "PB-2417", expiry: "2026-11", storage: "Cold-chain", reg: "503A" },
  { item: "Metronidazole 500mg", form: "Tablet", onHand: 240, par: 150, batch: "MZ-1183", expiry: "2027-03", storage: "Room", reg: "503B" },
  { item: "Fluconazole 150mg", form: "Capsule", onHand: 96, par: 100, batch: "FZ-0922", expiry: "2027-01", storage: "Room", reg: "503B" },
  { item: "Nitrofurantoin 100mg", form: "Capsule", onHand: 54, par: 80, batch: "NF-7741", expiry: "2026-09", storage: "Room", reg: "503B" },
  { item: "Estradiol cream (compounded)", form: "30g tube", onHand: 12, par: 15, batch: "ES-3360", expiry: "2026-08", storage: "Cold-chain", reg: "503A" },
  { item: "Tranexamic acid 650mg", form: "Tablet", onHand: 70, par: 60, batch: "TX-5520", expiry: "2027-05", storage: "Room", reg: "503B" },
];

const fmt = (s: string) => new Date(s + "T00:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
const badge: Record<Appointment["status"], string> = {
  Pending: "bg-[#FBF0DC] text-[#9A6A1E]", Confirmed: "bg-clay-soft text-clay-dark", Cancelled: "bg-[#EFE8E5] text-[#9A8478]",
};
const PIPE_STAGES = ["New inquiry", "Scheduled", "In treatment", "Active / follow-up"] as const;

export default function StaffPage() {
  const [appts, setAppts] = useState<Appointment[]>([]);
  const [rxAll, setRxAll] = useState<Prescription[]>([]);
  const [refs, setRefs] = useState<Referral[]>([]);
  const refresh = () => { setAppts(db.allAppts()); setRxAll(db.allRx()); setRefs(db.allReferrals()); };
  useEffect(() => { queueMicrotask(refresh); }, []);
  const set = (id: string, s: Appointment["status"]) => { db.setStatus(id, s); refresh(); };
  const advanceRx = (r: Prescription) => {
    const i = RX_FLOW.indexOf(r.status);
    if (i >= RX_FLOW.length - 1) return;
    const next = RX_FLOW[i + 1];
    db.rxSetStatus(r.id, next);
    if (next === "Delivered" && r.apptId) {
      const ref = { reference: `Patient/${fhir.patientByEmail(r.email)?.id || "new"}`, display: r.patient };
      fhir.dispense({ patient: ref, apptId: r.apptId, medication: r.medication });
      fhir.completeStep(r.apptId, "pharmacy");
      fhir.createTask({ role: "finance", description: `Collect payment — ${r.patient}`, patient: ref, apptId: r.apptId }); // → routes to Finance queue
    }
    refresh();
  };
  const collectPayment = (a: Appointment) => {
    db.pay(a.id); fhir.completeStep(a.id, "finance");
    const enc = fhir.encounterFor(a.id); if (enc && enc.status !== "finished") fhir.closeEncounter(enc.id); // close the loop
    refresh();
  };
  const setRefStatus = (id: string, s: Referral["status"]) => { db.referralSetStatus(id, s); refresh(); };
  const newRefs = refs.filter((r) => r.status === "Submitted").length;
  // front-desk write: create patients/bookings + check-ins
  const [booking, setBooking] = useState({ name: "", email: "", phone: "", service: SERVICES[0].slug, date: "", time: "09:00 AM", mode: "Virtual" as "Virtual" | "In-person" });
  const createBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const svc = SERVICES.find((s) => s.slug === booking.service);
    if (!svc || !booking.name.trim() || !booking.email.trim() || !booking.date) return;
    db.book({ name: booking.name.trim(), email: booking.email.trim().toLowerCase(), phone: booking.phone, service: svc.name, price: svc.price, provider: "Care Haus medical team", date: booking.date, time: booking.time, mode: booking.mode, reason: "" });
    setBooking({ ...booking, name: "", email: "", phone: "", date: "" }); refresh();
  };
  const refFor = (a: { email: string; name: string }) => { const p = fhir.ensurePatient(a.email, a.name); return { reference: `Patient/${p.id}`, display: a.name }; };
  const checkInArrived = (a: Appointment) => {
    fhir.checkIn({ id: a.id, email: a.email, name: a.name, service: a.service, mode: a.mode, provider: a.provider, assignedTo: a.assignedTo });
    db.setStatus(a.id, "Confirmed"); db.log("Patient checked in — Arrived", a.name);
    fhir.createTask({ role: "practitioner", description: `Log vitals & intake — ${a.service}`, patient: refFor(a), apptId: a.id }); // → routes to Nurse queue
    refresh();
  };
  // admin provisioning
  const [newStaff, setNewStaff] = useState({ name: "", email: "", role: "receptionist", title: "", dept: "" });
  const [provMsg, setProvMsg] = useState("");
  const provision = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addStaff(newStaff);
    if ("error" in res) setProvMsg(res.error);
    else { setProvMsg(`✓ Account created for ${res.name} (password: demo)`); setNewStaff({ name: "", email: "", role: "receptionist", title: "", dept: "" }); refresh(); }
  };
  const [, force] = useState(0);
  const toggleActive = (s: StaffMember) => { setStaffActive(s.email, s.active === false); force((n) => n + 1); };

  const [me, setMe] = useState<StaffMember | null>(null);
  const [tab, setTab] = useState<TabKey>("overview");
  const [creds, setCreds] = useState({ email: "", password: "" });
  const [loginErr, setLoginErr] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const s = currentStaff();
    if (s) queueMicrotask(() => {
      setMe(s);
      db.actAs(`${s.name} · ${s.title}`);
      setTab((ROLES[s.role as RoleKey]?.tabs[0]) || "overview");
    });
  }, []);
  const doLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const s = staffLogin(creds.email, creds.password);
    if (s) { setMe(s); setTab((ROLES[s.role as RoleKey]?.tabs[0]) || "overview"); setLoginErr(false); } else setLoginErr(true);
  };
  const signOut = () => { staffLogout(); setMe(null); setCreds({ email: "", password: "" }); };
  // auto sign-out after inactivity — unattended clinical workstations must not stay open
  useEffect(() => {
    if (!me) return;
    let t: ReturnType<typeof setTimeout>;
    const reset = () => { clearTimeout(t); t = setTimeout(() => { db.log("Session timed out (inactivity)", "", me.name); signOut(); }, 10 * 60 * 1000); };
    const evs = ["mousemove", "keydown", "click", "scroll"] as const;
    evs.forEach((e) => window.addEventListener(e, reset));
    reset();
    return () => { clearTimeout(t); evs.forEach((e) => window.removeEventListener(e, reset)); };
  }, [me]);

  const [chartFor, setChartFor] = useState<Appointment | null>(null);
  const [rxForm, setRxForm] = useState({ medication: "", instructions: "" });
  const [noteForm, setNoteForm] = useState({ subjective: "", objective: "", assessment: "", plan: "" });
  // FHIR engine UI state
  const [emrTick, setEmrTick] = useState(0);
  const bump = () => setEmrTick((t) => t + 1);
  const [obsDraft, setObsDraft] = useState("");
  const [vitals, setVitals] = useState({ bp: "", hr: "", temp: "", wt: "" });
  const [procDraft, setProcDraft] = useState(PROCEDURE_OPTIONS[0]);
  const [showFhir, setShowFhir] = useState(false);
  // AI clinical assist (mocked, human-in-the-loop)
  const [transcript, setTranscript] = useState("");
  const [aiSummary, setAiSummary] = useState<string[] | null>(null);
  const [aiSafety, setAiSafety] = useState<{ level: string; flags: string[] } | null>(null);
  const [aiDrafted, setAiDrafted] = useState(false);
  // data masking — PHI hidden until explicitly revealed (and audited)
  const [phiRevealed, setPhiRevealed] = useState(false);
  // reset per-chart AI/PHI state whenever a different patient chart is opened
  useEffect(() => {
    queueMicrotask(() => {
      setAiSummary(null);
      setAiSafety(null);
      setAiDrafted(false);
      setTranscript("");
      setPhiRevealed(false);
    });
  }, [chartFor?.id]);
  const submitRx = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chartFor || !rxForm.medication.trim() || !role || !ROLES[role].canPrescribe) return;
    db.prescribe({ userId: chartFor.userId, apptId: chartFor.id, patient: chartFor.name, email: chartFor.email, medication: rxForm.medication, instructions: rxForm.instructions, provider: chartFor.provider });
    fhir.completeStep(chartFor.id, "clinician"); // clinician review done
    fhir.createTask({ role: "pharmacy", description: `Dispense ${rxForm.medication} — ${chartFor.name}`, patient: { reference: `Patient/${fhir.patientByEmail(chartFor.email)?.id || "new"}`, display: chartFor.name }, apptId: chartFor.id }); // → routes to Pharmacy queue
    setRxForm({ medication: "", instructions: "" }); refresh(); setChartFor({ ...chartFor });
  };
  const submitNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chartFor || !(noteForm.subjective || noteForm.assessment || noteForm.plan)) return;
    db.addNote({ userId: chartFor.userId, apptId: chartFor.id, patient: chartFor.name, email: chartFor.email, provider: chartFor.provider, ...noteForm });
    db.setStatus(chartFor.id, "Confirmed");
    setNoteForm({ subjective: "", objective: "", assessment: "", plan: "" }); refresh(); setChartFor({ ...chartFor });
  };

  const active = appts.filter((a) => a.status !== "Cancelled");
  const revenue = active.reduce((s, a) => s + a.price, 0);
  const pending = appts.filter((a) => a.status === "Pending").length;
  const auditLog = db.auditRecent(50);

  const byService = useMemo(() => {
    const m: Record<string, number> = {};
    active.forEach((a) => { m[a.service] = (m[a.service] || 0) + 1; });
    const top = Object.entries(m).sort((x, y) => y[1] - x[1]).slice(0, 6);
    return { labels: top.map((t) => t[0]), data: top.map((t) => t[1]) };
  }, [appts]); // eslint-disable-line react-hooks/exhaustive-deps
  const modeSplit = useMemo(() => [active.filter((a) => a.mode === "Virtual").length, active.filter((a) => a.mode === "In-person").length], [appts]); // eslint-disable-line react-hooks/exhaustive-deps

  // CRM pipeline — one record per patient, staged by where they are in care
  const pipeline = useMemo(() => {
    const latest: Record<string, { name: string; email: string; appt: Appointment }> = {};
    [...appts].sort((a, b) => a.created - b.created).forEach((a) => { latest[a.email] = { name: a.name, email: a.email, appt: a }; });
    const noteEmails = new Set(db.notes().map((n) => n.email));
    const cols: Record<string, { name: string; email: string; appt: Appointment }[]> = { "New inquiry": [], "Scheduled": [], "In treatment": [], "Active / follow-up": [] };
    Object.values(latest).forEach((p) => {
      const rx = rxAll.filter((r) => r.email === p.email);
      let stage: (typeof PIPE_STAGES)[number] = "New inquiry";
      if (rx.some((r) => r.status === "Delivered")) stage = "Active / follow-up";
      else if (noteEmails.has(p.email) || rx.length) stage = "In treatment";
      else if (p.appt.status === "Confirmed") stage = "Scheduled";
      cols[stage].push(p);
    });
    return cols;
  }, [appts, rxAll]);

  // marketing funnel — live counts layered on illustrative top-of-funnel traffic (no PHI)
  const uniquePatients = new Set(appts.map((a) => a.email)).size;
  const funnel = { labels: ["Visitors", "Inquiries", "Bookings", "Treated"], data: [4200, Math.max(uniquePatients, 38), appts.length + 26, active.filter((a) => a.status === "Confirmed").length + 19] };
  const channels = { labels: ["Referral", "Organic search", "Instagram", "Direct"], data: [46, 28, 14, 12] };
  const lowStock = STOCK.filter((s) => s.onHand < s.par).length;

  // ---- sign-in gate: a real per-person login (identity → role → permissions) ----
  if (!me) return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-4">
      <div className="grid md:grid-cols-2 gap-6 w-full max-w-[860px] items-center">
        <form onSubmit={doLogin} className="card p-8">
          <Logo priority className="h-9 mb-2" />
          <h1 className="text-xl mb-1 mt-2">Staff sign-in</h1>
          <p className="text-sm text-muted mb-5">Sign in with your Care Haus account. Your role determines what you can see and do.</p>
          <div className="field"><label htmlFor="staff-email">Work email</label><input id="staff-email" name="email" autoComplete="username" type="email" value={creds.email} onChange={(e) => { setCreds({ ...creds, email: e.target.value }); setLoginErr(false); }} placeholder="you@carehaus.co" autoFocus /></div>
          <div className="field mt-3"><label>Password</label><input name="password" autoComplete="current-password" type="password" value={creds.password} onChange={(e) => { setCreds({ ...creds, password: e.target.value }); setLoginErr(false); }} placeholder="••••••••" /></div>
          {loginErr && <div className="text-[#9A4631] text-sm mt-2">Email or password not recognised.</div>}
          <button className="btn w-full mt-4">Sign in</button>
          <p className="text-[11px] text-muted mt-4">Production: per-user SSO + MFA (Keycloak). Every sign-in and action is recorded in the audit log against your name.</p>
          <Link href="/" className="block text-sm text-muted hover:text-clay mt-3">← Back to site</Link>
        </form>
        <div className="px-1">
          <div className="text-xs font-bold uppercase tracking-wide text-muted mb-1">Evaluation shortcuts</div>
          <p className="text-[11px] text-muted mb-3">For demo only. In production there is no account list — an admin provisions each login and staff sign in with their own MFA credentials.</p>
          <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
            {allStaff().map((s) => (
              <button key={s.id} disabled={s.active === false} onClick={() => setCreds({ email: s.email, password: s.password })} className={`card w-full text-left px-4 py-2.5 transition ${s.active === false ? "opacity-40 cursor-not-allowed" : "hover:border-clay"}`}>
                <div className="flex justify-between items-center gap-2">
                  <span className="font-semibold text-ink text-sm">{s.name}{s.active === false && <span className="ml-1 text-[10px] text-muted">(deactivated)</span>}</span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-clay-soft text-clay-dark">{ROLES[s.role as RoleKey]?.label || s.role}</span>
                </div>
                <div className="text-xs text-muted">{s.title} · {s.dept} · {s.email}</div>
              </button>
            ))}
          </div>
          <p className="text-[11px] text-muted mt-3">All demo passwords: <b>demo</b></p>
        </div>
      </div>
    </div>
  );

  const role = me.role as RoleKey;
  const R = ROLES[role];
  const roleTabs = R.tabs;

  // role-appropriate stat cards — marketing never sees bookings/revenue/PHI
  const confirmed = appts.filter((a) => a.status === "Confirmed").length;
  const invoiceList = appts.filter((a) => a.price > 0);
  const collected = invoiceList.filter((a) => db.isPaid(a.id)).reduce((s, a) => s + a.price, 0);
  const outstanding = invoiceList.filter((a) => !db.isPaid(a.id) && a.status !== "Cancelled").reduce((s, a) => s + a.price, 0);
  const stats: [string, string | number][] = (() => {
    switch (role) {
      case "marketing": return [["Monthly visitors", funnel.data[0]], ["New inquiries", funnel.data[1]], ["Conversion", `${Math.round((funnel.data[3] / funnel.data[0]) * 100)}%`], ["Top channel", channels.labels[0]]];
      case "finance": return [["Collected", `$${collected}`], ["Outstanding (AR)", `$${outstanding}`], ["Invoices", invoiceList.length], ["Paid", invoiceList.filter((a) => db.isPaid(a.id)).length]];
      case "pharmacy": return [["Pending Rx", rxAll.filter((r) => r.status !== "Delivered").length], ["Dispensed", rxAll.filter((r) => r.status === "Delivered").length], ["Low stock", lowStock], ["SKUs tracked", STOCK.length]];
      case "receptionist": return [["Total bookings", appts.length], ["Pending", pending], ["Confirmed", confirmed], ["Referrals", refs.length]];
      case "clinician": case "practitioner": return [["Active patients", new Set(appts.map((a) => a.email)).size], ["Confirmed", confirmed], ["Pending", pending], ["Prescriptions", rxAll.length]];
      default: return [["Total bookings", appts.length], ["Revenue", `$${revenue}`], ["Active patients", new Set(appts.map((a) => a.email)).size], ["Staff accounts", allStaff().length]];
    }
  })();

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <nav className="bg-white border-b border-line sticky top-0 z-20">
        <div className="max-w-[1180px] mx-auto px-6 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Logo priority className="h-6 sm:h-7" />
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-clay-soft text-clay-dark">{R.label}</span>
          </div>
          <div className="flex items-center gap-3 flex-none">
            <div className="text-right leading-tight hidden sm:block">
              <div className="text-sm font-semibold text-ink">{me.name}</div>
              <div className="text-[11px] text-muted">{me.title} · {me.dept}</div>
            </div>
            <div className="w-8 h-8 rounded-full bg-clay-soft text-clay-dark flex items-center justify-center text-xs font-bold flex-none">{me.name.replace(/[^A-Za-z ]/g, "").split(" ").map((x) => x[0]).join("").slice(0, 2)}</div>
            <button onClick={signOut} className="text-sm font-semibold text-muted hover:text-clay">Sign out</button>
          </div>
        </div>
      </nav>

      <div className="max-w-[1180px] mx-auto px-6 py-9 w-full">
        <DemoNotice context="staff" className="mb-6" />
        <div className="flex flex-wrap justify-between items-end gap-4 mb-6">
          <div><h1 className="text-2xl">{R.label} workspace</h1><p className="text-muted">{R.blurb}</p></div>
          <button onClick={refresh} className="btn btn-sm btn-ghost">↻ Refresh</button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {stats.map(([k, v]) => (
            <div key={k} className="card p-4"><div className="text-muted text-sm">{k}</div><div className="font-serif text-2xl text-ink font-semibold">{v}</div></div>
          ))}
        </div>

        {/* role-scoped tabs */}
        <div className="flex gap-1 mb-6 border-b border-line overflow-x-auto">
          {roleTabs.map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2.5 text-sm font-semibold whitespace-nowrap border-b-2 -mb-px transition ${tab === t ? "border-clay text-clay-dark" : "border-transparent text-muted hover:text-ink"}`}>
              {TAB_LABEL[t]}
              {t === "overview" && fhir.openTaskCount(role) > 0 && <span className="ml-1.5 text-xs bg-clay text-white px-1.5 py-0.5 rounded-full">{fhir.openTaskCount(role)}</span>}
              {t === "pharmacy" && rxAll.length > 0 && <span className="ml-1.5 text-xs bg-clay-soft text-clay-dark px-1.5 py-0.5 rounded-full">{rxAll.length}</span>}
              {t === "inventory" && lowStock > 0 && <span className="ml-1.5 text-xs bg-[#FBF0DC] text-[#9A6A1E] px-1.5 py-0.5 rounded-full">{lowStock} low</span>}
              {t === "referrals" && newRefs > 0 && <span className="ml-1.5 text-xs bg-[#FBF0DC] text-[#9A6A1E] px-1.5 py-0.5 rounded-full">{newRefs} new</span>}
            </button>
          ))}
        </div>

        {tab === "overview" && (<>
          {(() => {
            const myTasks = fhir.tasksForRole(role);
            if (myTasks.length === 0) return null;
            return (
              <div className="card p-5 mb-6 border-clay/40" data-tick={emrTick}>
                <div className="flex justify-between items-center mb-3">
                  <div className="font-semibold text-ink">Your queue <span className="text-xs font-normal text-muted">· work auto-routed to you</span></div>
                  <span className="text-xs font-bold bg-clay text-white px-2.5 py-0.5 rounded-full">{myTasks.length}</span>
                </div>
                <div className="space-y-2">
                  {myTasks.map((t) => {
                    const apptId = t.appointment?.reference?.split("/")[1];
                    const a = appts.find((x) => x.id === apptId);
                    return (
                      <div key={t.id} className="flex items-center gap-3 rounded-lg bg-sand px-4 py-2.5">
                        <span className="w-2 h-2 rounded-full bg-clay flex-none" />
                        <div className="flex-1 min-w-0"><div className="font-semibold text-ink text-sm">{t.description}</div><div className="text-xs text-muted">{t.subject?.display} · routed {new Date(t.meta.lastUpdated).toLocaleTimeString()}</div></div>
                        {(role === "clinician" || role === "practitioner") && a && <button onClick={() => { setChartFor(a); setTab("patients"); }} className="btn btn-sm">Open chart</button>}
                        {role === "pharmacy" && <button onClick={() => setTab("pharmacy")} className="btn btn-sm">Dispense</button>}
                        {role === "finance" && <button onClick={() => setTab("finance")} className="btn btn-sm">Collect</button>}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
          <div className="grid lg:grid-cols-[1.6fr_1fr] gap-5 mb-6">
            <div className="card p-5">
              <div className="font-semibold text-ink mb-3">Top treatments</div>
              <div className="h-[240px]"><Bar data={{ labels: byService.labels, datasets: [{ data: byService.data, backgroundColor: "#B26A4B", borderRadius: 6, maxBarThickness: 30 }] }} options={{ plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }, maintainAspectRatio: false, responsive: true }} /></div>
            </div>
            <div className="card p-5">
              <div className="font-semibold text-ink mb-3">Virtual vs in-person</div>
              <div className="h-[240px]"><Doughnut data={{ labels: ["Virtual", "In-person"], datasets: [{ data: modeSplit, backgroundColor: ["#B26A4B", "#7E8466"], borderWidth: 0 }] }} options={{ plugins: { legend: { position: "bottom" } }, cutout: "62%", maintainAspectRatio: false }} /></div>
            </div>
          </div>
          <div className="card p-5 mb-6"><div className="font-semibold text-ink mb-3">This week&apos;s schedule</div><WeekSchedule appts={appts} /></div>
          {role === "admin" && (() => {
            const e = emr.status();
            return (
              <div className="card p-5">
                <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
                  <div className="font-semibold text-ink">EMR / FHIR integration</div>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${e.connected ? "bg-[#E6F0F5] text-[#3B6E86]" : "bg-[#FBF0DC] text-[#9A6A1E]"}`}>{e.connected ? `Live · ${e.vendor}` : "Local mock"}</span>
                </div>
                <p className="text-sm text-muted mb-4">The app speaks <b>HL7 FHIR</b>, so {e.vendor} (or any EMR) plugs in by setting a base URL + auth — no UI changes. Target: <span className="text-ink">{e.baseUrl}</span></p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {Object.entries(e.counts).map(([k, v]) => (
                    <div key={k} className="rounded-lg bg-sand px-3 py-2.5"><div className="text-[11px] uppercase tracking-wide text-muted">{k}</div><div className="font-serif text-lg text-ink font-semibold">{v}</div></div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5 mt-3">{e.resources.map((r) => <span key={r} className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-clay-soft text-clay-dark">{r}</span>)}</div>
                <p className="text-xs text-muted mt-3">{e.goLive}</p>
              </div>
            );
          })()}
        </>)}

        {tab === "schedule" && (
          <div className="card p-5"><div className="font-semibold text-ink mb-3">This week&apos;s schedule</div><WeekSchedule appts={appts} /></div>
        )}

        {tab === "frontdesk" && (
          <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-5 items-start">
            <form onSubmit={createBooking} className="card p-5">
              <div className="font-semibold text-ink mb-1">Book a patient in</div>
              <p className="text-xs text-muted mb-4">Creates the Patient + Appointment record — it appears instantly across every workspace (this is the write entry point).</p>
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="field"><label>Patient name</label><input value={booking.name} onChange={(e) => setBooking({ ...booking, name: e.target.value })} placeholder="Full name" /></div>
                <div className="field"><label>Phone</label><input value={booking.phone} onChange={(e) => setBooking({ ...booking, phone: e.target.value })} placeholder="(310) 555-0100" /></div>
              </div>
              <div className="field mt-3"><label>Email</label><input type="email" value={booking.email} onChange={(e) => setBooking({ ...booking, email: e.target.value })} placeholder="patient@email.com" /></div>
              <div className="field mt-3"><label>Service</label><select value={booking.service} onChange={(e) => setBooking({ ...booking, service: e.target.value })} className="w-full border-[1.5px] border-line rounded-lg px-3 py-2 text-sm bg-white outline-none focus:border-clay">{SERVICES.map((s) => <option key={s.slug} value={s.slug}>{s.name} — ${s.price}</option>)}</select></div>
              <div className="grid sm:grid-cols-3 gap-3 mt-3">
                <div className="field"><label>Date</label><input type="date" value={booking.date} onChange={(e) => setBooking({ ...booking, date: e.target.value })} /></div>
                <div className="field"><label>Time</label><input value={booking.time} onChange={(e) => setBooking({ ...booking, time: e.target.value })} placeholder="09:00 AM" /></div>
                <div className="field"><label>Mode</label><select value={booking.mode} onChange={(e) => setBooking({ ...booking, mode: e.target.value as "Virtual" | "In-person" })} className="w-full border-[1.5px] border-line rounded-lg px-3 py-2 text-sm bg-white outline-none focus:border-clay"><option>Virtual</option><option>In-person</option></select></div>
              </div>
              <button className="btn btn-sm mt-4">Create booking</button>
            </form>

            <div className="card overflow-hidden">
              <div className="px-5 py-4 border-b border-line font-semibold text-ink flex justify-between items-center">Today&apos;s patients <span className="text-xs font-normal text-muted">Check-in · demographics only</span></div>
              {appts.length === 0 ? <div className="p-10 text-center text-muted text-sm">No bookings yet. Create one on the left.</div> : (
                <div className="divide-y divide-line max-h-[460px] overflow-y-auto">
                  {appts.map((a) => {
                    const arrived = !!fhir.encounterFor(a.id);
                    return (
                      <div key={a.id} className="px-5 py-3 flex flex-wrap items-center gap-2">
                        <div className="flex-1 min-w-[160px]">
                          <div className="font-semibold text-ink">{a.name}</div>
                          <div className="text-xs text-muted">{a.service} · {fmt(a.date)} · {a.time} · {a.mode}</div>
                        </div>
                        <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${arrived ? "bg-[#E6F0F5] text-[#3B6E86]" : badge[a.status]}`}>{arrived ? "Arrived" : a.status}</span>
                        {a.status !== "Cancelled" && !arrived && <button onClick={() => checkInArrived(a)} className="text-clay font-semibold hover:underline text-sm">Arrived</button>}
                        {a.status !== "Cancelled" && <button onClick={() => { set(a.id, "Cancelled"); }} className="text-muted font-semibold hover:underline text-sm">No-show / cancel</button>}
                      </div>
                    );
                  })}
                </div>
              )}
              <p className="text-xs text-muted px-5 py-3 border-t border-line">Front desk sees scheduling &amp; demographics only — no charts, vitals, or prescriptions. &quot;Arrived&quot; opens the clinical Encounter the nurse and clinician then work from.</p>
            </div>
          </div>
        )}

        {tab === "patients" && (
          <div className="card overflow-hidden">
            <div className="px-5 py-4 border-b border-line font-semibold text-ink flex justify-between items-center">Patient charts <span className="text-xs font-normal text-muted">Clinical — {R.canPrescribe ? "notes, prescribing, telehealth" : "notes & telehealth (read-only Rx)"}</span></div>
            {appts.length === 0 ? (
              <div className="p-12 text-center text-muted">No bookings yet. <Link href="/book" className="text-clay font-semibold">Make one on the patient site</Link> and it shows up here.</div>
            ) : (
              <div className="overflow-x-auto"><table className="w-full text-sm">
                <thead><tr className="text-left text-xs uppercase tracking-wide text-muted">{["Patient", "Treatment", "When", "Provider", "Status", ""].map((h) => <th key={h} className="px-5 py-3 border-b border-line font-bold">{h}</th>)}</tr></thead>
                <tbody>{appts.map((a) => (
                  <tr key={a.id} className="border-b border-line last:border-0">
                    <td className="px-5 py-3"><div className="font-semibold text-ink">{a.name}</div><div className="text-xs text-muted">{a.email}</div></td>
                    <td className="px-5 py-3">{a.service} <span className="text-muted">${a.price}</span>{a.mode && <span className="ml-2 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-sand text-body">{a.mode}</span>}</td>
                    <td className="px-5 py-3">{fmt(a.date)} · {a.time}</td>
                    <td className="px-5 py-3">{a.provider}</td>
                    <td className="px-5 py-3"><span className={`text-xs font-bold px-3 py-1 rounded-full ${badge[a.status]}`}>{a.status}</span></td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      {a.mode === "Virtual" && a.status !== "Cancelled" && <Link href={`/visit?room=${a.id}&name=${encodeURIComponent("Care Haus")}`} className="text-clay font-semibold hover:underline mr-3">Join</Link>}
                      {a.status !== "Cancelled" && <button onClick={() => setChartFor(a)} className="text-clay font-semibold hover:underline">Open chart</button>}
                    </td>
                  </tr>
                ))}</tbody>
              </table></div>
            )}
          </div>
        )}

        {tab === "pipeline" && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PIPE_STAGES.map((stage) => (
              <div key={stage} className="card overflow-hidden flex flex-col">
                <div className="px-4 py-3 border-b border-line font-semibold text-ink text-sm flex justify-between">{stage}<span className="text-muted">{pipeline[stage].length}</span></div>
                <div className="p-3 space-y-2 min-h-[120px]">
                  {pipeline[stage].length === 0 ? <div className="text-xs text-muted text-center py-6">—</div> : pipeline[stage].map((p) => (
                    <div key={p.email} className="rounded-lg bg-sand px-3 py-2.5">
                      <div className="font-semibold text-ink text-sm">{p.name}</div>
                      <div className="text-xs text-muted truncate">{p.email}</div>
                      <div className="text-xs text-muted mt-1">{p.appt.service} · {fmt(p.appt.date)}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "referrals" && (
          <div className="card overflow-hidden">
            <div className="px-5 py-4 border-b border-line font-semibold text-ink flex justify-between items-center">Incoming referrals <span className="text-xs font-normal text-muted">From the referring-physician portal</span></div>
            {refs.length === 0 ? (
              <div className="p-12 text-center text-muted">No referrals yet. Physicians submit them at <Link href="/refer" className="text-clay font-semibold">/refer</Link> and they land here.</div>
            ) : (
              <div className="overflow-x-auto"><table className="w-full text-sm">
                <thead><tr className="text-left text-xs uppercase tracking-wide text-muted">{["Patient", "Referred by", "Reason", "Urgency", "Status", ""].map((h) => <th key={h} className="px-5 py-3 border-b border-line font-bold">{h}</th>)}</tr></thead>
                <tbody>{refs.map((r) => (
                  <tr key={r.id} className="border-b border-line last:border-0">
                    <td className="px-5 py-3"><div className="font-semibold text-ink">{r.patientName}</div><div className="text-xs text-muted">{r.patientContact || "—"}</div></td>
                    <td className="px-5 py-3"><div className="text-ink">Dr. {r.physician}</div><div className="text-xs text-muted">{r.clinic || r.physicianEmail}</div></td>
                    <td className="px-5 py-3 text-muted max-w-[220px]">{r.reason || "—"}</td>
                    <td className="px-5 py-3"><span className={`text-xs font-bold px-3 py-1 rounded-full ${r.urgency === "Urgent" ? "bg-[#F3E0DA] text-[#9A4631]" : r.urgency === "Soon" ? "bg-[#FBF0DC] text-[#9A6A1E]" : "bg-sand text-body"}`}>{r.urgency}</span></td>
                    <td className="px-5 py-3"><span className={`text-xs font-bold px-3 py-1 rounded-full ${r.status === "Accepted" ? "bg-[#E6F0F5] text-[#3B6E86]" : r.status === "Declined" ? "bg-[#EFE8E5] text-[#9A8478]" : r.status === "Reviewing" ? "bg-clay-soft text-clay-dark" : "bg-[#FBF0DC] text-[#9A6A1E]"}`}>{r.status}</span></td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      {r.status === "Submitted" && <button onClick={() => setRefStatus(r.id, "Reviewing")} className="text-clay font-semibold hover:underline">Review</button>}
                      {(r.status === "Submitted" || r.status === "Reviewing") && <><button onClick={() => setRefStatus(r.id, "Accepted")} className="text-clay font-semibold hover:underline ml-3">Accept</button><button onClick={() => setRefStatus(r.id, "Declined")} className="text-muted font-semibold hover:underline ml-3">Decline</button></>}
                      {(r.status === "Accepted" || r.status === "Declined") && <span className="text-muted">✓</span>}
                    </td>
                  </tr>
                ))}</tbody>
              </table></div>
            )}
          </div>
        )}

        {tab === "pharmacy" && (
          <div className="card overflow-hidden">
            <div className="px-5 py-4 border-b border-line font-semibold text-ink flex justify-between items-center">Pharmacy &amp; dispensing <span className="text-xs font-normal text-muted">Compounded &amp; cold-chain tracking</span></div>
            {rxAll.length === 0 ? (
              <div className="p-12 text-center text-muted">No prescriptions yet. Issue one from a patient chart and it appears here for fulfilment.</div>
            ) : (
              <div className="overflow-x-auto"><table className="w-full text-sm">
                <thead><tr className="text-left text-xs uppercase tracking-wide text-muted">{["Patient", "Medication", "Instructions", "Provider", "Status", ""].map((h) => <th key={h} className="px-5 py-3 border-b border-line font-bold">{h}</th>)}</tr></thead>
                <tbody>{rxAll.map((r) => (
                  <tr key={r.id} className="border-b border-line last:border-0">
                    <td className="px-5 py-3"><div className="font-semibold text-ink">{r.patient}</div><div className="text-xs text-muted">{r.email}</div></td>
                    <td className="px-5 py-3 font-medium text-ink">℞ {r.medication}</td>
                    <td className="px-5 py-3 text-muted">{r.instructions || "as directed"}</td>
                    <td className="px-5 py-3">{r.provider}</td>
                    <td className="px-5 py-3"><span className={`text-xs font-bold px-3 py-1 rounded-full ${badgeRx}`}>{r.status}</span></td>
                    <td className="px-5 py-3 whitespace-nowrap">{r.status !== "Delivered" ? <button onClick={() => advanceRx(r)} className="text-clay font-semibold hover:underline">Mark {RX_FLOW[RX_FLOW.indexOf(r.status) + 1]}</button> : <span className="text-muted">✓ Complete</span>}</td>
                  </tr>
                ))}</tbody>
              </table></div>
            )}
          </div>
        )}

        {tab === "inventory" && (
          <div className="card overflow-hidden">
            <div className="px-5 py-4 border-b border-line font-semibold text-ink flex justify-between items-center">Inventory &amp; compounding <span className="text-xs font-normal text-muted">Batch, expiry &amp; 503A/503B oversight</span></div>
            <div className="overflow-x-auto"><table className="w-full text-sm">
              <thead><tr className="text-left text-xs uppercase tracking-wide text-muted">{["Item", "On hand / par", "Batch", "Expiry", "Storage", "Reg"].map((h) => <th key={h} className="px-5 py-3 border-b border-line font-bold">{h}</th>)}</tr></thead>
              <tbody>{STOCK.map((s) => (
                <tr key={s.batch} className="border-b border-line last:border-0">
                  <td className="px-5 py-3"><div className="font-semibold text-ink">{s.item}</div><div className="text-xs text-muted">{s.form}</div></td>
                  <td className="px-5 py-3">{s.onHand} / {s.par}{s.onHand < s.par && <span className="ml-2 text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#FBF0DC] text-[#9A6A1E]">Reorder</span>}</td>
                  <td className="px-5 py-3 text-muted">{s.batch}</td>
                  <td className="px-5 py-3 text-muted">{s.expiry}</td>
                  <td className="px-5 py-3">{s.storage === "Cold-chain" ? <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#E6F0F5] text-[#3B6E86]">❄ Cold-chain</span> : <span className="text-muted">Room</span>}</td>
                  <td className="px-5 py-3 text-muted">{s.reg}</td>
                </tr>
              ))}</tbody>
            </table></div>
          </div>
        )}

        {tab === "finance" && (() => {
          const invoices = appts.filter((a) => a.price > 0);
          const collected = invoices.filter((a) => db.isPaid(a.id)).reduce((s, a) => s + a.price, 0);
          const outstanding = invoices.filter((a) => !db.isPaid(a.id) && a.status !== "Cancelled").reduce((s, a) => s + a.price, 0);
          return (
            <div className="space-y-5">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[["Collected", `$${collected}`], ["Outstanding (AR)", `$${outstanding}`], ["Invoices", invoices.length], ["Paid", invoices.filter((a) => db.isPaid(a.id)).length]].map(([k, v]) => (
                  <div key={k as string} className="card p-4"><div className="text-muted text-sm">{k}</div><div className="font-serif text-2xl text-ink font-semibold">{v}</div></div>
                ))}
              </div>
              <div className="card overflow-hidden">
                <div className="px-5 py-4 border-b border-line font-semibold text-ink flex justify-between items-center">Invoices &amp; payments <span className="text-xs font-normal text-muted">Billing only — no clinical data</span></div>
                {invoices.length === 0 ? (
                  <div className="p-12 text-center text-muted">No invoices yet. Each booking creates one automatically.</div>
                ) : (
                  <div className="overflow-x-auto"><table className="w-full text-sm">
                    <thead><tr className="text-left text-xs uppercase tracking-wide text-muted">{["Patient", "Service", "Invoice", "Amount", "Status", ""].map((h) => <th key={h} className="px-5 py-3 border-b border-line font-bold">{h}</th>)}</tr></thead>
                    <tbody>{invoices.map((a) => {
                      const paid = db.isPaid(a.id);
                      return (
                        <tr key={a.id} className="border-b border-line last:border-0">
                          <td className="px-5 py-3"><div className="font-semibold text-ink">{a.name}</div><div className="text-xs text-muted">{a.email}</div></td>
                          <td className="px-5 py-3">{a.service}</td>
                          <td className="px-5 py-3 text-muted">#{a.id.slice(-6).toUpperCase()}</td>
                          <td className="px-5 py-3 font-semibold text-ink">${a.price}</td>
                          <td className="px-5 py-3"><span className={`text-xs font-bold px-3 py-1 rounded-full ${a.status === "Cancelled" ? "bg-[#EFE8E5] text-[#9A8478]" : paid ? "bg-[#E6F0F5] text-[#3B6E86]" : "bg-[#FBF0DC] text-[#9A6A1E]"}`}>{a.status === "Cancelled" ? "Voided" : paid ? "Paid" : "Due"}</span></td>
                          <td className="px-5 py-3 whitespace-nowrap">{!paid && a.status !== "Cancelled" && <button onClick={() => collectPayment(a)} className="text-clay font-semibold hover:underline">Mark collected</button>}</td>
                        </tr>
                      );
                    })}</tbody>
                  </table></div>
                )}
              </div>
              <div className="card p-4 text-sm text-muted">Finance handles billing and AR — never diagnoses or clinical notes. Payments run through Stripe in production; this view is the same data the practice admin sees.</div>
            </div>
          );
        })()}

        {tab === "operations" && (() => {
          const auditAll = db.audit();
          const byActor: Record<string, { total: number; rx: number; notes: number; last: number }> = {};
          auditAll.forEach((e) => {
            const m = byActor[e.actor] || { total: 0, rx: 0, notes: 0, last: 0 };
            m.total++; if (e.action === "Prescription issued") m.rx++; if (e.action === "Clinical note added") m.notes++; if (e.ts > m.last) m.last = e.ts;
            byActor[e.actor] = m;
          });
          const queueRoles: RoleKey[] = ["receptionist", "practitioner", "clinician", "pharmacy", "finance"];
          const dir = allStaff();
          return (
            <div className="space-y-5">
              <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {queueRoles.map((r) => {
                  const n = fhir.tasksForRole(r).length;
                  return (
                    <div key={r} className="card p-4">
                      <div className="text-xs text-muted">{ROLES[r].label} queue</div>
                      <div className={`font-serif text-2xl font-semibold ${n > 0 ? "text-clay-dark" : "text-ink"}`}>{n}</div>
                      <div className="text-[11px] text-muted">{n === 0 ? "clear" : n > 2 ? "⚠ bottleneck" : "in flight"}</div>
                    </div>
                  );
                })}
              </div>

              <div className="card overflow-hidden">
                <div className="px-5 py-4 border-b border-line font-semibold text-ink flex justify-between items-center">Provider performance &amp; payout <span className="text-xs font-normal text-muted">Derived from the attributed audit log</span></div>
                <div className="overflow-x-auto"><table className="w-full text-sm">
                  <thead><tr className="text-left text-xs uppercase tracking-wide text-muted">{["Staff", "Comp model", "Encounters", "Rx", "Total actions", "Est. payout", "Last active"].map((h) => <th key={h} className="px-5 py-3 border-b border-line font-bold">{h}</th>)}</tr></thead>
                  <tbody>{dir.map((s) => {
                    const key = Object.keys(byActor).find((a) => a.startsWith(s.name));
                    const m = key ? byActor[key] : { total: 0, rx: 0, notes: 0, last: 0 };
                    const comp = COMP[s.role as RoleKey] || { model: "Salary", rate: 0 };
                    const payout = comp.rate > 0 ? `$${m.notes * comp.rate}` : "—";
                    return (
                      <tr key={s.id} className="border-b border-line last:border-0">
                        <td className="px-5 py-3"><div className="font-semibold text-ink">{s.name}</div><div className="text-xs text-muted">{ROLES[s.role as RoleKey]?.label}</div></td>
                        <td className="px-5 py-3 text-muted">{comp.model}{comp.rate > 0 ? ` · $${comp.rate}` : ""}</td>
                        <td className="px-5 py-3">{m.notes}</td>
                        <td className="px-5 py-3">{m.rx}</td>
                        <td className="px-5 py-3">{m.total}</td>
                        <td className="px-5 py-3 font-semibold text-ink">{payout}</td>
                        <td className="px-5 py-3 text-muted">{m.last ? new Date(m.last).toLocaleString() : "—"}</td>
                      </tr>
                    );
                  })}</tbody>
                </table></div>
              <p className="text-xs text-muted px-5 py-3 border-t border-line">Contractor payouts compute from completed encounters (signed notes) × rate; in production this feeds frappe/HRMS payroll. Wait-time bottlenecks (check-in → clinician review) read Encounter &amp; Task timestamps from the same audit stream.</p>
              </div>
            </div>
          );
        })()}

        {tab === "marketing" && (
          <div className="space-y-6">
            <div className="grid lg:grid-cols-[1.6fr_1fr] gap-5">
              <div className="card p-5"><div className="font-semibold text-ink mb-3">Acquisition funnel</div><div className="h-[240px]"><Bar data={{ labels: funnel.labels, datasets: [{ data: funnel.data, backgroundColor: ["#C9B79B", "#A99B7E", "#8A8E6E", "#B26A4B"], borderRadius: 6, maxBarThickness: 46 }] }} options={{ indexAxis: "y", plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true, ticks: { precision: 0 } } }, maintainAspectRatio: false }} /></div></div>
              <div className="card p-5"><div className="font-semibold text-ink mb-3">Where patients come from</div><div className="h-[240px]"><Doughnut data={{ labels: channels.labels, datasets: [{ data: channels.data, backgroundColor: ["#B26A4B", "#7E8466", "#C9B79B", "#A99B7E"], borderWidth: 0 }] }} options={{ plugins: { legend: { position: "bottom" } }, cutout: "62%", maintainAspectRatio: false }} /></div></div>
            </div>
            <div className="card p-4 text-sm text-muted">Marketing sees seeded aggregate performance only. The production architecture must enforce that names, contact details, symptoms, intake answers, and clinical records never reach this workspace.</div>
          </div>
        )}

        {tab === "roster" && (
          <div className="space-y-5">
            <form onSubmit={provision} className="card p-5">
              <div className="font-semibold text-ink mb-1">Provision a staff account</div>
              <p className="text-xs text-muted mb-4">Only the admin can create logins and assign roles — this is the access-control entry point. New accounts can sign in immediately (password <b>demo</b>).</p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <div className="field"><label>Name</label><input value={newStaff.name} onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })} placeholder="Full name" /></div>
                <div className="field"><label>Work email</label><input type="email" value={newStaff.email} onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })} placeholder="name@carehaus.co" /></div>
                <div className="field"><label>Role</label><select value={newStaff.role} onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value })} className="w-full border-[1.5px] border-line rounded-lg px-2.5 py-2 text-sm bg-white outline-none focus:border-clay">{(Object.keys(ROLES) as RoleKey[]).map((rk) => <option key={rk} value={rk}>{ROLES[rk].label}</option>)}</select></div>
                <div className="field"><label>Title</label><input value={newStaff.title} onChange={(e) => setNewStaff({ ...newStaff, title: e.target.value })} placeholder="e.g. Physician" /></div>
                <div className="field"><label>Department</label><input value={newStaff.dept} onChange={(e) => setNewStaff({ ...newStaff, dept: e.target.value })} placeholder="e.g. Clinical" /></div>
              </div>
              <div className="flex items-center gap-3 mt-3"><button className="btn btn-sm">Create account</button>{provMsg && <span className={`text-sm font-semibold ${provMsg.startsWith("✓") ? "text-[#3B6E86]" : "text-[#9A4631]"}`}>{provMsg}</span>}</div>
            </form>

            <div className="card overflow-hidden">
              <div className="px-5 py-4 border-b border-line font-semibold text-ink flex justify-between items-center">Staff directory &amp; access <span className="text-xs font-normal text-muted">Accounts · role · last sign-in · activation</span></div>
              <div className="overflow-x-auto"><table className="w-full text-sm">
                <thead><tr className="text-left text-xs uppercase tracking-wide text-muted">{["Name", "Role", "Department", "Last sign-in", "Account", ""].map((h) => <th key={h} className="px-5 py-3 border-b border-line font-bold">{h}</th>)}</tr></thead>
                <tbody>{allStaff().map((s) => {
                  const ll = lastLogin(s.email);
                  const isActive = s.active !== false;
                  return (
                    <tr key={s.id} className="border-b border-line last:border-0">
                      <td className="px-5 py-3"><div className="font-semibold text-ink">{s.name}{s.provisioned && <span className="ml-2 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-sand text-muted">new</span>}</div><div className="text-xs text-muted">{s.email}</div></td>
                      <td className="px-5 py-3"><span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-clay-soft text-clay-dark">{ROLES[s.role as RoleKey]?.label || s.role}</span></td>
                      <td className="px-5 py-3 text-muted">{s.dept}</td>
                      <td className="px-5 py-3 text-muted">{ll ? new Date(ll).toLocaleString() : "Never"}</td>
                      <td className="px-5 py-3"><span className={`text-xs font-bold px-3 py-1 rounded-full ${isActive ? "bg-[#E6F0F5] text-[#3B6E86]" : "bg-[#EFE8E5] text-[#9A8478]"}`}>{isActive ? "Active" : "Deactivated"}</span></td>
                      <td className="px-5 py-3"><button onClick={() => toggleActive(s)} className="text-clay font-semibold hover:underline text-sm">{isActive ? "Deactivate" : "Reactivate"}</button></td>
                    </tr>
                  );
                })}</tbody>
              </table></div>
            </div>

            <div className="card overflow-hidden">
              <div className="px-5 py-4 border-b border-line font-semibold text-ink flex justify-between items-center">Access matrix <span className="text-xs font-normal text-muted">What each role can reach — enforced at login</span></div>
              <div className="overflow-x-auto"><table className="w-full text-sm">
                <thead><tr className="text-left text-xs uppercase tracking-wide text-muted">
                  <th className="px-4 py-3 border-b border-line font-bold sticky left-0 bg-surface">Role</th>
                  {(["patients", "schedule", "pipeline", "referrals", "finance", "pharmacy", "inventory", "marketing", "roster", "audit"] as TabKey[]).map((t) => <th key={t} className="px-3 py-3 border-b border-line font-bold text-center whitespace-nowrap">{TAB_LABEL[t]}</th>)}
                  <th className="px-3 py-3 border-b border-line font-bold text-center">Prescribe</th>
                </tr></thead>
                <tbody>{(Object.keys(ROLES) as RoleKey[]).map((rk) => (
                  <tr key={rk} className="border-b border-line last:border-0">
                    <td className="px-4 py-2.5 font-semibold text-ink sticky left-0 bg-surface">{ROLES[rk].label}</td>
                    {(["patients", "schedule", "pipeline", "referrals", "finance", "pharmacy", "inventory", "marketing", "roster", "audit"] as TabKey[]).map((t) => (
                      <td key={t} className="px-3 py-2.5 text-center">{ROLES[rk].tabs.includes(t) ? <span className="text-[#3B6E86] font-bold">✓</span> : <span className="text-line">·</span>}</td>
                    ))}
                    <td className="px-3 py-2.5 text-center">{ROLES[rk].canPrescribe ? <span className="text-[#3B6E86] font-bold">✓</span> : <span className="text-line">·</span>}</td>
                  </tr>
                ))}</tbody>
              </table></div>
              <p className="text-xs text-muted px-5 py-3 border-t border-line">In production this matrix is enforced server-side by Keycloak roles — a marketing login physically cannot fetch a patient record, and only clinicians can prescribe. PHI access is logged per user in the audit trail.</p>
            </div>

            <div className="card overflow-hidden">
              <div className="px-5 py-4 border-b border-line font-semibold text-ink flex justify-between items-center">Write authority <span className="text-xs font-normal text-muted">Who creates / edits / deletes — and the no-delete golden rule</span></div>
              <div className="overflow-x-auto"><table className="w-full text-sm">
                <thead><tr className="text-left text-xs uppercase tracking-wide text-muted">{["Role", "Can create", "Can edit", "Can delete"].map((h) => <th key={h} className="px-5 py-3 border-b border-line font-bold">{h}</th>)}</tr></thead>
                <tbody>{(Object.keys(AUTHORITY) as RoleKey[]).map((rk) => (
                  <tr key={rk} className="border-b border-line last:border-0">
                    <td className="px-5 py-3 font-semibold text-ink">{ROLES[rk].label}</td>
                    <td className="px-5 py-3 text-muted">{AUTHORITY[rk].create}</td>
                    <td className="px-5 py-3 text-muted">{AUTHORITY[rk].edit}</td>
                    <td className="px-5 py-3 text-muted">{AUTHORITY[rk].del}</td>
                  </tr>
                ))}</tbody>
              </table></div>
              <p className="text-xs text-muted px-5 py-3 border-t border-line">⚠ Golden rule: no one — including clinicians and administrators — can hard-delete a signed clinical note. Mistakes are <b>amended</b> or marked <b>entered-in-error</b>, which is why the FHIR engine is append-only and versioned.</p>
            </div>
          </div>
        )}

        {tab === "audit" && (
          <div className="card overflow-hidden">
            <div className="px-5 py-4 border-b border-line font-semibold text-ink flex justify-between items-center">Audit log <span className="text-xs font-normal text-muted">HIPAA-style activity trail</span></div>
            {auditLog.length === 0 ? (
              <div className="px-5 py-8 text-center text-muted text-sm">No activity yet. Every login, record access, prescription, payment and message is logged here.</div>
            ) : (
              <div className="max-h-[360px] overflow-y-auto divide-y divide-line">{auditLog.map((e) => (
                <div key={e.id} className="px-5 py-2.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm">
                  <span className="text-muted text-xs w-[160px] flex-none">{new Date(e.ts).toLocaleString()}</span>
                  <span className="font-semibold text-ink">{e.action}</span>
                  {e.detail && <span className="text-muted">· {e.detail}</span>}
                  <span className="ml-auto text-xs font-medium text-clay-dark bg-clay-soft px-2 py-0.5 rounded-full">{e.actor}</span>
                </div>
              ))}</div>
            )}
          </div>
        )}

        <p className="text-xs text-muted mt-4">Access model: {R.poweredBy}. In production each role is a Keycloak account with MFA; this demo simulates the same permissions client-side.</p>
      </div>

      {chartFor && (() => {
        const email = chartFor.email;
        const history = db.apptsForEmail(email);
        const rxList = db.rxForEmail(email);
        const noteList = db.notesForEmail(email);
        const patientRec = db.userByEmail(email);
        const initials = chartFor.name.split(" ").map((x) => x[0]).join("").slice(0, 2);
        return (
          <div className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4" onClick={() => setChartFor(null)}>
            <div onClick={(e) => e.stopPropagation()} className="bg-surface rounded-2xl w-full max-w-[720px] max-h-[90vh] overflow-y-auto border border-line">
              <div className="bg-white border-b border-line px-6 py-4 flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-clay-soft text-clay-dark flex items-center justify-center font-serif font-semibold">{initials}</div>
                  <div>
                    <div className="font-semibold text-ink">{chartFor.name} <span className="text-xs font-normal text-muted">· Patient chart</span></div>
                    <div className="text-xs text-muted flex items-center gap-2">
                      <span>{phiRevealed ? email : email.replace(/^(.).*(@.*)$/, "$1•••••$2")} · {phiRevealed ? (chartFor.phone || "—") : (chartFor.phone ? "•••-•••-" + chartFor.phone.slice(-4) : "—")} · MRN {chartFor.id.slice(-6).toUpperCase()}</span>
                      {!phiRevealed && <button onClick={() => { setPhiRevealed(true); db.log("PHI revealed", chartFor.name); }} className="text-clay-dark font-semibold hover:underline">Reveal</button>}
                    </div>
                  </div>
                </div>
                <button onClick={() => setChartFor(null)} className="text-2xl text-muted hover:text-ink leading-none">×</button>
              </div>

              <div className="p-6 space-y-5">
                <Disclaimer />

                {(() => {
                  const patientRes = fhir.patientByEmail(email);
                  const patientRef = { reference: `Patient/${patientRes?.id || "new"}`, display: chartFor.name };
                  const enc = fhir.encounterFor(chartFor.id);
                  const versions = enc ? fhir.history(enc.id) : [];
                  const timeline = fhir.timelineForEmail(email);
                  return (
                    <div data-tick={emrTick} className="card p-4 border-clay/30">
                      <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
                        <div className="text-xs font-bold uppercase tracking-wide text-clay-dark">Live encounter · FHIR state engine</div>
                        {enc && <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${enc.status === "finished" ? "bg-[#E6F0F5] text-[#3B6E86]" : "bg-clay-soft text-clay-dark"}`}>Encounter {enc.status} · v{enc.meta.versionId}</span>}
                      </div>

                      {!enc && (
                        <button onClick={() => { fhir.checkIn({ id: chartFor.id, email, name: chartFor.name, service: chartFor.service, mode: chartFor.mode, provider: chartFor.provider, assignedTo: chartFor.assignedTo }); bump(); }} className="btn btn-sm">
                          Check in patient → start encounter
                        </button>
                      )}

                      {enc && enc.status !== "finished" && (
                        <div className="space-y-3">
                          <div className="rounded-lg bg-sand p-3">
                            <div className="text-xs font-bold text-ink mb-2">Vitals intake (nurse) → saves as Observations the clinician sees</div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                              <input value={vitals.bp} onChange={(e) => setVitals({ ...vitals, bp: e.target.value })} placeholder="BP 120/80" className="border-[1.5px] border-line rounded-lg px-2.5 py-1.5 text-sm outline-none focus:border-clay" />
                              <input value={vitals.hr} onChange={(e) => setVitals({ ...vitals, hr: e.target.value })} placeholder="HR 72" className="border-[1.5px] border-line rounded-lg px-2.5 py-1.5 text-sm outline-none focus:border-clay" />
                              <input value={vitals.temp} onChange={(e) => setVitals({ ...vitals, temp: e.target.value })} placeholder="Temp 98.6" className="border-[1.5px] border-line rounded-lg px-2.5 py-1.5 text-sm outline-none focus:border-clay" />
                              <input value={vitals.wt} onChange={(e) => setVitals({ ...vitals, wt: e.target.value })} placeholder="Wt 150" className="border-[1.5px] border-line rounded-lg px-2.5 py-1.5 text-sm outline-none focus:border-clay" />
                            </div>
                            <button onClick={() => { const parts = [vitals.bp && `BP ${vitals.bp}`, vitals.hr && `HR ${vitals.hr}`, vitals.temp && `Temp ${vitals.temp}`, vitals.wt && `Wt ${vitals.wt}`].filter(Boolean); if (parts.length) { fhir.recordObservation(enc.id, `Vitals — ${parts.join(", ")}`, patientRef); setVitals({ bp: "", hr: "", temp: "", wt: "" }); bump(); } }} className="btn btn-sm mt-2">Save vitals</button>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <input value={obsDraft} onChange={(e) => setObsDraft(e.target.value)} placeholder="Record an observation…" className="flex-1 min-w-[180px] border-[1.5px] border-line rounded-lg px-3 py-2 text-sm outline-none focus:border-clay" />
                            <button onClick={() => { if (obsDraft.trim()) { fhir.recordObservation(enc.id, obsDraft.trim(), patientRef); setObsDraft(""); bump(); } }} className="btn btn-sm btn-ghost">+ Observation</button>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <select value={procDraft} onChange={(e) => setProcDraft(e.target.value)} className="flex-1 min-w-[180px] border-[1.5px] border-line rounded-lg px-3 py-2 text-sm bg-white outline-none focus:border-clay">{PROCEDURE_OPTIONS.map((p) => <option key={p}>{p}</option>)}</select>
                            <button onClick={() => { fhir.performProcedure(enc.id, procDraft, patientRef); bump(); }} className="btn btn-sm btn-ghost">+ Procedure</button>
                          </div>
                          <div className="flex gap-2">
                            <button onClick={() => { fhir.completeStep(chartFor.id, "practitioner"); fhir.createTask({ role: "clinician", description: `Review & consult — ${chartFor.service}`, patient: patientRef, apptId: chartFor.id }); db.log("Ready for provider", chartFor.name); bump(); }} className="btn btn-sm btn-ghost flex-1">Ready for provider →</button>
                            <button onClick={() => { fhir.closeEncounter(enc.id); bump(); }} className="btn btn-sm flex-1">Close encounter</button>
                          </div>
                        </div>
                      )}

                      {enc && enc.status === "finished" && (
                        <button onClick={() => { const d = new Date(); d.setDate(d.getDate() + 14); fhir.scheduleFollowUp(patientRef, chartFor.service, d.toISOString()); bump(); }} className="btn btn-sm btn-ghost">Schedule follow-up (+2 weeks)</button>
                      )}

                      {timeline.length > 0 && (
                        <div className="mt-4">
                          <div className="text-xs font-bold text-ink mb-2">Patient timeline ({timeline.length})</div>
                          <div className="relative pl-4 space-y-2 before:absolute before:left-[5px] before:top-1 before:bottom-1 before:w-px before:bg-line max-h-[180px] overflow-y-auto">
                            {timeline.map((t, i) => (
                              <div key={i} className="relative text-sm">
                                <span className={`absolute -left-4 top-1.5 w-2 h-2 rounded-full ${t.source === "engine" ? "bg-clay" : "bg-olive"}`} />
                                <span className="text-ink">{t.label}</span>
                                <span className="text-muted text-xs ml-2">{new Date(t.when).toLocaleString()}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {enc && (
                        <div className="mt-3">
                          <button onClick={() => setShowFhir((s) => !s)} className="text-xs font-semibold text-clay-dark hover:underline">{showFhir ? "Hide" : "View"} FHIR resource &amp; version history ({versions.length} {versions.length === 1 ? "version" : "versions"})</button>
                          {showFhir && (
                            <div className="mt-2">
                              <div className="flex gap-1.5 mb-2 flex-wrap">{versions.map((v) => <span key={v.meta.versionId} className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-sand text-body">v{v.meta.versionId} · {v.status} · {new Date(v.meta.lastUpdated).toLocaleTimeString()}</span>)}</div>
                              <pre className="text-[11px] leading-relaxed bg-ink text-[#d9d1c4] rounded-lg p-3 overflow-x-auto">{JSON.stringify(enc, null, 2)}</pre>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })()}

                <div className="card p-4">
                  <div className="text-xs font-bold uppercase tracking-wide text-muted mb-2">This visit</div>
                  <div className="font-semibold text-ink">{chartFor.service} <span className="text-muted font-normal">· {chartFor.mode || "Virtual"} · ${chartFor.price}</span></div>
                  <div className="text-sm text-muted">{fmt(chartFor.date)} · {chartFor.time}</div>
                  {chartFor.reason && <div className="text-sm mt-2"><span className="text-muted">Reason: </span><span className="text-ink">{chartFor.reason}</span></div>}
                  <div className="flex items-center gap-2 mt-3">
                    <span className="text-sm text-muted">Assigned clinician:</span>
                    <select value={chartFor.assignedTo || "Unassigned"} onChange={(e) => { db.assign(chartFor.id, e.target.value); refresh(); setChartFor({ ...chartFor, assignedTo: e.target.value }); }} className="border border-line rounded-lg px-2.5 py-1.5 text-sm bg-white">
                      {PRACTITIONERS.map((p) => <option key={p}>{p}</option>)}
                    </select>
                  </div>
                </div>

                <div className="card p-4">
                  <div className="text-xs font-bold uppercase tracking-wide text-muted mb-2">Intake / medical profile</div>
                  <div className="text-sm space-y-1">
                    <div><span className="text-muted">Allergies: </span><span className="text-ink">{patientRec?.allergies || "—"}</span></div>
                    <div><span className="text-muted">Current meds: </span><span className="text-ink">{patientRec?.meds || "—"}</span></div>
                    <div><span className="text-muted">Conditions: </span><span className="text-ink">{patientRec?.conditions || "—"}</span></div>
                    <div><span className="text-muted">Phone: </span><span className="text-ink">{chartFor.phone || "—"}</span></div>
                  </div>
                </div>

                <div>
                  <div className="text-sm font-bold text-ink mb-2">Visit history ({history.length})</div>
                  <div className="card divide-y divide-line">{history.map((h) => (
                    <div key={h.id} className="px-4 py-2.5 flex justify-between text-sm"><span className="text-ink">{h.service} <span className="text-muted">· {h.mode || "Virtual"}</span></span><span className="text-muted">{fmt(h.date)} · {h.status}</span></div>
                  ))}</div>
                </div>

                <div className="card p-4 border-clay/30">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="text-sm font-bold text-clay-dark">AI clinical assist</div>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-clay-soft text-clay-dark">Draft · human-in-the-loop</span>
                  </div>
                  <p className="text-xs text-muted mb-3">Mocked. In production: Claude runs server-side under a BAA (zero-training). You Accept / Edit / Reject — nothing is saved automatically.</p>
                  <label className="text-xs font-semibold text-ink">Ambient scribe — paste the consult transcript</label>
                  <textarea rows={3} value={transcript} onChange={(e) => setTranscript(e.target.value)} placeholder="e.g. Patient reports burning when urinating for two days, denies fever. On exam appears well. Likely uncomplicated UTI. Plan: prescribe nitrofurantoin, advise fluids, follow up if not improving." className="w-full border-[1.5px] border-line rounded-lg px-3 py-2 text-sm outline-none focus:border-clay mt-1" />
                  <div className="flex flex-wrap gap-2 mt-2">
                    <button onClick={() => { if (transcript.trim()) { const r = scribeToSOAP(transcript); setNoteForm(r.output); setAiDrafted(true); db.log("AI scribe → SOAP draft", chartFor.name); } }} className="btn btn-sm">Draft SOAP with AI ↓</button>
                    <button onClick={() => { const r = summarizeChart({ name: chartFor.name, visits: history.length, services: history.map((h) => h.service), meds: rxList.map((x) => x.medication), allergies: patientRec?.allergies, conditions: patientRec?.conditions, firstVisit: history.length ? fmt(history[history.length - 1].date) : undefined }); setAiSummary(r.output.bullets); db.log("AI chart summary", chartFor.name); }} className="btn btn-sm btn-ghost">Summarise chart</button>
                  </div>
                  {aiSummary && <ul className="mt-3 space-y-1 text-sm bg-sand rounded-lg p-3">{aiSummary.map((b, i) => <li key={i} className="text-ink">• {b}</li>)}</ul>}
                </div>

                <form onSubmit={submitNote} className="card p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-sm font-bold text-ink">Clinical note (SOAP)</div>
                    {aiDrafted && <span className="text-[11px] font-semibold text-clay-dark">AI-drafted · review &amp; edit, then Save to accept · <button type="button" onClick={() => { setNoteForm({ subjective: "", objective: "", assessment: "", plan: "" }); setAiDrafted(false); }} className="hover:underline">Reject</button></span>}
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">{(["subjective", "objective", "assessment", "plan"] as const).map((k) => (
                    <div className="field" key={k}><label className="capitalize">{k}</label><textarea rows={2} value={noteForm[k]} onChange={(e) => setNoteForm({ ...noteForm, [k]: e.target.value })} /></div>
                  ))}</div>
                  <div className="text-right mt-3"><button className="btn btn-sm">{aiDrafted ? "Accept & save note" : "Save note"}</button></div>
                  {noteList.length > 0 && <div className="mt-3 space-y-2">{noteList.map((n) => (<div key={n.id} className="text-xs text-muted border-t border-line pt-2"><b className="text-ink">{new Date(n.created).toLocaleDateString()}</b> — A: {n.assessment || "—"} · P: {n.plan || "—"}</div>))}</div>}
                </form>

                <div className="card p-4">
                  <div className="text-sm font-bold text-ink mb-3">Prescriptions</div>
                  {rxList.length > 0 && <div className="mb-3 space-y-1.5">{rxList.map((r) => (<div key={r.id} className="flex justify-between text-sm gap-3"><span className="text-ink">℞ {r.medication} <span className="text-muted">— {r.instructions || "as directed"}</span></span><span className={`text-[11px] font-bold px-2 py-0.5 rounded-full flex-none ${badgeRx}`}>{r.status}</span></div>))}</div>}
                  {R.canPrescribe ? (
                    <form onSubmit={submitRx}>
                      <div className="grid sm:grid-cols-2 gap-3">
                        <div className="field"><label>Medication <span className="text-[10px] font-normal text-muted">· synced to pharmacy stock</span></label><input list="rx-catalog" value={rxForm.medication} onChange={(e) => setRxForm({ ...rxForm, medication: e.target.value })} placeholder="Search formulary…" /><datalist id="rx-catalog">{STOCK.map((s) => <option key={s.batch} value={`${s.item} (${s.form})`}>{`${s.onHand} in stock · ${s.reg}`}</option>)}</datalist></div>
                        <div className="field"><label>Instructions</label><input value={rxForm.instructions} onChange={(e) => setRxForm({ ...rxForm, instructions: e.target.value })} placeholder="Twice daily for 5 days" /></div>
                      </div>
                      <div className="flex items-center justify-between gap-2 mt-3 flex-wrap">
                        <button type="button" onClick={() => { const r = safetyReview({ newMed: rxForm.medication, meds: patientRec?.meds, allergies: patientRec?.allergies, conditions: patientRec?.conditions }); setAiSafety(r.output); db.log("AI safety review run", chartFor.name); }} className="btn btn-sm btn-ghost">AI safety review</button>
                        <button className="btn btn-sm">Issue prescription</button>
                      </div>
                      {aiSafety && (
                        <div className={`mt-3 rounded-lg p-3 text-sm ${aiSafety.level === "review" ? "bg-[#FBF0DC]" : "bg-[#E6F0F5]"}`}>
                          <div className="font-semibold text-ink mb-1">{aiSafety.level === "review" ? "⚠ Review before prescribing" : "✓ Nothing on file to flag"} <span className="text-[10px] font-normal text-muted">· AI draft, clinician decides</span></div>
                          <ul className="space-y-0.5 text-[13px] text-body">{aiSafety.flags.map((f, i) => <li key={i}>• {f}</li>)}</ul>
                        </div>
                      )}
                    </form>
                  ) : <div className="text-xs text-muted">Read-only — prescribing is restricted to clinicians.</div>}
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
