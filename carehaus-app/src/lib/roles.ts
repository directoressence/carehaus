export type TabKey = "overview" | "frontdesk" | "patients" | "schedule" | "pipeline" | "referrals" | "pharmacy" | "inventory" | "finance" | "marketing" | "operations" | "roster" | "audit";
export type RoleKey = "clinician" | "practitioner" | "receptionist" | "finance" | "admin" | "marketing" | "pharmacy";

export const TAB_LABEL: Record<TabKey, string> = {
  overview: "Overview", frontdesk: "Front desk", patients: "Patient charts", schedule: "Schedule", pipeline: "Patient pipeline",
  referrals: "Referrals", pharmacy: "Pharmacy", inventory: "Inventory", finance: "Finance", marketing: "Marketing", operations: "Operations", roster: "Staff & access", audit: "Audit log",
};

export const ROLES: Record<RoleKey, { label: string; blurb: string; tabs: TabKey[]; phi: boolean; canPrescribe: boolean; poweredBy: string }> = {
  clinician: { label: "Clinician", blurb: "Charts, notes, prescribing workflow, and telehealth.", tabs: ["overview", "patients", "schedule", "pharmacy"], phi: true, canPrescribe: true, poweredBy: "Demonstration role · future Cerbo and e-prescribing services" },
  practitioner: { label: "Practitioner / Nurse", blurb: "Intake, vitals, procedures, and visit support.", tabs: ["overview", "patients", "schedule"], phi: true, canPrescribe: false, poweredBy: "Demonstration role · future clinical record system" },
  receptionist: { label: "Front desk", blurb: "Patient access, scheduling, pipeline, and referrals—not clinical notes.", tabs: ["overview", "frontdesk", "schedule", "pipeline", "referrals"], phi: false, canPrescribe: false, poweredBy: "Demonstration role · future scheduling and CRM" },
  finance: { label: "Finance", blurb: "Billing, invoices, and accounts receivable without clinical detail.", tabs: ["overview", "finance"], phi: false, canPrescribe: false, poweredBy: "Demonstration role · future payment reporting" },
  admin: { label: "Practice admin", blurb: "Operations, staffing, access, finance, inventory, and compliance.", tabs: ["overview", "operations", "frontdesk", "pipeline", "referrals", "finance", "marketing", "inventory", "roster", "audit"], phi: false, canPrescribe: false, poweredBy: "Demonstration role · future server-enforced policy" },
  marketing: { label: "Marketing", blurb: "Aggregate acquisition analytics only—never symptoms, intake, or patient records.", tabs: ["overview", "marketing"], phi: false, canPrescribe: false, poweredBy: "Demonstration aggregate data only" },
  pharmacy: { label: "Pharmacy & inventory", blurb: "Dispensing workflow, batches, and cold-chain tracking with minimum necessary identity.", tabs: ["overview", "pharmacy", "inventory"], phi: false, canPrescribe: false, poweredBy: "Demonstration role · future pharmacy workflow" },
};

export const AUTHORITY: Record<RoleKey, { create: string; edit: string; del: string }> = {
  receptionist: { create: "Patient-access records and appointments", edit: "Appointment status", del: "Cancel only—never delete" },
  practitioner: { create: "Vitals and intake", edit: "Own intake notes", del: "Never" },
  clinician: { create: "Notes, diagnoses, prescriptions", edit: "Amend own records", del: "Never—amend or discontinue" },
  pharmacy: { create: "Dispense logs and stock counts", edit: "Inventory levels", del: "Never" },
  finance: { create: "Payment records", edit: "Invoice status", del: "Void only" },
  admin: { create: "Staff access and clinic configuration", edit: "Roles and configuration", del: "Never clinical records" },
  marketing: { create: "Campaign metadata", edit: "Campaign tracking", del: "Never patient data" },
};

export const canAccess = (role: RoleKey, tab: TabKey) => ROLES[role].tabs.includes(tab);
