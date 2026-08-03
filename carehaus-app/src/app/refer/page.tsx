"use client";
import { useState } from "react";
import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { db, type Referral } from "@/lib/db";

const fmt = (n: number) => new Date(n).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const statusBadge: Record<Referral["status"], string> = {
  Submitted: "bg-[#FBF0DC] text-[#9A6A1E]", Reviewing: "bg-clay-soft text-clay-dark",
  Accepted: "bg-[#E6F0F5] text-[#3B6E86]", Declined: "bg-[#EFE8E5] text-[#9A8478]",
};

export default function ReferPage() {
  const [form, setForm] = useState({ physician: "", clinic: "", physicianEmail: "", patientName: "", patientContact: "", reason: "", urgency: "Routine" as Referral["urgency"] });
  const [done, setDone] = useState(false);
  const [lookupEmail, setLookupEmail] = useState("");
  const [results, setResults] = useState<Referral[] | null>(null);
  const set = (k: keyof typeof form, v: string) => setForm({ ...form, [k]: v });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.physician.trim() || !form.physicianEmail.trim() || !form.patientName.trim()) return;
    db.addReferral(form);
    setDone(true);
    setLookupEmail(form.physicianEmail);
    setResults(db.referralsByEmail(form.physicianEmail));
    setForm({ physician: "", clinic: "", physicianEmail: "", patientName: "", patientContact: "", reason: "", urgency: "Routine" });
  };
  const lookup = (e: React.FormEvent) => { e.preventDefault(); setResults(db.referralsByEmail(lookupEmail)); };

  return (
    <>
      <Nav />
      <header className="bg-surface border-b border-line">
        <div className="max-w-[920px] mx-auto px-6 sm:px-10 py-14">
          <span className="tag">For referring physicians</span>
          <h1 className="text-[clamp(30px,4.4vw,46px)] font-medium mt-4 mb-3 leading-[1.1]">Refer a patient to Care Haus</h1>
          <p className="text-lg text-body max-w-[560px]">A private, by-introduction practice. Submit a referral below and our care team reviews it directly — you&apos;ll be able to track its status here at any time.</p>
        </div>
      </header>

      <section className="py-12">
        <div className="max-w-[920px] mx-auto px-6 sm:px-10 grid lg:grid-cols-[1.2fr_0.8fr] gap-8 items-start">
          {/* form */}
          <form onSubmit={submit} className="card p-6">
            <h2 className="text-xl mb-4">New referral</h2>
            {done && <div className="mb-4 rounded-lg bg-[#E6F0F5] text-[#3B6E86] text-sm font-semibold px-4 py-3">Referral submitted. Our care team has it — track its status on the right.</div>}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="field"><label>Your name *</label><input value={form.physician} onChange={(e) => set("physician", e.target.value)} placeholder="Dr. Jane Smith" /></div>
              <div className="field"><label>Clinic / practice</label><input value={form.clinic} onChange={(e) => set("clinic", e.target.value)} placeholder="Westside Internal Medicine" /></div>
            </div>
            <div className="field mt-4"><label>Your email *</label><input type="email" value={form.physicianEmail} onChange={(e) => set("physicianEmail", e.target.value)} placeholder="you@clinic.com" /></div>
            <div className="grid sm:grid-cols-2 gap-4 mt-4">
              <div className="field"><label>Patient name *</label><input value={form.patientName} onChange={(e) => set("patientName", e.target.value)} placeholder="Patient full name" /></div>
              <div className="field"><label>Patient contact</label><input value={form.patientContact} onChange={(e) => set("patientContact", e.target.value)} placeholder="Phone or email" /></div>
            </div>
            <div className="field mt-4"><label>Reason for referral</label><textarea rows={3} value={form.reason} onChange={(e) => set("reason", e.target.value)} placeholder="Brief clinical context — kept confidential." /></div>
            <div className="field mt-4"><label>Urgency</label>
              <select value={form.urgency} onChange={(e) => set("urgency", e.target.value)} className="w-full border-[1.5px] border-line rounded-lg px-3.5 py-2.5 text-sm bg-white outline-none focus:border-clay">
                <option>Routine</option><option>Soon</option><option>Urgent</option>
              </select>
            </div>
            <button className="btn mt-5">Submit referral</button>
            <p className="text-xs text-muted mt-4">Demo intake — no real patient data should be entered. A certified, BAA-covered referral channel is wired in by Care Haus before go-live.</p>
          </form>

          {/* status tracker */}
          <div className="space-y-5">
            <div className="card p-6">
              <h2 className="text-lg mb-1">Track your referrals</h2>
              <p className="text-sm text-muted mb-4">Enter the email you referred with to see status.</p>
              <form onSubmit={lookup} className="flex gap-2">
                <input type="email" value={lookupEmail} onChange={(e) => setLookupEmail(e.target.value)} placeholder="you@clinic.com" className="flex-1 border-[1.5px] border-line rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-clay" />
                <button className="btn btn-sm" type="submit">Check</button>
              </form>
            </div>
            {results && (
              <div className="card overflow-hidden">
                <div className="px-5 py-3 border-b border-line font-semibold text-ink text-sm">Your referrals ({results.length})</div>
                {results.length === 0 ? <div className="px-5 py-8 text-center text-muted text-sm">No referrals found for that email yet.</div> : (
                  <div className="divide-y divide-line">
                    {results.map((r) => (
                      <div key={r.id} className="px-5 py-3">
                        <div className="flex justify-between items-center gap-2">
                          <span className="font-semibold text-ink">{r.patientName}</span>
                          <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${statusBadge[r.status]}`}>{r.status}</span>
                        </div>
                        <div className="text-xs text-muted mt-0.5">{r.urgency} · submitted {fmt(r.created)}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            <div className="card p-5 text-sm text-body"><span className="font-semibold text-ink">Prefer to talk?</span> Existing referring partners can reach our team directly — <Link href="/account?tab=messages" className="text-clay font-semibold">message us here</Link>.</div>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}
