"use client";

/**
 * Care Haus staff identity layer.
 *
 * This is the "who logs in" part. Instead of one shared password + self-selected
 * role, each staff member is a real account: their credentials fix their role,
 * department and permissions, and every action they take is attributed to them in
 * the audit log. In production this is Keycloak (per-user accounts + MFA + SSO);
 * here it's a seeded directory so the access model is demonstrable.
 */

import { db } from "@/lib/db";

export type StaffMember = {
  id: string; name: string; email: string; password: string;
  role: string; title: string; dept: string; license?: string; status: "On shift" | "Off today" | "Remote";
  active?: boolean; provisioned?: boolean;
};

// Seeded staff directory — the people who actually run Care Haus.
// (Demo passwords shown on the sign-in screen; in production these are MFA-protected SSO accounts.)
export const STAFF_DIRECTORY: StaffMember[] = [
  { id: "s1", name: "Dr. A. Okafor", email: "a.okafor@carehaus.co", password: "demo", role: "clinician", title: "Physician", dept: "Clinical", license: "CA · NY", status: "On shift" },
  { id: "s2", name: "Dr. M. Reyes", email: "m.reyes@carehaus.co", password: "demo", role: "clinician", title: "Physician", dept: "Clinical", license: "CA · TX", status: "On shift" },
  { id: "s3", name: "Dr. S. Patel", email: "s.patel@carehaus.co", password: "demo", role: "clinician", title: "Physician", dept: "Clinical", license: "CA · FL", status: "Off today" },
  { id: "s4", name: "J. Lin, RN", email: "j.lin@carehaus.co", password: "demo", role: "practitioner", title: "Registered nurse", dept: "Clinical", license: "RN · CA", status: "On shift" },
  { id: "s5", name: "Maria Santos", email: "m.santos@carehaus.co", password: "demo", role: "receptionist", title: "Front-desk coordinator", dept: "Front office", status: "On shift" },
  { id: "s6", name: "R. Daniels, PharmD", email: "r.daniels@carehaus.co", password: "demo", role: "pharmacy", title: "Pharmacist", dept: "Pharmacy", license: "PharmD", status: "On shift" },
  { id: "s7", name: "D. Cole", email: "d.cole@carehaus.co", password: "demo", role: "finance", title: "Billing & AR lead", dept: "Finance", status: "On shift" },
  { id: "s8", name: "T. Morales", email: "t.morales@carehaus.co", password: "demo", role: "marketing", title: "Growth lead", dept: "Marketing", status: "Remote" },
  { id: "s9", name: "Practice Admin", email: "admin@carehaus.co", password: "demo", role: "admin", title: "Practice administrator", dept: "Operations", status: "On shift" },
];

const SKEY = "staff_user";
const LKEY = "staff_lastlogin";
const CKEY = "staff_custom"; // admin-provisioned accounts
const AKEY = "staff_active"; // active/deactivated overrides {email: boolean}
const ls = () => (typeof window === "undefined" ? null : window.localStorage);
const ss = () => (typeof window === "undefined" ? null : window.sessionStorage);

// Full directory = seeded accounts + accounts an admin has provisioned.
export function allStaff(): StaffMember[] {
  const custom: StaffMember[] = JSON.parse(ls()?.getItem("ch_" + CKEY) || "[]");
  const overrides: Record<string, boolean> = JSON.parse(ls()?.getItem("ch_" + AKEY) || "{}");
  return [...STAFF_DIRECTORY, ...custom].map((s) => ({ ...s, active: overrides[s.email] !== undefined ? overrides[s.email] : s.active !== false }));
}
// Admin provisions a new login (this is the "who assigns accounts" answer).
export function addStaff(input: { name: string; email: string; role: string; title: string; dept: string }): StaffMember | { error: string } {
  const email = input.email.trim().toLowerCase();
  if (!input.name.trim() || !email) return { error: "Name and email required." };
  if (allStaff().some((s) => s.email.toLowerCase() === email)) return { error: "An account with that email already exists." };
  const custom: StaffMember[] = JSON.parse(ls()?.getItem("ch_" + CKEY) || "[]");
  const m: StaffMember = { id: "c" + Date.now().toString(36), name: input.name.trim(), email, password: "demo", role: input.role, title: input.title || input.role, dept: input.dept || "—", status: "On shift", active: true, provisioned: true };
  custom.push(m); ls()?.setItem("ch_" + CKEY, JSON.stringify(custom));
  db.log("Staff account provisioned", `${m.name} · ${m.role}`);
  return m;
}
export function setStaffActive(email: string, active: boolean) {
  const overrides: Record<string, boolean> = JSON.parse(ls()?.getItem("ch_" + AKEY) || "{}");
  overrides[email] = active; ls()?.setItem("ch_" + AKEY, JSON.stringify(overrides));
  db.log(active ? "Staff account reactivated" : "Staff account deactivated", email);
}

export function staffLogin(email: string, password: string): StaffMember | null {
  const m = allStaff().find((s) => s.email.toLowerCase() === email.trim().toLowerCase() && s.password === password);
  if (!m) return null;
  if (m.active === false) { db.log("Sign-in blocked (account deactivated)", m.name); return null; }
  ss()?.setItem("ch_" + SKEY, m.email);
  const map = JSON.parse(ls()?.getItem("ch_" + LKEY) || "{}");
  map[m.email] = Date.now();
  ls()?.setItem("ch_" + LKEY, JSON.stringify(map));
  db.actAs(`${m.name} · ${m.title}`);
  db.log("Signed in", `${m.dept}`, m.name);
  return m;
}
export function currentStaff(): StaffMember | null {
  const e = ss()?.getItem("ch_" + SKEY);
  return e ? allStaff().find((s) => s.email === e) || null : null;
}
export function staffLogout() {
  const m = currentStaff();
  if (m) db.log("Signed out", "", m.name);
  ss()?.removeItem("ch_" + SKEY);
  db.clearActor();
}
export function lastLogin(email: string): number | null {
  const map = JSON.parse(ls()?.getItem("ch_" + LKEY) || "{}");
  return map[email] || null;
}
