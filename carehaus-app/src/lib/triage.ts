// Care Haus AI care assistant — MOCKED triage logic.
// In production this proxies to the Claude API server-side (never client-side) with a
// guardrailed system prompt. It NEVER diagnoses, doses, or prescribes — it informs and
// escalates to a human clinician. The escalation rules below mirror that contract.

export type TriageResult = {
  reply: string;
  escalate: boolean;
  level: "info" | "soon" | "urgent";
};

// red-flag terms that always escalate to a human / urgent care
const URGENT = [
  "chest pain", "can't breathe", "cant breathe", "trouble breathing", "shortness of breath",
  "suicid", "kill myself", "overdose", "unconscious", "fainted", "seizure", "stroke",
  "severe bleeding", "heavy bleeding", "blood", "pregnan", "fever", "allergic reaction",
  "swelling throat", "swollen throat", "vision loss", "numb",
];
const SOON = ["pain", "rash", "discharge", "burning", "worse", "spreading", "days", "infection"];

export function triage(input: string): TriageResult {
  const t = input.toLowerCase();
  if (URGENT.some((k) => t.includes(k))) {
    return {
      level: "urgent",
      escalate: true,
      reply:
        "What you're describing may need prompt attention. I can't assess this safely on my own — please message your care team now, or book an urgent visit. If this is an emergency (severe symptoms, breathing trouble, or you feel unsafe), call 911 or go to the nearest ER right away.",
    };
  }
  if (SOON.some((k) => t.includes(k))) {
    return {
      level: "soon",
      escalate: true,
      reply:
        "Thanks for sharing that. This is something a clinician should review rather than me — symptoms like these are usually best handled with a same-day visit or a quick message to your care team so they can look closer and treat appropriately.",
    };
  }
  return {
    level: "info",
    escalate: false,
    reply:
      "Got it. I can share general information and help you find the right next step, but I don't diagnose or prescribe — that's always a licensed clinician. If you'd like, tell me a bit more about what you're noticing, or I can connect you with your care team or help you book a visit.",
  };
}
