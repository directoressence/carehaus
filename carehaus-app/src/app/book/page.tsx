"use client";
import { Suspense, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Nav from "@/components/Nav";
import DemoNotice from "@/components/DemoNotice";
import { db } from "@/lib/db";
import { SERVICES, CATEGORIES, PROVIDER, priceLabel, type Service, type Mode } from "@/lib/services";

const PROVIDERS = ["First available", PROVIDER, "Care Team"];
const TIMES = ["9:00 am", "9:30 am", "10:00 am", "10:30 am", "11:00 am", "11:30 am", "1:00 pm", "1:30 pm", "2:00 pm", "2:30 pm", "3:00 pm", "3:30 pm"];
const hashStr = (s: string) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
const iso = (d: Date) => d.toISOString().slice(0, 10);
const isAvail = (d: Date) => d.getDay() !== 0 && hashStr(iso(d)) % 10 > 2;
const fmtDate = (s: string) => new Date(s + "T00:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

const subscribe = () => () => {};
const sessionSnapshot = () => window.localStorage.getItem("ch_session") || "";

function BookPageContent() {
  const searchParams = useSearchParams();
  const session = useSyncExternalStore(subscribe, sessionSnapshot, () => "");
  const me = session ? db.currentUser() : null;
  const initialService = SERVICES.find((item) => item.slug === searchParams.get("service")) ?? null;
  const [svc, setSvc] = useState<Service | null>(initialService);
  const [mode, setMode] = useState<Mode>("Virtual");
  const [provider, setProvider] = useState(PROVIDERS[0]);
  const [monthOffset, setMonthOffset] = useState(0);
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [details, setDetails] = useState({ name: "", email: "", phone: "", password: "" });
  const [intake, setIntake] = useState({ reason: "", allergies: "", meds: "" });
  const [consent, setConsent] = useState({ telehealth: false, sms: false }); // telehealth required; SMS opt-in optional (TCPA)
  const [done, setDone] = useState<null | { service: string; provider: string; when: string; price: number; mode: Mode }>(null);
  const [err, setErr] = useState("");

  const pick = (s: Service) => { setSvc(s); setMode(s.modes[0]); };
  const grid = useMemo(() => {
    const now = new Date(); const base = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
    const title = base.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    const firstDow = (base.getDay() + 6) % 7;
    const days = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
    const cells: ({ date: Date; avail: boolean } | null)[] = [];
    for (let i = 0; i < firstDow; i++) cells.push(null);
    for (let d = 1; d <= days; d++) {
      const dt = new Date(base.getFullYear(), base.getMonth(), d);
      const past = dt < new Date(now.getFullYear(), now.getMonth(), now.getDate());
      cells.push({ date: dt, avail: !past && isAvail(dt) });
    }
    return { title, cells };
  }, [monthOffset]);

  const total = svc?.price ?? 0;
  const ready = svc && date && time;

  const confirm = (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    if (!ready) { setErr("Pick a treatment, date and time first."); return; }
    if (!details.name.trim() || !details.phone.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email)) { setErr("Please complete your details with a valid email."); return; }
    if (!db.isAuthed() && details.password.length < 4) { setErr("Create a password (4+ characters) to save your booking."); return; }
    if (!consent.telehealth) { setErr("Please review and accept the Telehealth Informed Consent to continue."); return; }
    try {
      if (!db.isAuthed()) db.upsertAuth({ name: details.name, email: details.email, password: details.password });
      db.updateProfile({ phone: details.phone, allergies: intake.allergies, meds: intake.meds });
      const rec = db.book({ name: details.name, email: details.email, phone: details.phone, service: svc!.name, price: total, provider, mode, date: date!, time: time!, reason: intake.reason });
      setDone({ service: rec.service, provider: rec.provider, when: `${fmtDate(rec.date)} · ${rec.time}`, price: rec.price, mode });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (ex) { setErr((ex as Error).message); }
  };

  if (done) return (
    <>
      <Nav />
      <div className="max-w-[560px] mx-auto px-6 py-16 text-center">
        <div className="w-[72px] h-[72px] rounded-full bg-clay-soft text-clay-dark text-4xl flex items-center justify-center mx-auto mb-5">✓</div>
        <h1 className="text-3xl mb-2">Demo booking saved</h1>
        <p className="text-body">This simulated visit is stored only in this browser. It has not been sent to a clinic or provider.</p>
        <DemoNotice context="booking" className="my-5 text-left" />
        <div className="card bg-surface p-5 my-6 text-left max-w-[360px] mx-auto">
          {[["Treatment", done.service], ["Visit", done.mode], ["Provider", done.provider], ["When", done.when], ["Total", `$${done.price}`]].map(([k, v]) => (
            <div key={k} className="flex justify-between py-1.5 text-sm"><span className="text-muted">{k}</span><span className="font-bold text-ink">{v}</span></div>
          ))}
        </div>
        <div className="flex gap-3 justify-center">
          <Link href="/account" className="btn">View my appointments</Link>
          <Link href="/" className="btn btn-ghost">Back home</Link>
        </div>
      </div>
    </>
  );

  return (
    <>
      <Nav />
      <div className="max-w-[1120px] mx-auto px-6 sm:px-10">
        <div className="text-center pt-10 pb-2">
          <span className="tag">Plan a visit</span>
          <h1 className="text-[clamp(28px,4vw,40px)] my-3">Book your visit</h1>
          <p className="text-muted">Explore the visit flow using fictional details. No appointment will be transmitted.</p>
          <DemoNotice context="booking" compact className="max-w-[680px] mx-auto mt-4 text-left" />
        </div>

        <div className="grid lg:grid-cols-[1fr_330px] gap-6 items-start pb-20 pt-6">
          <div className="space-y-5">
            {/* service */}
            <div className="card p-6">
              <h2 className="text-lg mb-1">1 · Choose a treatment</h2>
              <p className="text-muted text-sm mb-4">The catalogue defines whether a future request needs an appointment or clinician review.</p>
              {CATEGORIES.map((cat) => (
                <div key={cat} className="mb-4 last:mb-0">
                  <div className="text-xs font-bold uppercase tracking-wide text-muted mb-2">{cat}</div>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {SERVICES.filter((s) => s.cat === cat).map((s) => (
                      <button key={s.slug} onClick={() => pick(s)} className={`text-left border-[1.5px] rounded-xl p-3.5 flex justify-between gap-2 transition ${svc?.slug === s.slug ? "border-clay bg-clay-soft" : "border-line hover:border-clay"}`}>
                        <span className="font-semibold text-ink text-sm">{s.name}</span>
                        <span className="font-serif font-semibold text-clay-dark whitespace-nowrap text-sm">{priceLabel(s)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              {svc && (
                <div className="mt-4 pt-4 border-t border-line">
                  <div className="text-[13px] font-bold text-ink mb-2.5">Visit type</div>
                  <div className="flex gap-2.5 flex-wrap mb-4">
                    {svc.modes.map((m) => (
                      <button key={m} onClick={() => setMode(m)} className={`border-[1.5px] rounded-full px-4 py-2 text-sm font-semibold transition ${mode === m ? "border-clay bg-clay-soft text-ink" : "border-line text-body hover:border-clay"}`}>{m === "Virtual" ? "🎥 Virtual" : "🏥 In person"}</button>
                    ))}
                  </div>
                  <div className="text-[13px] font-bold text-ink mb-2.5">Provider</div>
                  <div className="flex gap-2.5 flex-wrap">
                    {PROVIDERS.map((p) => (
                      <button key={p} onClick={() => setProvider(p)} className={`border-[1.5px] rounded-full px-4 py-2 text-sm font-semibold transition ${provider === p ? "border-clay bg-clay-soft text-ink" : "border-line text-body hover:border-clay"}`}>{p}</button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* intake */}
            <div className="card p-6">
              <h2 className="text-lg mb-1">2 · About your visit</h2>
              <p className="text-muted text-sm mb-4">Use fictional information to demonstrate how an intake would prepare a clinician.</p>
              <div className="field mb-3"><label>What would you like help with?</label><textarea rows={2} value={intake.reason} onChange={(e) => setIntake({ ...intake, reason: e.target.value })} placeholder="Briefly describe your symptoms or reason for the visit…" /></div>
              <div className="grid sm:grid-cols-2 gap-3.5">
                <div className="field"><label>Allergies</label><input value={intake.allergies} onChange={(e) => setIntake({ ...intake, allergies: e.target.value })} placeholder="e.g. Penicillin — or None" /></div>
                <div className="field"><label>Current medications</label><input value={intake.meds} onChange={(e) => setIntake({ ...intake, meds: e.target.value })} placeholder="e.g. None" /></div>
              </div>
            </div>

            {/* calendar */}
            <div className="card p-6">
              <h2 className="text-lg mb-1">3 · Pick a date &amp; time</h2>
              <p className="text-muted text-sm mb-4">Clay dots show days with availability.</p>
              <div className="flex items-center justify-between mb-3">
                <button onClick={() => setMonthOffset((m) => Math.max(0, m - 1))} className="btn btn-sm btn-ghost" disabled={monthOffset === 0}>‹</button>
                <div className="font-serif font-semibold text-ink">{grid.title}</div>
                <button onClick={() => setMonthOffset((m) => m + 1)} className="btn btn-sm btn-ghost">›</button>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted font-semibold mb-1">{["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <div key={i}>{d}</div>)}</div>
              <div className="grid grid-cols-7 gap-1">
                {grid.cells.map((c, i) => c === null ? <div key={i} /> : (
                  <button key={i} disabled={!c.avail} onClick={() => { setDate(iso(c.date)); setTime(null); }}
                    className={`aspect-square rounded-lg text-sm font-semibold relative transition ${date === iso(c.date) ? "bg-clay text-white" : c.avail ? "hover:bg-clay-soft text-ink" : "text-muted/40 cursor-default"}`}>
                    {c.date.getDate()}
                    {c.avail && date !== iso(c.date) && <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-clay" />}
                  </button>
                ))}
              </div>
              {date && (
                <div className="mt-5">
                  <div className="text-[13px] font-bold text-ink mb-2.5">Available times · {fmtDate(date)}</div>
                  <div className="grid grid-cols-4 gap-2.5">
                    {TIMES.map((t) => { const off = hashStr(date + t) % 10 < 2; return (
                      <button key={t} disabled={off} onClick={() => setTime(t)} className={`border-[1.5px] rounded-lg py-2.5 text-sm font-semibold transition ${time === t ? "bg-clay border-clay text-white" : off ? "opacity-30 line-through cursor-default border-line" : "border-line hover:border-clay text-body"}`}>{t}</button>
                    ); })}
                  </div>
                </div>
              )}
            </div>

            {/* details */}
            <form onSubmit={confirm} className="card p-6">
              <h2 className="text-lg mb-1">4 · Your details</h2>
              <p className="text-muted text-sm mb-4">{me ? `A demo session is active for ${me.email}. Confirm fictional details below.` : "This creates a browser-local demo account so you can explore the patient portal."}</p>
              <div className="grid sm:grid-cols-2 gap-3.5">
                <div className="field"><label>Full name</label><input value={details.name} onChange={(e) => setDetails({ ...details, name: e.target.value })} placeholder="Jane Doe" /></div>
                <div className="field"><label>Phone</label><input value={details.phone} onChange={(e) => setDetails({ ...details, phone: e.target.value })} placeholder="(310) 555-0142" /></div>
              </div>
              <div className="field mt-3.5"><label>Email</label><input type="email" value={details.email} onChange={(e) => setDetails({ ...details, email: e.target.value })} placeholder="jane@email.com" /></div>
              {!me && <div className="field mt-3.5"><label>Create a password</label><input name="new-password" autoComplete="new-password" type="password" value={details.password} onChange={(e) => setDetails({ ...details, password: e.target.value })} placeholder="At least 4 characters" /></div>}

              <div className="mt-4 space-y-3 border-t border-line pt-4">
                <label className="flex gap-2.5 text-[13px] text-body cursor-pointer">
                  <input type="checkbox" checked={consent.telehealth} onChange={(e) => setConsent({ ...consent, telehealth: e.target.checked })} className="mt-0.5 flex-none accent-clay w-4 h-4" />
                  <span>I have read and agree to the <Link href="/legal#telehealth-consent" className="text-clay font-semibold underline">Telehealth Informed Consent</Link>. I understand virtual care involves electronic transmission of my medical information and does not replace 911 emergency services. <span className="text-muted">(required)</span></span>
                </label>
                <label className="flex gap-2.5 text-[13px] text-body cursor-pointer">
                  <input type="checkbox" checked={consent.sms} onChange={(e) => setConsent({ ...consent, sms: e.target.checked })} className="mt-0.5 flex-none accent-clay w-4 h-4" />
                  <span>By checking this box, I agree to receive automated text messages and care updates at the phone number provided. Message &amp; data rates may apply. Reply STOP to cancel. <span className="text-muted">(optional)</span></span>
                </label>
              </div>

              {err && <div className="bg-[#F8E7E1] text-[#9A4631] rounded-lg px-3.5 py-2.5 text-sm mt-4">{err}</div>}
              <button className="btn w-full mt-4" disabled={!ready}>Save demo booking</button>
              <p className="text-[11px] text-muted mt-3">See our <Link href="/legal#npp" className="underline hover:text-clay">Notice of Privacy Practices</Link> · <Link href="/legal#terms" className="underline hover:text-clay">Terms</Link></p>
            </form>
          </div>

          {/* summary */}
          <aside className="card p-6 lg:sticky lg:top-6">
            <h3 className="text-base mb-3.5">Your visit</h3>
            {[["Treatment", svc?.name ?? "Not selected"], ["Visit", svc ? mode : "—"], ["Provider", provider], ["Date", date ? fmtDate(date) : "—"], ["Time", time ?? "—"]].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-2.5 py-2.5 border-b border-dashed border-line text-sm"><span className="text-muted">{k}</span><span className={`font-semibold text-right ${v === "Not selected" || v === "—" ? "text-[#c9c0b2] font-normal" : "text-ink"}`}>{v}</span></div>
            ))}
            <div className="flex justify-between py-3.5 font-serif text-lg font-semibold text-ink"><span>Total</span><span>${total}</span></div>
            <div className="text-xs text-muted">Demo only: no appointment is sent and no payment method is collected.</div>
          </aside>
        </div>
      </div>
    </>
  );
}

export default function BookPage() {
  return <Suspense fallback={<div className="min-h-screen bg-cream" aria-label="Loading booking flow" />}><BookPageContent /></Suspense>;
}
