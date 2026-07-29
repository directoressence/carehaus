/**
 * Care Haus → Cerbo EHR adapter (SERVER-SIDE ONLY).
 *
 * Maps every Care Haus feature to Cerbo's real REST API (the spec at
 * https://{tenant}.md-hq.com/api/v1). This is the drop-in replacement for the
 * local mock in lib/emr.ts: once a Cerbo sandbox key exists, set the three env
 * vars below and call these functions from a backend route — no UI changes.
 *
 * IMPORTANT
 * - Cerbo uses HTTP Basic auth and is server-side only. Credentials must NEVER
 *   reach the browser. This module throws if it detects a browser context.
 * - The current site is a static export with no backend, so these functions are
 *   the wiring waiting for a server (a Next API route, a serverless function, or
 *   a small Node service) plus credentials. Nothing here calls Cerbo until then.
 * - Auth, encryption-in-transit (HTTPS), IP allow-listing and a signed BAA are
 *   required before any real patient data flows.
 */

const CONFIG = {
  tenant: process.env.CERBO_TENANT || "", // e.g. "care-haus" → https://care-haus.md-hq.com
  user: process.env.CERBO_API_USER || "",
  pass: process.env.CERBO_API_PASS || "",
};
const baseUrl = () => `https://${CONFIG.tenant}.md-hq.com/api/v1`;
export const cerboConfigured = () => Boolean(CONFIG.tenant && CONFIG.user && CONFIG.pass);

type Json = Record<string, unknown>;
export interface CerboList<T = Json> { object: string; total_count?: number; has_more?: boolean; data: T[] }

