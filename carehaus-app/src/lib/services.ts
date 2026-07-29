export type Mode = "Virtual" | "In-person";
export type CarePathway = "async-telehealth" | "scheduled-telehealth" | "in-person" | "referral" | "clinician-approval" | "testing-future";
export type IntakeTiming = "before-checkout" | "after-checkout" | "before-scheduling" | "after-booking" | "due-before-visit" | "closer-to-visit" | "clinician-requested" | "optional" | "during-visit";
export type ReviewStatus = "pending" | "approved" | "not-required";
export type IntegrationState = "browser-demo" | "adapter-ready" | "blocked";

export type IntakeField = {
  id: string;
  label: string;
  kind: "text" | "textarea" | "select" | "boolean";
  required: boolean;
  help?: string;
  options?: string[];
  futureEmrField?: string;
};

export type ServicePathway = {
  primary: CarePathway;
  alternatives: CarePathway[];
  asynchronousEligible: boolean;
  synchronousRequirement: "required" | "optional" | "none";
  paymentTiming: "before-review" | "after-review" | "at-visit" | "decision-pending";
  clinicianApprovalBeforeFulfilment: boolean;
  basicIntake: Array<"medications" | "allergies" | "major-diagnoses" | "pharmacy" | "additional-notes">;
  serviceIntake: IntakeField[];
  intakeTiming: IntakeTiming;
  schedulingRequired: boolean;
  followUp: "as-directed" | "recommended" | "required" | "decision-pending";
  labs: "none" | "possible" | "required" | "decision-pending";
  homeTesting: "not-supported" | "future-possible" | "decision-pending";
  locations: string[];
  serviceStatus: "demo" | "planned" | "inactive";
  claimsReview: ReviewStatus;
  clinicalReview: ReviewStatus;
  demoAvailable: boolean;
  integration: IntegrationState;
};

export type Service = {
  slug: string;
  name: string;
  desc: string;
  price: number;
  unit?: string;
  pricingModel: "fixed" | "monthly" | "starting-at" | "decision-pending";
  cat: string;
  modes: Mode[];
  telehealthEligible: boolean;
  inPersonEligible: boolean;
  pathway: ServicePathway;
};

export const PROVIDER = "Care Haus medical team";
export const CATEGORIES = ["Vaginal & urinary", "Sexual health", "Hormonal & skin", "Everyday relief"] as const;

const symptomField: IntakeField = {
  id: "concern-detail",
  label: "Tell us briefly what you would like help with",
  kind: "textarea",
  required: true,
  help: "Use fictional information in this demonstration.",
  futureEmrField: "appointment.reason",
};

function service(input: Omit<Service, "telehealthEligible" | "inPersonEligible" | "pathway"> & { pathway?: Partial<ServicePathway> }): Service {
  const telehealthEligible = input.modes.includes("Virtual");
  const inPersonEligible = input.modes.includes("In-person");
  const primary: CarePathway = telehealthEligible ? "scheduled-telehealth" : "in-person";
  return {
    ...input,
    telehealthEligible,
    inPersonEligible,
    pathway: {
      primary,
      alternatives: inPersonEligible && telehealthEligible ? ["in-person"] : [],
      asynchronousEligible: false,
      synchronousRequirement: "required",
      paymentTiming: "decision-pending",
      clinicianApprovalBeforeFulfilment: true,
      basicIntake: ["medications", "allergies", "major-diagnoses", "pharmacy", "additional-notes"],
      serviceIntake: [symptomField],
      intakeTiming: "after-booking",
      schedulingRequired: true,
      followUp: "as-directed",
      labs: "decision-pending",
      homeTesting: "decision-pending",
      locations: inPersonEligible ? ["los-angeles-provisional"] : [],
      serviceStatus: "demo",
      claimsReview: "pending",
      clinicalReview: "pending",
      demoAvailable: true,
      integration: "browser-demo",
      ...input.pathway,
    },
  };
}

export const SERVICES: Service[] = [
  service({ slug: "bacterial-vaginosis", name: "Bacterial vaginosis", desc: "Explore a private care pathway for vaginal symptoms.", price: 39, pricingModel: "fixed", cat: "Vaginal & urinary", modes: ["Virtual", "In-person"] }),
  service({ slug: "yeast-infection", name: "Yeast infection", desc: "Explore care options for itching or irritation.", price: 39, pricingModel: "fixed", cat: "Vaginal & urinary", modes: ["Virtual", "In-person"] }),
  service({ slug: "uti", name: "Urinary tract infection", desc: "Explore care for urinary burning or urgency.", price: 39, pricingModel: "fixed", cat: "Vaginal & urinary", modes: ["Virtual", "In-person"] }),
  service({ slug: "std-sti", name: "STD / STI", desc: "Explore confidential testing and care pathways.", price: 59, pricingModel: "fixed", cat: "Sexual health", modes: ["Virtual", "In-person"], pathway: { primary: "testing-future", labs: "possible", homeTesting: "future-possible" } }),
  service({ slug: "herpes", name: "Herpes — oral & genital", desc: "Explore consultation and ongoing-care options.", price: 45, pricingModel: "fixed", cat: "Sexual health", modes: ["Virtual", "In-person"] }),
  service({ slug: "birth-control", name: "Birth control", desc: "Explore clinician-reviewed contraception options.", price: 15, unit: "/mo", pricingModel: "monthly", cat: "Sexual health", modes: ["Virtual", "In-person"], pathway: { primary: "clinician-approval" } }),
  service({ slug: "emergency-contraception", name: "Emergency contraception", desc: "Explore a time-sensitive clinician-review pathway.", price: 45, pricingModel: "fixed", cat: "Sexual health", modes: ["Virtual"], pathway: { primary: "clinician-approval" } }),
  service({ slug: "medication-abortion", name: "Medication abortion", desc: "Explore a supported pregnancy-options care pathway.", price: 249, pricingModel: "fixed", cat: "Sexual health", modes: ["Virtual", "In-person"], pathway: { primary: "scheduled-telehealth" } }),
  service({ slug: "pcos", name: "PCOS", desc: "Explore an ongoing clinician-led care pathway.", price: 49, unit: "/mo", pricingModel: "monthly", cat: "Hormonal & skin", modes: ["Virtual", "In-person"], pathway: { followUp: "recommended" } }),
  service({ slug: "hair-loss", name: "Hair loss & growth", desc: "Explore clinician-reviewed hair-loss care.", price: 25, unit: "/mo", pricingModel: "monthly", cat: "Hormonal & skin", modes: ["Virtual"], pathway: { primary: "clinician-approval" } }),
  service({ slug: "anti-nausea", name: "Anti-nausea", desc: "Explore a clinician-review pathway for nausea.", price: 35, pricingModel: "fixed", cat: "Everyday relief", modes: ["Virtual"] }),
  service({ slug: "hemorrhoids", name: "Hemorrhoids", desc: "Explore virtual or in-person care options.", price: 35, pricingModel: "fixed", cat: "Everyday relief", modes: ["Virtual", "In-person"] }),
];

export const serviceBySlug = (slug: string) => SERVICES.find((item) => item.slug === slug);
export const priceLabel = (item: Service) => `$${item.price}${item.unit ?? ""}`;
export const servicesForPathway = (pathway: CarePathway) => SERVICES.filter((item) => item.pathway.primary === pathway || item.pathway.alternatives.includes(pathway));
