import type { CarePathway, IntakeTiming } from "@/lib/services";

export type WorkflowStatus = "draft" | "identity-needed" | "intake-due" | "scheduling" | "payment-demo" | "submitted-demo" | "follow-up";
export type IntakeTask = { id: string; serviceSlug: string; timing: IntakeTiming; status: "not-started" | "in-progress" | "complete"; dueAt?: string; required: boolean };
export type SchedulingState = { status: "unselected" | "held-demo" | "confirmed-demo" | "expired" | "cancelled"; timezone: string; locationId?: string; futureEmrAppointmentId?: string; syncStatus: "local-demo" | "pending" | "synced" | "failed" };
export type CareJourney = { id: string; serviceSlug: string; pathway: CarePathway; status: WorkflowStatus; intakeTasks: IntakeTask[]; scheduling?: SchedulingState; source?: AcquisitionSource };
export type AcquisitionSource = { channel: "organic" | "paid-search" | "paid-social" | "direct" | "referral" | "physician-referral" | "unknown"; campaign?: string; referralCode?: string };
export type CommunicationEvent = { id: string; kind: "invite" | "booking-confirmation" | "appointment-reminder" | "intake-reminder" | "reschedule" | "cancellation" | "payment" | "review-submission" | "care-plan" | "lab-reminder" | "follow-up" | "secure-message"; channel: "portal" | "email" | "sms"; consentRequired: boolean; status: "planned" | "queued-demo" | "sent-demo" | "failed-demo"; containsClinicalDetail: false };
export type LabFulfilmentState = "purchase-created" | "clinician-approval-pending" | "clinician-approved" | "lab-order-generated" | "fulfilment-requested" | "kit-shipped" | "kit-delivered" | "sample-registered" | "sample-returned" | "lab-processing" | "result-received" | "clinician-reviewed" | "patient-notified";

export const DEMO_ADAPTERS = {
  payment: { mode: "simulated", capturesMoney: false },
  emr: { mode: "simulated", writesExternalRecord: false },
  communications: { mode: "simulated", sendsMessage: false },
  laboratory: { mode: "simulated", createsOrder: false },
} as const;

export function createJourney(serviceSlug: string, pathway: CarePathway, intakeTiming: IntakeTiming): CareJourney {
  return {
    id: `demo-${serviceSlug}`,
    serviceSlug,
    pathway,
    status: "draft",
    intakeTasks: [{ id: `intake-${serviceSlug}`, serviceSlug, timing: intakeTiming, status: "not-started", required: true }],
  };
}
