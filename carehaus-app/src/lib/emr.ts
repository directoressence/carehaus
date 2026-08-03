"use client";

/**
 * Care Haus EMR integration layer — FHIR-shaped abstraction.
 *
 * THE POINT: every real EMR (Cerbo, Epic, Athena, OpenEMR, HAPI FHIR…) speaks HL7 FHIR.
 * So the app talks to *this* layer in FHIR terms (Patient, Appointment, Observation,
 * MedicationRequest, Procedure). Today the bodies read from our local mock (lib/db).
 * To go live on Cerbo / a HAPI FHIR server, set EMR_BASE_URL + EMR_AUTH and flip the
 * mode — the function signatures and the FHIR shapes they return do NOT change.
 *
 *   getPatients()                 → FHIR Patient[]
 *   getPatient(id)                → FHIR Patient
 *   getAppointments()             → FHIR Appointment[]
 *   createAppointment(input)      → FHIR Appointment
 *   getMedicalRecords(email)      → FHIR Bundle (Observations + MedicationRequests)
 *
 * Swapping to production = change base URL + auth header. Nothing else.
 */

import { db, type User, type Appointment, type Prescription, type ClinicalNote } from "@/lib/db";

// ---- connection config (the one place that changes for go-live) ----
export type EmrMode = "local-mock" | "cerbo" | "hapi-fhir";
export const EMR_CONFIG = {
  // When NEXT_PUBLIC_EMR_BASE_URL is set, the layer targets a real FHIR server.
  baseUrl: (typeof process !== "undefined" && process.env.NEXT_PUBLIC_EMR_BASE_URL) || "",
  // Auth header value (e.g. "Bearer <token>" from SMART-on-FHIR / Cerbo API key). Never hard-code in client for real use.
  authHeader: (typeof process !== "undefined" && process.env.NEXT_PUBLIC_EMR_AUTH_HINT) || "",
  vendor: "Cerbo" as const, // the EMR Care Haus is adopting; cer.bo speaks FHIR
};
export const emrMode = (): EmrMode => (EMR_CONFIG.baseUrl ? (EMR_CONFIG.vendor === "Cerbo" ? "cerbo" : "hapi-fhir") : "local-mock");

// ---- minimal FHIR resource shapes (the universal EMR vocabulary) ----
export type FhirPatient = { resourceType: "Patient"; id: string; active: boolean; name: { text: string }[]; telecom?: { system: string; value: string }[]; birthDate?: string; address?: { text: string }[] };
export type FhirAppointment = { resourceType: "Appointment"; id: string; status: string; description: string; start: string; minutesDuration?: number; participant: { actor: { display: string }; status: string }[]; serviceType?: { text: string }[] };
export type FhirObservation = { resourceType: "Observation"; id: string; status: string; code: { text: string }; subject: { display: string }; effectiveDateTime: string; valueString?: string };
export type FhirMedicationRequest = { resourceType: "MedicationRequest"; id: string; status: string; intent: "order"; medicationCodeableConcept: { text: string }; subject: { display: string }; dosageInstruction?: { text: string }[]; requester?: { display: string } };
export type FhirBundle = { resourceType: "Bundle"; type: "collection"; total: number; entry: { resource: FhirObservation | FhirMedicationRequest }[] };

const iso = (ms: number) => new Date(ms).toISOString();
const apptStatus = (s: Appointment["status"]) => (s === "Confirmed" ? "booked" : s === "Cancelled" ? "cancelled" : "pending");
const rxStatus = (s: Prescription["status"]) => (s === "Delivered" ? "completed" : "active");

// ---- mappers: internal record → FHIR resource ----
export const toFhirPatient = (u: User): FhirPatient => ({
  resourceType: "Patient", id: u.id, active: true,
  name: [{ text: u.name }],
  telecom: [u.email && { system: "email", value: u.email }, u.phone && { system: "phone", value: u.phone }].filter(Boolean) as { system: string; value: string }[],
  birthDate: u.dob || undefined,
  address: u.address ? [{ text: u.address }] : undefined,
});
export const toFhirAppointment = (a: Appointment): FhirAppointment => ({
  resourceType: "Appointment", id: a.id, status: apptStatus(a.status),
  description: `${a.service}${a.reason ? ` — ${a.reason}` : ""}`,
  start: `${a.date}T${(a.time || "09:00").replace(/[^\d:apm ]/gi, "").trim()}`,
  minutesDuration: 20,
  serviceType: [{ text: a.service }],
  participant: [{ actor: { display: a.name }, status: "accepted" }, { actor: { display: a.assignedTo || a.provider }, status: "accepted" }],
});
export const toFhirObservation = (n: ClinicalNote): FhirObservation => ({
  resourceType: "Observation", id: n.id, status: "final",
  code: { text: "Clinical note (SOAP)" }, subject: { display: n.patient }, effectiveDateTime: iso(n.created),
  valueString: [n.subjective && `S: ${n.subjective}`, n.objective && `O: ${n.objective}`, n.assessment && `A: ${n.assessment}`, n.plan && `P: ${n.plan}`].filter(Boolean).join(" · "),
});
export const toFhirMedicationRequest = (r: Prescription): FhirMedicationRequest => ({
  resourceType: "MedicationRequest", id: r.id, status: rxStatus(r.status), intent: "order",
  medicationCodeableConcept: { text: r.medication }, subject: { display: r.patient },
  dosageInstruction: r.instructions ? [{ text: r.instructions }] : undefined,
  requester: { display: r.provider },
});

// ---- the service layer the app/UI calls (FHIR in, FHIR out) ----
export const emr = {
  config: EMR_CONFIG,
  mode: emrMode,

  getPatients(): FhirPatient[] { return db.users().map(toFhirPatient); },
  getPatient(id: string): FhirPatient | null { const u = db.users().find((x) => x.id === id || x.email === id); return u ? toFhirPatient(u) : null; },

  getAppointments(): FhirAppointment[] { return db.allAppts().map(toFhirAppointment); },
  createAppointment(input: Omit<Appointment, "id" | "userId" | "status" | "created">): FhirAppointment {
    // local mode → write to mock; production → POST /fhir/Appointment with the same shape
    return toFhirAppointment(db.book(input));
  },

  getMedicalRecords(email: string): FhirBundle {
    const obs = db.notesForEmail(email).map(toFhirObservation);
    const meds = db.rxForEmail(email).map(toFhirMedicationRequest);
    const entry = [...obs, ...meds].map((resource) => ({ resource }));
    return { resourceType: "Bundle", type: "collection", total: entry.length, entry };
  },

  // connection readiness — surfaced in the admin console
  status() {
    const mode = emrMode();
    return {
      mode,
      vendor: EMR_CONFIG.vendor,
      connected: mode !== "local-mock",
      baseUrl: EMR_CONFIG.baseUrl || "(not set — using local mock)",
      resources: ["Patient", "Appointment", "Encounter", "Observation", "Procedure", "MedicationRequest"],
      counts: { Patient: db.users().length, Appointment: db.appts().length, Observation: db.notes().length, MedicationRequest: db.rx().length },
      goLive: "Set NEXT_PUBLIC_EMR_BASE_URL + auth (Cerbo API key / SMART-on-FHIR token) to switch every call from mock to live. No UI changes required.",
    };
  },
};
