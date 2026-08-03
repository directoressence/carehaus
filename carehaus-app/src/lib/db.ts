"use client";

/**
 * Care Haus data layer.
 *
 * Today: persists to the browser (localStorage) so the app runs end-to-end with
 * zero setup. The interface below is intentionally identical to a Supabase-backed
 * implementation — when NEXT_PUBLIC_SUPABASE_URL/ANON_KEY are set, swap the bodies
 * for Supabase Auth + a `bookings` table (see supabase/schema.sql). Nothing else changes.
 */

export type User = {
  id: string; name: string; email: string; phone?: string; created: number;
  // progressive patient profile (medical intake / CRM record)
  dob?: string; address?: string; pharmacy?: string;
  allergies?: string; conditions?: string; meds?: string;
};
export type Appointment = {
  id: string; userId: string | null; name: string; email: string; phone: string;
  service: string; price: number; provider: string; date: string; time: string;
  mode?: "Virtual" | "In-person"; note?: string; reason?: string; assignedTo?: string;
  status: "Pending" | "Confirmed" | "Cancelled"; created: number;
};

export type Prescription = {
  id: string; userId: string | null; apptId?: string;
  patient: string; email: string; medication: string; instructions: string;
  provider: string; status: "Issued" | "Sent to pharmacy" | "Delivered"; created: number;
};

export type ClinicalNote = {
  id: string; userId: string | null; apptId?: string;
  patient: string; email: string; provider: string;
  subjective: string; objective: string; assessment: string; plan: string; created: number;
};

export type Message = { id: string; userId: string; from: "you" | "care"; text: string; created: number };
export type AuditEntry = { id: string; ts: number; actor: string; action: string; detail?: string };

export type Referral = {
  id: string; physician: string; clinic: string; physicianEmail: string;
  patientName: string; patientContact: string; reason: string;
  urgency: "Routine" | "Soon" | "Urgent"; status: "Submitted" | "Reviewing" | "Accepted" | "Declined"; created: number;
};
export type PatientDoc = { id: string; userId: string; name: string; kind: string; created: number };

const K = (k: string) => `ch_${k}`;
const read = <T,>(k: string, d: T): T => {
  if (typeof window === "undefined") return d;
  try { const v = localStorage.getItem(K(k)); return v ? (JSON.parse(v) as T) : d; } catch { return d; }
};
const write = (k: string, v: unknown) => { if (typeof window !== "undefined") localStorage.setItem(K(k), JSON.stringify(v)); };
const hash = (s: string) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(16); };
const uid = (p: string) => p + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);

type StoredUser = User & { pass: string };
type Session = { id: string; name: string; email: string };

