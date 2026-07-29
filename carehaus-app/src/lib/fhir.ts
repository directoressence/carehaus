"use client";

/**
 * Care Haus FHIR state engine (simulation).
 *
 * This is NOT a CRUD store. It models how a real EMR actually runs:
 *  - resources are APPEND-ONLY and VERSIONED (meta.versionId) — nothing is overwritten
 *  - clinical work happens through STATE TRANSITIONS, not button→row:
 *        Appointment → check-in → Encounter(in-progress) → Observation/Procedure
 *                    → Encounter(finished) → optional follow-up Appointment
 *  - resources REFERENCE each other (Encounter→Patient, Observation→Encounter…) for relational integrity
 *  - every change is audited
 *  - a patient's whole history is a single chronological TIMELINE
 *
 * It still runs client-side (localStorage), so it is a faithful behaviour model,
 * not a networked, spec-conformant server. Swap the bodies for real FHIR calls
 * (Cerbo / HAPI) and the state machine above stays identical.
 */

import { db } from "@/lib/db";

export type FhirMeta = { versionId: string; lastUpdated: string };
export type FhirRef = { reference: string; display?: string };
export type FhirResource = {
  resourceType: string; id: string; meta: FhirMeta;
  status?: string;
  subject?: FhirRef; encounter?: FhirRef; appointment?: FhirRef;
  participant?: { individual: { display: string } }[];
  serviceType?: { text: string }; code?: { text: string };
  valueString?: string; outcome?: { text: string }; description?: string;
  email?: string; name?: { text: string }[]; active?: boolean; classText?: string; owner?: string;
  period?: { start?: string; end?: string };
  effectiveDateTime?: string; performedDateTime?: string; authoredOn?: string; start?: string;
  soap?: { subjective?: string; objective?: string; assessment?: string; plan?: string };
};

export type TimelineItem = { when: string; type: string; label: string; source: "engine" | "mock"; resource?: FhirResource };

const KEY = "fhir_store";
const read = <T,>(k: string, d: T): T => { if (typeof window === "undefined") return d; try { const v = localStorage.getItem("ch_" + k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } };
const write = (k: string, v: unknown) => { if (typeof window !== "undefined") localStorage.setItem("ch_" + k, JSON.stringify(v)); };
const uid = (p: string) => p + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);
const now = () => new Date().toISOString();

const allVersions = (): FhirResource[] => read<FhirResource[]>(KEY, []);
const persist = (l: FhirResource[]) => write(KEY, l);

// latest version of one resource
const current = (id: string): FhirResource | undefined =>
  allVersions().filter((r) => r.id === id).sort((a, b) => Number(b.meta.versionId) - Number(a.meta.versionId))[0];
// all versions of one resource, oldest → newest (immutable history)
const history = (id: string): FhirResource[] =>
  allVersions().filter((r) => r.id === id).sort((a, b) => Number(a.meta.versionId) - Number(b.meta.versionId));
// latest version of every resource of a type
const searchType = (type: string): FhirResource[] => {
  const ids = Array.from(new Set(allVersions().filter((r) => r.resourceType === type).map((r) => r.id)));
  return ids.map((id) => current(id)!).filter(Boolean);
};

// CREATE — new resource at version 1
const create = (resourceType: string, body: Partial<FhirResource>): FhirResource => {
  const res: FhirResource = { resourceType, id: uid(resourceType.slice(0, 3).toLowerCase() + "-"), meta: { versionId: "1", lastUpdated: now() }, ...body };
  const l = allVersions(); l.push(res); persist(l);
  db.log(`FHIR ${resourceType} created`, `${res.id} v1`, "EMR engine");
  return res;
};
// UPDATE — append a NEW version, never mutate the old one
const update = (id: string, patch: Partial<FhirResource>): FhirResource | null => {
  const cur = current(id); if (!cur) return null;
  const next: FhirResource = { ...cur, ...patch, meta: { versionId: String(Number(cur.meta.versionId) + 1), lastUpdated: now() } };
  const l = allVersions(); l.push(next); persist(l);
  db.log(`FHIR ${cur.resourceType} updated`, `${id} → v${next.meta.versionId}`, "EMR engine");
  return next;
};

const tsOf = (r: FhirResource) => r.period?.start || r.effectiveDateTime || r.performedDateTime || r.authoredOn || r.start || r.meta.lastUpdated;
const labelOf = (r: FhirResource): string => {
  switch (r.resourceType) {
    case "Encounter": return `Encounter — ${r.serviceType?.text || "visit"} · ${r.status}`;
    case "Observation": return `Observation — ${r.code?.text}: ${r.valueString || ""}`;
    case "Procedure": return `Procedure — ${r.code?.text} · ${r.status}`;
    case "Appointment": return `Appointment — ${r.description || r.serviceType?.text || ""}`;
    case "ClinicalNote": return `Clinical note (SOAP)`;
    default: return r.resourceType;
  }
};

export const PROCEDURE_OPTIONS = ["Telehealth consultation", "In-person consultation", "Specimen / sample collected", "Counseling provided", "Treatment plan issued"];

