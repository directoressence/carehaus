"use client";

/**
 * Care Haus clinical AI assist — MOCKED.
 *
 * In production these calls go to the Claude API **server-side only**, under a signed
 * BAA (HIPAA Enterprise tier, zero data-training), never from the browser. Every output
 * here is a DRAFT the clinician must Accept / Edit / Reject — the licensed human is always
 * the final authority (human-in-the-loop). Nothing is written to the record automatically.
 *
 * Safety note: these mocks only REORGANISE or TRIAGE the clinician's own input and the
 * patient's existing record. They never invent diagnoses, dosages, or pharmacology — that
 * stays with the clinician (and, in production, a guard-railed system prompt).
 */

export type AiDraft<T> = { ai_status: "success"; model: string; draft: true; output: T; disclaimer: string };
const MODEL = "claude · simulated (server-side + BAA in production)";
const DISCLAIMER = "AI draft — not a diagnosis. A licensed clinician must review, edit and accept before anything is saved.";
const wrap = <T,>(output: T): AiDraft<T> => ({ ai_status: "success", model: MODEL, draft: true, output, disclaimer: DISCLAIMER });

// --- Ambient scribe: turn an unstructured consult transcript into a SOAP draft ---
// Reorganises the transcript into S/O/A/P buckets by cue words. Adds no clinical content.
export function scribeToSOAP(transcript: string): AiDraft<{ subjective: string; objective: string; assessment: string; plan: string }> {
  const sentences = transcript.replace(/\n+/g, " ").split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
  const buckets = { subjective: [] as string[], objective: [] as string[], assessment: [] as string[], plan: [] as string[] };
  const has = (s: string, words: string[]) => words.some((w) => s.toLowerCase().includes(w));
  sentences.forEach((s) => {
    if (has(s, ["plan", "prescribe", "start ", "follow up", "follow-up", "advise", "recommend", "refer", "order ", "send", "schedule"])) buckets.plan.push(s);
    else if (has(s, ["likely", "consistent with", "impression", "assessment", "suspect", "differential", "appears to be"])) buckets.assessment.push(s);
    else if (has(s, ["exam", "vitals", "bp ", "blood pressure", "temp", "temperature", "heart rate", "on examination", "observed", "noted", "appears"])) buckets.objective.push(s);
    else buckets.subjective.push(s); // default: patient-reported
  });
  return wrap({
    subjective: buckets.subjective.join(" "),
    objective: buckets.objective.join(" "),
    assessment: buckets.assessment.join(" "),
    plan: buckets.plan.join(" "),
  });
}

// --- Chart summary: executive bullets from the patient's real history (no invention) ---
export function summarizeChart(input: { name: string; visits: number; services: string[]; meds: string[]; allergies?: string; conditions?: string; firstVisit?: string }): AiDraft<{ bullets: string[] }> {
  const b: string[] = [];
  b.push(`${input.visits} recorded visit${input.visits === 1 ? "" : "s"}${input.firstVisit ? ` since ${input.firstVisit}` : ""}.`);
  if (input.services.length) b.push(`Reasons seen: ${Array.from(new Set(input.services)).slice(0, 5).join(", ")}.`);
  b.push(input.meds.length ? `Active prescriptions: ${input.meds.join(", ")}.` : "No active prescriptions on file.");
  if (input.allergies && input.allergies !== "—") b.push(`⚠ Allergies: ${input.allergies}.`);
  if (input.conditions && input.conditions !== "—") b.push(`Ongoing conditions: ${input.conditions}.`);
  return wrap({ bullets: b });
}

// --- Safety review: surfaces what the clinician must check before prescribing ---
// Flags presence of meds/allergies/conditions to review. Does NOT assert specific interactions.
export function safetyReview(input: { newMed: string; meds?: string; allergies?: string; conditions?: string }): AiDraft<{ level: "clear" | "review"; flags: string[] }> {
  const flags: string[] = [];
  const list = (v?: string) => (v && v.trim() && v.trim() !== "—" && !/^none$/i.test(v.trim()) ? v.trim() : "");
  const meds = list(input.meds), allergies = list(input.allergies), conditions = list(input.conditions);
  if (allergies) flags.push(`Patient lists allergies (${allergies}) — confirm ${input.newMed || "this medication"} is safe.`);
  if (meds) flags.push(`Active medications (${meds}) — review for drug–drug interactions.`);
  if (conditions) flags.push(`Ongoing conditions (${conditions}) — check for contraindications.`);
  return wrap({ level: flags.length ? "review" : "clear", flags: flags.length ? flags : ["No allergies, medications or conditions on file to review. Verify with the patient directly."] });
}