const qs = (params?: Record<string, string | number | boolean | undefined>) => {
  if (!params) return "";
  const p = Object.entries(params).filter(([, v]) => v !== undefined && v !== "").map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`);
  return p.length ? `?${p.join("&")}` : "";
};

/** Core request helper — builds the Basic auth header and returns parsed JSON. */
async function cerbo<T = Json>(method: "GET" | "POST" | "PATCH" | "DELETE", path: string, opts: { query?: Record<string, string | number | boolean | undefined>; body?: unknown } = {}): Promise<T> {
  if (typeof window !== "undefined") throw new Error("cerbo adapter is server-side only — never call it from the browser.");
  if (!cerboConfigured()) throw new Error("Cerbo not configured. Set CERBO_TENANT, CERBO_API_USER, CERBO_API_PASS.");
  const auth = Buffer.from(`${CONFIG.user}:${CONFIG.pass}`).toString("base64");
  const res = await fetch(`${baseUrl()}${path}${qs(opts.query)}`, {
    method,
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  if (!res.ok) throw new Error(`Cerbo ${method} ${path} → ${res.status} ${await res.text().catch(() => "")}`);
  return (await res.json()) as T;
}

// ---------------------------------------------------------------------------
// Patients  (signup, profile, lookup)
// ---------------------------------------------------------------------------
export const patients = {
  list: (p?: { limit?: number; offset?: number; status?: boolean }) => cerbo<CerboList>("GET", "/patients", { query: p }),
  get: (ptId: number) => cerbo("GET", `/patients/${ptId}`),
  searchByEmail: (email: string) => cerbo<CerboList>("GET", "/patients/search", { query: { email } }),
  create: (b: { first_name: string; last_name: string; dob: string; sex: "M" | "F" | "?" }) => cerbo("POST", "/patients", { body: b }),
  update: (ptId: number, patch: Json) => cerbo("PATCH", `/patients/${ptId}`, { body: patch }),
  inviteToPortal: (ptId: number) => cerbo("POST", `/patients/${ptId}/portal/invite`),
  validatePortalLogin: (username: string, password: string) => cerbo("POST", "/patients/portal/validate_credentials", { body: { username, password } }),
};

// ---------------------------------------------------------------------------
// Appointments  (booking, reschedule, check-in, cancel, availability, reminders)
// ---------------------------------------------------------------------------
export const appointments = {
  list: (p: { start_date: string; end_date: string; provider_id?: number; pt_id?: number; status?: string }) => cerbo<CerboList>("GET", "/appointments", { query: p }),
  get: (id: number) => cerbo("GET", `/appointments/${id}`),
  create: (b: { start_date_time: string; end_date_time: string; provider_ids: number[]; pt_id?: number; appointment_type: string; title: string; appointment_note: string; telemedicine?: boolean }) => cerbo("POST", "/appointments", { body: b }),
  update: (id: number, patch: { start_date_time?: string; end_date_time?: string; status?: string; appointment_note?: string }) => cerbo("PATCH", `/appointments/${id}`, { body: patch }),
  checkIn: (id: number) => cerbo("PATCH", `/appointments/${id}`, { body: { status: "checked-in" } }),
  cancel: (id: number) => cerbo("PATCH", `/appointments/${id}`, { body: { status: "cancelled" } }),
  reschedule: (id: number, start_date_time: string, end_date_time: string) => cerbo("PATCH", `/appointments/${id}`, { body: { start_date_time, end_date_time } }),
  availability: (p: { start_date: string; end_date: string; provider_ids?: number[]; appointment_type_ids?: number[] }) => cerbo("GET", "/appointments/availability", { query: { start_date: p.start_date, end_date: p.end_date } }),
  sendSmsReminder: (id: number, b: { scheduled_datetime: string; text: string }) => cerbo("POST", `/appointments/${id}/reminders/sms`, { body: b }),
  sendEmailReminder: (id: number, b: { scheduled_datetime: string; subject: string; text: string }) => cerbo("POST", `/appointments/${id}/reminders/email`, { body: b }),
};

// ---------------------------------------------------------------------------
// Vitals  (nurse intake)
// ---------------------------------------------------------------------------
export const vitals = {
  addBp: (ptId: number, b: { systolic: string; diastolic: string; pulse?: string; comments?: string }) => cerbo("POST", `/patients/${ptId}/vitals/bp`, { body: b }),
  addWeight: (ptId: number, b: { weight: string; units: "lbs" | "kg"; comments?: string }) => cerbo("POST", `/patients/${ptId}/vitals/weight`, { body: b }),
  addHeight: (ptId: number, b: { height: string; units: "inches" | "cm"; comments?: string }) => cerbo("POST", `/patients/${ptId}/vitals/height`, { body: b }),
};

// ---------------------------------------------------------------------------
// Encounters  (clinician SOAP note — AI scribe output lands here)
// ---------------------------------------------------------------------------
export const encounters = {
  listForPatient: (ptId: number, p?: { type?: string; signed_only?: boolean }) => cerbo<CerboList>("GET", `/patients/${ptId}/encounters`, { query: p }),
  get: (id: number) => cerbo("GET", `/encounters/${id}`),
  create: (b: { pt_id: number; date_of_service: string; title: string; content: string; encounter_type: string; owner?: number }) => cerbo("POST", "/encounters", { body: b }),
};

// ---------------------------------------------------------------------------
// Drugs + Prescriptions  (inventory-synced prescribing, refill, discontinue)
// ---------------------------------------------------------------------------
export const rx = {
  searchDrugs: (term: string, p?: { limit?: number; "favorites-only"?: boolean }) => cerbo("GET", `/drugs/search/${encodeURIComponent(term)}`, { query: p }),
  frequencies: () => cerbo("GET", "/drugs/frequencies"),
  listForPatient: (ptId: number) => cerbo<CerboList>("GET", `/patients/${ptId}/rxs`),
  // queue a new prescription for clinician review (matches our human-in-the-loop)
  queue: (ptId: number, b: { drug_id: number; notes?: string }) => cerbo("POST", `/patients/${ptId}/rxs`, { query: { enqueue: true }, body: b }),
  // patient self-service refill → lands in the clinic queue
  refill: (ptId: number, b: { original_prescription_id: number; notes?: string; agreed_to_terms?: string }) => cerbo("POST", `/patients/${ptId}/rxs/refill`, { body: b }),
  // golden rule: discontinue, never delete
  discontinue: (ptId: number, rxId: number, b: { discontinued_reason: string; discontinued_date?: string }) => cerbo("PATCH", `/patients/${ptId}/rxs/${rxId}/discontinue`, { body: b }),
};

// ---------------------------------------------------------------------------
// Tasks  (the smart queue / auto-routing — assign to a provider with priority)
// ---------------------------------------------------------------------------
export const tasks = {
  list: (p?: { limit?: number; offset?: number }) => cerbo<CerboList>("GET", "/tasks", { query: p }),
  get: (id: number) => cerbo("GET", `/tasks/${id}`),
  create: (b: { dr_id: number; subject: string; priority: "low" | "normal" | "high"; notes?: string; pt_id?: number; due_date?: string }) => cerbo("POST", "/tasks", { body: b }),
  complete: (id: number, completed_on: string) => cerbo("PATCH", `/tasks/${id}`, { body: { completed_on } }),
};

// ---------------------------------------------------------------------------
// Messaging, Documents, Billing, Inventory, Labs, Sync
// ---------------------------------------------------------------------------
export const messages = {
  list: (ptId: number, sent_by?: "pt" | "dr") => cerbo<CerboList>("GET", `/patients/${ptId}/portal/secure_messages`, { query: { sent_by } }),
  send: (ptId: number, b: { subject: string; note: string; dr_id?: number; reply?: "secure message" | "phone" | "other" | "none" }) => cerbo("POST", `/patients/${ptId}/portal/secure_messages`, { body: b }),
};
export const documents = {
  list: (ptId: number, p?: { limit?: number; folder?: string }) => cerbo<CerboList>("GET", `/patients/${ptId}/documents`, { query: p }),
  upload: (ptId: number, b: { pt_id: number; mime_type: string; name: string; base64_content: string; notes?: string }) => cerbo("POST", `/patients/${ptId}/documents`, { body: b }),
};
export const billing = {
  invoices: (ptId: number, p?: { limit?: number }) => cerbo<CerboList>("GET", `/patients/${ptId}/invoices`, { query: p }),
  charges: (ptId: number, p?: { limit?: number; start_date?: string; end_date?: string }) => cerbo<CerboList>("GET", `/patients/${ptId}/charges`, { query: p }),
  estimates: (ptId: number) => cerbo<CerboList>("GET", `/patients/${ptId}/estimates`),
  subscriptions: (ptId: number) => cerbo("GET", `/patients/${ptId}/subscriptions`),
};
export const inventory = {
  list: (p?: { limit?: number; type?: string }) => cerbo<CerboList>("GET", "/inventory", { query: p }),
  get: (id: number) => cerbo("GET", `/inventory/${id}`),
  update: (id: number, patch: { current_quantity?: number; preferred_stock_level?: number }) => cerbo("PATCH", `/inventory/${id}`, { body: patch }),
};
export const labs = {
  results: (ptId: number) => cerbo("GET", `/patients/${ptId}/lab_results`),
  questOrders: (ptId: number) => cerbo<CerboList>("GET", `/patients/${ptId}/partners/quest/orders`),
};
export const users = {
  list: (p?: { limit?: number; status?: string }) => cerbo<CerboList>("GET", "/users", { query: p }),
  validateLogin: (user: string, password: string) => cerbo("POST", "/users/validate_credentials", { body: { user, password } }),
};
/** Catch-up sync (alternative to webhooks): what changed in a window. */
export const delta = (resource: "appointments" | "rxs" | "pt_rx" | "documents" | "patients" | "users" | "tasks", start_date: string, end_date: string) =>
  cerbo("GET", `/delta/${resource}`, { query: { start_date, end_date } });

// ---------------------------------------------------------------------------
// Mappers — Cerbo shapes → Care Haus internal shapes (so it slots into the app)
// ---------------------------------------------------------------------------
export const mapAppointmentStatus = (cerboStatus?: string): "Pending" | "Confirmed" | "Cancelled" => {
  if (cerboStatus === "cancelled") return "Cancelled";
  if (cerboStatus === "confirmed" || cerboStatus === "checked-in" || cerboStatus === "in-room") return "Confirmed";
  return "Pending";
};
export const mapPatientToUser = (p: Json) => ({
  id: String(p.id ?? ""),
  name: `${p.first_name ?? ""} ${p.last_name ?? ""}`.trim(),
  email: String((p as { email1?: string }).email1 ?? ""),
  dob: String(p.dob ?? ""),
});