export const fhir = {
  // identity
  patientByEmail(email: string): FhirResource | undefined { return searchType("Patient").find((p) => p.email === email); },
  ensurePatient(email: string, name: string): FhirResource { return this.patientByEmail(email) || create("Patient", { name: [{ text: name }], email, active: true }); },

  // encounter lifecycle
  encounterFor(apptId: string): FhirResource | undefined { return searchType("Encounter").find((e) => e.appointment?.reference === `Appointment/${apptId}`); },
  checkIn(appt: { id: string; email: string; name: string; service: string; mode?: string; provider: string; assignedTo?: string }): FhirResource {
    const p = this.ensurePatient(appt.email, appt.name);
    return create("Encounter", {
      status: "in-progress", classText: appt.mode === "In-person" ? "ambulatory" : "virtual",
      subject: { reference: `Patient/${p.id}`, display: appt.name },
      participant: [{ individual: { display: appt.assignedTo || appt.provider } }],
      appointment: { reference: `Appointment/${appt.id}`, display: appt.service },
      serviceType: { text: appt.service }, period: { start: now() },
    });
  },
  recordObservation(encId: string, value: string, patient: FhirRef): FhirResource {
    return create("Observation", { status: "final", code: { text: "Clinical observation" }, subject: patient, encounter: { reference: `Encounter/${encId}` }, effectiveDateTime: now(), valueString: value });
  },
  performProcedure(encId: string, code: string, patient: FhirRef): FhirResource {
    return create("Procedure", { status: "completed", code: { text: code }, subject: patient, encounter: { reference: `Encounter/${encId}` }, performedDateTime: now(), outcome: { text: "Completed" } });
  },
  closeEncounter(encId: string): FhirResource | null {
    const enc = current(encId);
    return update(encId, { status: "finished", period: { start: enc?.period?.start, end: now() } });
  },
  scheduleFollowUp(patient: FhirRef, service: string, startISO: string): FhirResource {
    return create("Appointment", { status: "booked", subject: patient, serviceType: { text: service }, description: `Follow-up — ${service}`, start: startISO });
  },

  // --- smart queue: FHIR Task resources that auto-route work to the next role ---
  createTask(input: { role: string; description: string; patient: FhirRef; apptId: string }): FhirResource {
    return create("Task", { status: "requested", owner: input.role, description: input.description, subject: input.patient, appointment: { reference: `Appointment/${input.apptId}` } });
  },
  tasksForRole(role: string): FhirResource[] {
    return searchType("Task").filter((t) => t.owner === role && t.status !== "completed").sort((a, b) => (a.meta.lastUpdated < b.meta.lastUpdated ? 1 : -1));
  },
  openTaskCount(role: string): number { return this.tasksForRole(role).length; },
  completeTask(id: string): FhirResource | null { return update(id, { status: "completed" }); },
  // complete any open tasks for an appointment+role (used when a step is finished)
  completeStep(apptId: string, role: string) {
    searchType("Task").filter((t) => t.owner === role && t.appointment?.reference === `Appointment/${apptId}` && t.status !== "completed").forEach((t) => update(t.id, { status: "completed" }));
  },
  // pharmacy dispense → MedicationDispense resource
  dispense(input: { patient: FhirRef; apptId: string; medication: string }): FhirResource {
    return create("MedicationDispense", { status: "completed", code: { text: input.medication }, subject: input.patient, appointment: { reference: `Appointment/${input.apptId}` }, performedDateTime: now() });
  },

  // read helpers
  current, history,
  resourceCounts() {
    const types = ["Patient", "Encounter", "Observation", "Procedure", "Appointment"];
    const counts: Record<string, number> = {};
    types.forEach((t) => (counts[t] = searchType(t).length));
    return { counts, totalVersions: allVersions().length };
  },

  // unified chronological timeline — combines the engine's clinical events with the
  // mock booking/Rx/note records, exactly like an EMR patient history feed.
  timelineForEmail(email: string): TimelineItem[] {
    const p = this.patientByEmail(email);
    const engine: TimelineItem[] = [];
    if (p) {
      const ref = `Patient/${p.id}`;
      (["Encounter", "Observation", "Procedure", "Appointment"] as const).forEach((t) =>
        searchType(t).filter((r) => r.subject?.reference === ref).forEach((r) => engine.push({ when: tsOf(r), type: r.resourceType, label: labelOf(r), source: "engine", resource: r })),
      );
    }
    const mock: TimelineItem[] = [
      ...db.apptsForEmail(email).map((a) => ({ when: `${a.date}T${(a.time || "09:00").replace(/[^\d:]/g, "").padStart(5, "0")}`, type: "Appointment", label: `Booked — ${a.service} (${a.status})`, source: "mock" as const })),
      ...db.rxForEmail(email).map((r) => ({ when: new Date(r.created).toISOString(), type: "MedicationRequest", label: `℞ ${r.medication} (${r.status})`, source: "mock" as const })),
      ...db.notesForEmail(email).map((n) => ({ when: new Date(n.created).toISOString(), type: "ClinicalNote", label: `SOAP note — A: ${n.assessment || "—"}`, source: "mock" as const })),
    ];
    return [...engine, ...mock].sort((a, b) => (a.when < b.when ? 1 : -1));
  },
};