export const db = {
  // ---- auth ----
  users(): StoredUser[] { return read<StoredUser[]>("users", []); },
  session(): Session | null { return read<Session | null>("session", null); },
  currentUser(): User | null {
    const s = this.session(); if (!s) return null;
    return this.users().find((u) => u.id === s.id) ?? null;
  },
  isAuthed(): boolean { return !!this.session(); },
  _setSession(u: StoredUser): User { write("session", { id: u.id, name: u.name, email: u.email }); return u; },

  signup(input: { name: string; email: string; password: string }): User {
    const email = input.email.trim().toLowerCase();
    const users = this.users();
    if (users.find((u) => u.email === email)) throw new Error("An account with that email already exists. Try logging in.");
    const u: StoredUser = { id: uid("u"), name: input.name.trim(), email, pass: hash(input.password), phone: "", created: Date.now() };
    users.push(u); write("users", users); this.log("Account created", "", email); return this._setSession(u);
  },
  login(input: { email: string; password: string }): User {
    const email = input.email.trim().toLowerCase();
    const u = this.users().find((x) => x.email === email);
    if (!u || u.pass !== hash(input.password)) throw new Error("Email or password is incorrect.");
    this.log("Logged in", "", email); return this._setSession(u);
  },
  upsertAuth(input: { name: string; email: string; password: string }): User {
    const email = input.email.trim().toLowerCase();
    return this.users().find((x) => x.email === email)
      ? this.login({ email, password: input.password })
      : this.signup(input);
  },
  logout() { if (typeof window !== "undefined") localStorage.removeItem(K("session")); },
  updateProfile(patch: Partial<Omit<User, "id" | "created" | "email">>) {
    const s = this.session(); if (!s) return;
    const users = this.users(); const u = users.find((x) => x.id === s.id);
    if (u) { Object.assign(u, patch); write("users", users); write("session", { id: u.id, name: u.name, email: u.email }); }
  },
  userByEmail(email: string): User | undefined { return this.users().find((u) => u.email === email); },

  // ---- appointments ----
  appts(): Appointment[] { return read<Appointment[]>("appts", []); },
  book(a: Omit<Appointment, "id" | "userId" | "status" | "created">): Appointment {
    const s = this.session();
    const rec: Appointment = { id: uid("a"), userId: s ? s.id : null, status: "Pending", created: Date.now(), ...a };
    const all = this.appts(); all.push(rec); write("appts", all); this.log("Appointment booked", `${rec.service} · ${rec.date} ${rec.time}`); return rec;
  },
  myAppts(): Appointment[] {
    const s = this.session(); if (!s) return [];
    return this.appts().filter((a) => a.userId === s.id).sort((x, y) => y.created - x.created);
  },
  allAppts(): Appointment[] { return this.appts().slice().sort((x, y) => y.created - x.created); },
  setStatus(id: string, status: Appointment["status"]) {
    const all = this.appts(); const r = all.find((x) => x.id === id); if (r) { r.status = status; write("appts", all); }
  },
  reschedule(id: string, date: string, time: string) {
    const all = this.appts(); const r = all.find((x) => x.id === id);
    if (r) { r.date = date; r.time = time; r.status = "Pending"; write("appts", all); this.log("Appointment rescheduled", `${date} · ${time}`); }
  },
  assign(id: string, who: string) {
    const all = this.appts(); const r = all.find((x) => x.id === id); if (r) { r.assignedTo = who; write("appts", all); this.log("Clinician assigned", who); }
  },

  // ---- prescriptions (EHR) ----
  rx(): Prescription[] { return read<Prescription[]>("rx", []); },
  prescribe(p: Omit<Prescription, "id" | "status" | "created">): Prescription {
    const rec: Prescription = { id: uid("rx"), status: "Issued", created: Date.now(), ...p };
    const all = this.rx(); all.push(rec); write("rx", all); this.log("Prescription issued", `${rec.medication} → ${rec.patient}`); return rec;
  },
  myRx(): Prescription[] {
    const s = this.session(); if (!s) return [];
    return this.rx().filter((r) => r.userId === s.id).sort((a, b) => b.created - a.created);
  },
  allRx(): Prescription[] { return this.rx().slice().sort((a, b) => b.created - a.created); },
  rxSetStatus(id: string, status: Prescription["status"]) {
    const all = this.rx(); const r = all.find((x) => x.id === id); if (r) { r.status = status; write("rx", all); }
  },

  // ---- clinical notes (EMR) ----
  notes(): ClinicalNote[] { return read<ClinicalNote[]>("notes", []); },
  addNote(n: Omit<ClinicalNote, "id" | "created">): ClinicalNote {
    const rec: ClinicalNote = { id: uid("n"), created: Date.now(), ...n };
    const all = this.notes(); all.push(rec); write("notes", all); this.log("Clinical note added", `patient: ${rec.patient}`); return rec;
  },

  // ---- per-patient chart helpers (keyed by email) ----
  apptsForEmail(email: string) { return this.appts().filter((a) => a.email === email).sort((a, b) => b.created - a.created); },
  rxForEmail(email: string) { return this.rx().filter((r) => r.email === email).sort((a, b) => b.created - a.created); },
  notesForEmail(email: string) { return this.notes().filter((n) => n.email === email).sort((a, b) => b.created - a.created); },

  // ---- invoices / payments (demo) ----
  paidIds(): string[] { return read<string[]>("paid", []); },
  isPaid(id: string) { return this.paidIds().includes(id); },
  pay(id: string) { const p = this.paidIds(); if (!p.includes(id)) { p.push(id); write("paid", p); this.log("Invoice paid", id); } },

  // ---- secure messaging (check-ins) ----
  msgs(): Message[] { return read<Message[]>("msgs", []); },
  myMessages(): Message[] { const s = this.session(); if (!s) return []; return this.msgs().filter((m) => m.userId === s.id).sort((a, b) => a.created - b.created); },
  sendMessage(text: string) {
    const s = this.session(); if (!s || !text.trim()) return;
    const all = this.msgs();
    all.push({ id: uid("m"), userId: s.id, from: "you", text: text.trim(), created: Date.now() });
    all.push({ id: uid("m"), userId: s.id, from: "care", text: "Thanks for your message — a member of your care team will reply shortly. If this is urgent, please call 911 or your local emergency number.", created: Date.now() + 1 });
    write("msgs", all);
    this.log("Message sent to care team");
  },

  // ---- referrals (referring-physician portal) ----
  referrals(): Referral[] { return read<Referral[]>("referrals", []); },
  addReferral(r: Omit<Referral, "id" | "status" | "created">): Referral {
    const rec: Referral = { id: uid("ref"), status: "Submitted", created: Date.now(), ...r };
    const all = this.referrals(); all.push(rec); write("referrals", all);
    this.log("Referral received", `${rec.patientName} ← Dr. ${rec.physician}`, "Referral portal"); return rec;
  },
  allReferrals(): Referral[] { return this.referrals().slice().sort((a, b) => b.created - a.created); },
  referralsByEmail(email: string): Referral[] { return this.referrals().filter((r) => r.physicianEmail.toLowerCase() === email.trim().toLowerCase()).sort((a, b) => b.created - a.created); },
  referralSetStatus(id: string, status: Referral["status"]) {
    const all = this.referrals(); const r = all.find((x) => x.id === id); if (r) { r.status = status; write("referrals", all); this.log("Referral updated", `${r.patientName} → ${status}`); }
  },

  // ---- document vault (demo) ----
  docs(): PatientDoc[] { return read<PatientDoc[]>("docs", []); },
  myDocs(): PatientDoc[] { const s = this.session(); if (!s) return []; return this.docs().filter((d) => d.userId === s.id).sort((a, b) => b.created - a.created); },
  addDoc(name: string, kind: string) {
    const s = this.session(); if (!s || !name.trim()) return;
    const all = this.docs(); all.push({ id: uid("doc"), userId: s.id, name: name.trim(), kind, created: Date.now() }); write("docs", all);
    this.log("Document uploaded", name.trim());
  },

  // ---- audit log (compliance) ----
  // _actor: the currently signed-in staff member (set on staff login). When present,
  // staff-side actions are attributed to the real person rather than a generic role.
  _actor: "",
  actAs(name: string) { this._actor = name; },
  clearActor() { this._actor = ""; },
  audit(): AuditEntry[] { return read<AuditEntry[]>("audit", []); },
  log(action: string, detail = "", actor = "") {
    const s = this.session();
    const who = actor || this._actor || (s ? s.email : "system");
    const all = this.audit();
    all.push({ id: uid("e"), ts: Date.now(), actor: who, action, detail });
    write("audit", all);
  },
  auditRecent(n = 60): AuditEntry[] { return this.audit().slice().sort((a, b) => b.ts - a.ts).slice(0, n); },
};
