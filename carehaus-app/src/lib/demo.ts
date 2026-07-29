export const DEMO_MODE = true as const;

export type DemoContext =
  | "global"
  | "auth"
  | "booking"
  | "message"
  | "video"
  | "payment"
  | "prescription"
  | "clinical"
  | "staff"
  | "referral"
  | "document";

export const DEMO_COPY: Record<DemoContext, { title: string; body: string }> = {
  global: {
    title: "Care Haus product demonstration",
    body: "This experience uses simulated, browser-local data. Do not enter real patient or health information.",
  },
  auth: {
    title: "Demo access only",
    body: "Accounts and sessions exist only in this browser. Do not use a real password or enter real patient information.",
  },
  booking: {
    title: "Simulated booking",
    body: "No appointment is scheduled or sent to a clinic. Use fictional details only.",
  },
  message: {
    title: "Simulated messaging",
    body: "Messages stay in this browser and are not transmitted to a clinician. Do not use this for medical advice or urgent care.",
  },
  video: {
    title: "Simulated visit",
    body: "This device and encounter experience is for demonstration only. It does not create a real appointment or medical record.",
  },
  payment: {
    title: "Simulated payment",
    body: "No card is collected and no charge is made. The action only updates this browser-local demonstration.",
  },
  prescription: {
    title: "Simulated prescribing workflow",
    body: "Nothing is prescribed, refilled, dispensed, or sent to a pharmacy.",
  },
  clinical: {
    title: "Simulated clinical record",
    body: "Notes, records, AI drafts, and queue actions remain in this browser and are not part of a certified medical record.",
  },
  staff: {
    title: "Demonstration permissions",
    body: "Seeded names, credentials, roles, and restrictions are fictional demonstration data. Access is not enforced by a production identity provider.",
  },
  referral: {
    title: "Simulated referral",
    body: "No referral is transmitted or reviewed. Use fictional names and contact details only.",
  },
  document: {
    title: "Simulated document vault",
    body: "Files are not uploaded. Only a browser-local label is created; do not enter real document or patient information.",
  },
};

export function demoCopy(context: DemoContext = "global") {
  return DEMO_COPY[context];
}
