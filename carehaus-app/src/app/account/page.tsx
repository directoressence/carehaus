"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Nav from "@/components/Nav";
import Disclaimer from "@/components/Disclaimer";
import DemoNotice from "@/components/DemoNotice";
import { EmptyState, StatCard } from "@/components/ui";
import { db, type Appointment, type User, type Prescription, type Message, type PatientDoc } from "@/lib/db";
import { triage } from "@/lib/triage";
import { fhir } from "@/lib/fhir";

const fmt = (s: string) => new Date(s + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const apptBadge: Record<Appointment["status"], string> = {
  Pending: "bg-[#FBF0DC] text-[#9A6A1E]", Confirmed: "bg-clay-soft text-clay-dark", Cancelled: "bg-[#EFE8E5] text-[#9A8478]",
};
const TABS = [["overview", "Overview"], ["appointments", "Appointments"], ["follow-up", "Next steps"], ["prescriptions", "Prescriptions"], ["invoices", "Invoices"], ["messages", "Messages"], ["assistant", "Ask Care Haus"], ["documents", "Documents"], ["profile", "Profile"]] as const;
export default function AccountPage() {
  const [user, setUser] = useState<User | null>(null);
  const [tab, setTab] = useState<string>("overview");
  const [appts, setAppts] = useState<Appointment[]>([]);
  const [rx, setRx] = useState<Prescription[]>([]);
  const [msgs, setMsgs] = useState<Message[]>([]);
  const [docs, setDocs] = useState<PatientDoc[]>([]);
  const [profile, setProfile] = useState({ name: "", phone: "", dob: "", address: "", pharmacy: "", allergies: "", conditions: "", meds: "" });
  const [draft, setDraft] = useState("");
  const [saved, setSaved] = useState(false);
  const [aiMsgs, setAiMsgs] = useState<{ from: "you" | "ai"; text: string; escalate?: boolean }[]>([]);
  const [aiDraft, setAiDraft] = useState("");
  const [docName, setDocName] = useState("");
  const [reId, setReId] = useState<string | null>(null);
  const [reDate, setReDate] = useState("");
  const [reTime, setReTime] = useState("");
  const [refillMsg, setRefillMsg] = useState("");
  const [renderNow] = useState(() => Date.now());

  const reload = () => { setAppts(db.myAppts()); setRx(db.myRx()); setMsgs(db.myMessages()); setDocs(db.myDocs()); };
  useEffect(() => {
    const current = db.currentUser();
    if (!current) { window.location.href = "/login?next=/account"; return; }
    // Browser-local storage is the demo's external data source. Initializing its
    // snapshot after hydration is intentional and keeps server markup stable.
    /* eslint-disable react-hooks/set-state-in-effect */
    setUser(current);
    setProfile({ name: current.name, phone: current.phone || "", dob: current.dob || "", address: current.address || "", pharmacy: current.pharmacy || "", allergies: current.allergies || "", conditions: current.conditions || "", meds: current.meds || "" });
    reload();
    const t = new URLSearchParams(window.location.search).get("tab"); if (t && TABS.some(([id]) => id === t)) setTab(t);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  if (!user) return (
    <>
      <Nav />
      <main className="page-container flex-1 py-16" aria-live="polite">
        <DemoNotice compact className="mb-6" />
        <div className="surface-card p-8 text-center">
          <p className="text-sm text-muted">Loading the browser-local patient demonstration…</p>
        </div>
      </main>
    </>
  );

  const upcoming = appts.filter((a) => a.status !== "Cancelled");
  const invoices = appts.filter((a) => a.price > 0);
  const outstanding = invoices.filter((a) => !db.isPaid(a.id)).reduce((s, a) => s + a.price, 0);

  const cancel = (id: string) => { db.setStatus(id, "Cancelled"); reload(); };
  // rule engine: appointments < 24h away can't be self-rescheduled
  const hoursAway = (a: Appointment) => (new Date(`${a.date}T00:00:00`).getTime() - renderNow) / 3.6e6;
  const canReschedule = (a: Appointment) => hoursAway(a) >= 24;
  const saveReschedule = (id: string) => { if (!reDate) return; db.reschedule(id, reDate, reTime || "9:00 AM"); setReId(null); setReDate(""); setReTime(""); reload(); };
  // self-service refill → routes a high-priority Task to the clinician's queue
  const requestRefill = (p: Prescription) => {
    const patient = fhir.ensurePatient(user!.email, user!.name);
    fhir.createTask({ role: "clinician", description: `Refill request — ${p.medication}`, patient: { reference: `Patient/${patient.id}`, display: user!.name }, apptId: p.apptId || "refill" });
    db.log("Refill requested", p.medication);
    setRefillMsg(p.id); setTimeout(() => setRefillMsg(""), 4000); reload();
  };
  const pay = (id: string) => { db.pay(id); reload(); };
  const send = () => { if (!draft.trim()) return; db.sendMessage(draft); setDraft(""); reload(); };
  const askAI = () => {
    const q = aiDraft.trim(); if (!q) return;
    const r = triage(q);
    setAiMsgs((m) => [...m, { from: "you", text: q }, { from: "ai", text: r.reply, escalate: r.escalate }]);
    setAiDraft(""); db.log("AI care assistant used");
  };
  const addDoc = () => { if (!docName.trim()) return; db.addDoc(docName, "Upload"); setDocName(""); reload(); };
  const saveProfile = () => { db.updateProfile(profile); setUser(db.currentUser()); setSaved(true); setTimeout(() => setSaved(false), 2000); };
  const logout = () => { db.logout(); window.location.href = "/"; };
  const first = user.name.split(" ")[0];

  return (
    <>
      <Nav />
      <main className="w-full max-w-[920px] min-w-0 mx-auto px-4 sm:px-8 py-7 sm:py-10 overflow-hidden">
        <DemoNotice compact className="mb-6" />
        <div className="flex flex-wrap justify-between items-end gap-4 mb-6">
          <div>
            <span className="tag">Your portal</span>
            <h1 className="text-3xl mt-3">Hi, {first}</h1>
            <p className="text-muted">{user.email}</p>
          </div>
          <div className="flex gap-3"><Link href="/book" className="btn">Book a visit</Link><button onClick={logout} className="btn btn-ghost">Log out</button></div>
        </div>

        {/* tabs */}
        <label className="field block sm:hidden mb-5">
          <span className="block text-xs font-bold text-ink mb-1.5">Portal section</span>
          <select value={tab} onChange={(event) => setTab(event.target.value)}>
            {TABS.map(([id, label]) => <option key={id} value={id}>{label}{id === "invoices" && outstanding > 0 ? " · balance due" : ""}</option>)}
          </select>
        </label>
        <div className="scroll-tabs hidden sm:flex gap-2 border-b border-line mb-7 -mx-1 px-1" role="tablist" aria-label="Patient portal sections">
          {TABS.map(([id, label]) => (
            <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`whitespace-nowrap px-4 py-3 text-sm font-semibold border-b-2 transition ${tab === id ? "border-clay text-ink" : "border-transparent text-muted hover:text-ink"}`}>
              {label}{id === "invoices" && outstanding > 0 ? ` (1)` : ""}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {tab === "overview" && (
          <div className="space-y-6">
            {upcoming.find((a) => a.mode === "Virtual") && (() => {
              const v = upcoming.find((a) => a.mode === "Virtual")!;
              return (
              <div className="rounded-xl bg-ink text-[#e7ddcf] px-4 sm:px-5 py-4 flex flex-wrap items-center gap-3">
                  <span className="inline-block w-2 h-2 rounded-full bg-[#5ec27a] flex-none" />
                  <div className="flex-1 min-w-[180px]"><div className="font-semibold text-white">Your provider is ready</div><div className="text-sm text-[#b3a998]">{v.service} · {v.time}</div></div>
                  <Link href={`/visit?room=${v.id}&name=${encodeURIComponent(user.name)}`} className="btn btn-sm" style={{ background: "#fff", color: "#2A2520", borderColor: "#fff" }}>Join room</Link>
                </div>
              );
            })()}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard label="Upcoming visits" value={upcoming.length} />
              <StatCard label="Active prescriptions" value={rx.length} />
              <StatCard label="Demo balance" value={`$${outstanding}`} />
            </div>
            <div className="card p-6">
              <h2 className="text-xl mb-4">Quick actions</h2>
              <div className="flex flex-wrap gap-3">
                <Link href="/book" className="btn btn-sm">Book a visit</Link>
                <button onClick={() => setTab("messages")} className="btn btn-sm btn-ghost">Check in with your team</button>
                <button onClick={() => setTab("prescriptions")} className="btn btn-sm btn-ghost">View prescriptions</button>
                {outstanding > 0 && <button onClick={() => setTab("invoices")} className="btn btn-sm btn-ghost">Pay balance (${outstanding})</button>}
              </div>
            </div>
            {upcoming[0] && (
              <div className="card p-6">
                <h2 className="text-xl mb-3">Next visit</h2>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-clay-soft text-clay-dark flex items-center justify-center font-serif font-semibold flex-none">{new Date(upcoming[0].date + "T00:00:00").getDate()}</div>
                  <div><div className="font-semibold text-ink">{upcoming[0].service}</div><div className="text-sm text-muted">{upcoming[0].mode ? `${upcoming[0].mode} · ` : ""}{fmt(upcoming[0].date)} · {upcoming[0].time}</div></div>
                  {upcoming[0].mode === "Virtual" && <Link href={`/visit?room=${upcoming[0].id}&name=${encodeURIComponent(user.name)}`} className="btn btn-sm ml-auto">Join visit</Link>}
                </div>
              </div>
            )}
          </div>
        )}

        {/* APPOINTMENTS */}
        {tab === "appointments" && (
          <div className="card p-6">
            <h2 className="text-xl mb-4">Your appointments</h2>
            {appts.length === 0 ? (
              <EmptyState title="No appointments yet" body="Explore the simulated booking flow to see how future visits would appear here." action={<Link href="/book" className="btn">Plan a demo visit</Link>} />
            ) : (
              <div className="divide-y divide-line">
                {appts.map((a) => (
                  <div key={a.id} className="py-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-clay-soft text-clay-dark flex items-center justify-center font-serif font-semibold flex-none">{new Date(a.date + "T00:00:00").getDate()}</div>
                      <div className="flex-1 min-w-[180px]"><div className="font-semibold text-ink">{a.service}</div><div className="text-sm text-muted">{a.mode ? `${a.mode} · ` : ""}{fmt(a.date)} · {a.time} · {a.provider}</div></div>
                      <span className={`text-xs font-bold px-3 py-1 rounded-full ${apptBadge[a.status]}`}>{a.status}</span>
                      {a.mode === "Virtual" && a.status !== "Cancelled" && <Link href={`/visit?room=${a.id}&name=${encodeURIComponent(user.name)}`} className="btn btn-sm">Join</Link>}
                      {a.status !== "Cancelled" && (canReschedule(a)
                        ? <button onClick={() => { setReId(reId === a.id ? null : a.id); setReDate(a.date); setReTime(a.time); }} className="text-sm font-semibold text-clay hover:underline">Reschedule</button>
                        : <span className="text-xs text-muted" title="Within 24 hours">Reschedule via front desk</span>)}
                      {a.status !== "Cancelled" && <button onClick={() => cancel(a.id)} className="text-sm font-semibold text-muted hover:text-clay">Cancel</button>}
                    </div>
                    {reId === a.id && (
                      <div className="mt-3 ml-15 flex flex-wrap items-end gap-2 bg-sand rounded-lg p-3">
                        <div className="field !mb-0"><label>New date</label><input type="date" value={reDate} onChange={(e) => setReDate(e.target.value)} /></div>
                        <div className="field !mb-0"><label>New time</label><input value={reTime} onChange={(e) => setReTime(e.target.value)} placeholder="9:00 AM" /></div>
                        <button onClick={() => saveReschedule(a.id)} className="btn btn-sm">Confirm new time</button>
                        <span className="text-xs text-muted">Demo time only; no provider calendar was checked.</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* FOLLOW-UP */}
        {tab === "follow-up" && (
          <div className="space-y-5">
            <div>
              <span className="tag">Post-visit view</span>
              <h2 className="text-2xl mt-3">Your next steps</h2>
              <p className="text-body mt-1">One place for what is due, what you are waiting for, and how to continue care.</p>
            </div>
            <DemoNotice context="clinical" />
            <div className="grid md:grid-cols-2 gap-4">
              <section className="card p-5">
                <h3 className="text-lg">What is due</h3>
                <p className="text-sm text-muted mt-2">No follow-up task is due in this seeded demonstration.</p>
                <Link href="/book" className="btn btn-sm btn-ghost mt-5">Explore repeat care</Link>
              </section>
              <section className="card p-5">
                <h3 className="text-lg">What you are waiting for</h3>
                <p className="text-sm text-muted mt-2">No real clinician review, laboratory result, care plan, or document is pending.</p>
                <button type="button" onClick={() => setTab("messages")} className="btn btn-sm btn-ghost mt-5">Open demo messages</button>
              </section>
            </div>
            <section className="card p-5">
              <h3 className="text-lg">Care-plan delivery boundary</h3>
              <p className="text-sm text-muted mt-2">In production, approved follow-up content should come from the clinical system of record. Care Haus may present a minimal status and secure link; it must not invent or independently overwrite clinical instructions.</p>
            </section>
          </div>
        )}

        {/* PRESCRIPTIONS */}
        {tab === "prescriptions" && (
          <div className="card p-6">
            <h2 className="text-xl mb-4">Your prescriptions</h2>
            <DemoNotice context="prescription" className="mb-4" />
            {rx.length === 0 ? <p className="text-muted py-6 text-center">No prescriptions yet. Your provider will add any after a visit.</p> : (
              <div className="divide-y divide-line">
                {rx.map((p) => (
                  <div key={p.id} className="flex flex-wrap items-center gap-3 py-4">
                    <div className="w-12 h-12 rounded-xl bg-clay-soft text-clay-dark flex items-center justify-center font-serif font-semibold flex-none">℞</div>
                    <div className="flex-1 min-w-[180px]"><div className="font-semibold text-ink">{p.medication}</div><div className="text-sm text-muted">{p.instructions || "As directed"} · {p.provider}</div></div>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#E6F0F5] text-[#3B6E86]">{p.status}</span>
                    {refillMsg === p.id
                      ? <span className="text-sm font-semibold text-[#3B6E86]">Demo request saved ✓</span>
                      : <button onClick={() => requestRefill(p)} className="btn btn-sm btn-ghost">Request refill</button>}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* INVOICES */}
        {tab === "invoices" && (
          <div className="card p-6">
            <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
              <h2 className="text-xl">Invoices</h2>
              {outstanding > 0 ? <span className="text-sm font-semibold text-clay-dark">Balance due: ${outstanding}</span> : <span className="text-sm font-semibold text-[#3B6E86]">All paid up ✓</span>}
            </div>
            {invoices.length === 0 ? <p className="text-muted py-6 text-center">No invoices yet.</p> : (
              <div className="divide-y divide-line">
                {invoices.map((a) => {
                  const paid = db.isPaid(a.id);
                  return (
                    <div key={a.id} className="flex flex-wrap items-center gap-3 py-4">
                      <div className="flex-1 min-w-[180px]"><div className="font-semibold text-ink">{a.service}</div><div className="text-sm text-muted">Invoice #{a.id.slice(-6).toUpperCase()} · {fmt(a.date)}</div></div>
                      <span className="font-serif font-semibold text-ink">${a.price}</span>
                      {paid ? <span className="text-xs font-bold px-3 py-1 rounded-full bg-clay-soft text-clay-dark">Paid</span> : <button onClick={() => pay(a.id)} className="btn btn-sm">Pay now</button>}
                    </div>
                  );
                })}
              </div>
            )}
            <DemoNotice context="payment" compact className="mt-4" />
          </div>
        )}

        {/* MESSAGES */}
        {tab === "messages" && (
          <div className="card p-6 flex flex-col" style={{ minHeight: 420 }}>
            <h2 className="text-xl mb-1">Check in with your care team</h2>
            <p className="text-muted text-sm mb-3">Explore how a care-team conversation would be organized.</p>
            <DemoNotice context="message" compact className="mb-4" />
            <div className="flex-1 space-y-3 mb-4 overflow-y-auto">
              {msgs.length === 0 && <p className="text-muted text-center py-10 text-sm">No messages yet. Say hello or describe how you&apos;re feeling — your team will respond.</p>}
              {msgs.map((m) => (
                <div key={m.id} className={`flex ${m.from === "you" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm ${m.from === "you" ? "bg-clay text-white rounded-br-sm" : "bg-sand text-ink rounded-bl-sm"}`}>{m.text}</div>
                </div>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2">
              <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Type a message…" className="flex-1 border-[1.5px] border-line rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-clay" />
              <button className="btn btn-sm" type="submit">Send</button>
            </form>
          </div>
        )}

        {/* AI CARE ASSISTANT */}
        {tab === "assistant" && (
          <div className="card p-6 flex flex-col" style={{ minHeight: 460 }}>
            <h2 className="text-xl mb-1">Ask Care Haus</h2>
            <p className="text-muted text-sm mb-3">General guidance, anytime. I help you find the right next step — I don&apos;t diagnose or prescribe, and I&apos;ll always connect you to a clinician when it matters.</p>
            <Disclaimer className="mb-4" />
            <div className="flex-1 space-y-3 mb-4 overflow-y-auto">
              {aiMsgs.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-muted text-sm mb-3">Try asking something like:</p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {["I have burning when I pee", "Is my prescription safe with alcohol?", "How does an online visit work?"].map((s) => (
                      <button key={s} onClick={() => setAiDraft(s)} className="text-xs font-semibold px-3 py-1.5 rounded-full bg-sand text-body hover:bg-clay-soft hover:text-clay-dark transition">{s}</button>
                    ))}
                  </div>
                </div>
              )}
              {aiMsgs.map((m, i) => (
                <div key={i} className={`flex ${m.from === "you" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[82%] px-4 py-2.5 rounded-2xl text-sm ${m.from === "you" ? "bg-clay text-white rounded-br-sm" : "bg-sand text-ink rounded-bl-sm"}`}>
                    {m.text}
                    {m.escalate && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        <button onClick={() => setTab("messages")} className="text-xs font-bold px-3 py-1.5 rounded-full bg-clay text-white">Message care team</button>
                        <Link href="/book" className="text-xs font-bold px-3 py-1.5 rounded-full bg-white border border-clay text-clay-dark">Book a visit</Link>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); askAI(); }} className="flex gap-2">
              <input value={aiDraft} onChange={(e) => setAiDraft(e.target.value)} placeholder="Describe what you're noticing…" className="flex-1 border-[1.5px] border-line rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-clay" />
              <button className="btn btn-sm" type="submit">Ask</button>
            </form>
          </div>
        )}

        {/* DOCUMENTS */}
        {tab === "documents" && (
          <div className="card p-6">
            <h2 className="text-xl mb-1">Your documents</h2>
            <p className="text-muted text-sm mb-3">See how lab results, visit summaries, and shared documents would be organized.</p>
            <DemoNotice context="document" compact className="mb-4" />
            <div className="flex flex-col sm:flex-row gap-2 mb-5">
              <input value={docName} onChange={(e) => setDocName(e.target.value)} placeholder="Document name (e.g. Lab results — March)" className="flex-1 border-[1.5px] border-line rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-clay" />
              <button onClick={addDoc} className="btn btn-sm">Add document</button>
            </div>
            {docs.length === 0 ? <p className="text-muted py-6 text-center text-sm">No documents yet. Add one above, or your care team will share results here after a visit.</p> : (
              <div className="divide-y divide-line">
                {docs.map((d) => (
                  <div key={d.id} className="flex items-center gap-3 py-3">
                    <div className="w-10 h-10 rounded-lg bg-clay-soft text-clay-dark flex items-center justify-center font-semibold flex-none">DOC</div>
                    <div className="flex-1 min-w-0"><div className="font-semibold text-ink truncate">{d.name}</div><div className="text-xs text-muted">{d.kind} · {fmt(new Date(d.created).toISOString().slice(0, 10))}</div></div>
                    <span className="text-sm font-semibold text-muted">Stored</span>
                  </div>
                ))}
              </div>
            )}
            <p className="text-xs text-muted mt-5">Demo vault — files are listed locally and not uploaded. Encrypted storage (e.g. Supabase Storage) is wired by Care Haus before go-live.</p>
          </div>
        )}

        {/* PROFILE */}
        {tab === "profile" && (
          <div className="card p-6 max-w-[620px]">
            <h2 className="text-xl mb-4">Your profile</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="field"><label>Full name</label><input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></div>
              <div className="field"><label>Phone</label><input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} placeholder="(310) 555-0142" /></div>
              <div className="field"><label>Date of birth</label><input type="date" value={profile.dob} onChange={(e) => setProfile({ ...profile, dob: e.target.value })} /></div>
              <div className="field"><label>Preferred pharmacy</label><input value={profile.pharmacy} onChange={(e) => setProfile({ ...profile, pharmacy: e.target.value })} placeholder="Pharmacy name & location" /></div>
            </div>
            <div className="field mt-4"><label>Shipping address</label><input value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} placeholder="Where treatments are delivered" /></div>
            <div className="field mt-4"><label>Email</label><input value={user.email} disabled className="opacity-60" /></div>
            <h3 className="font-serif text-lg text-ink mt-6 mb-3">Medical profile</h3>
            <div className="field mb-4"><label>Allergies</label><input value={profile.allergies} onChange={(e) => setProfile({ ...profile, allergies: e.target.value })} placeholder="e.g. Penicillin — or None" /></div>
            <div className="field mb-4"><label>Current medications</label><input value={profile.meds} onChange={(e) => setProfile({ ...profile, meds: e.target.value })} placeholder="e.g. None" /></div>
            <div className="field mb-4"><label>Ongoing conditions</label><input value={profile.conditions} onChange={(e) => setProfile({ ...profile, conditions: e.target.value })} placeholder="e.g. None" /></div>
            <div className="flex items-center gap-3"><button onClick={saveProfile} className="btn">Save changes</button>{saved && <span className="text-sm font-semibold text-[#3B6E86]">Saved ✓</span>}</div>
            <p className="text-xs text-muted mt-5">Insurance &amp; ID verification are added with the certified records system once wired by Care Haus.</p>
          </div>
        )}
      </main>
    </>
  );
}
