import { serviceBySlug, type Service } from "@/lib/services";

export type AssessmentOutcome = "recommend" | "contact" | "urgent-approved-rule";
export type AssessmentBranch = { id: string; label: string; serviceSlugs: string[]; outcome?: AssessmentOutcome };
export type AssessmentQuestion = { id: string; prompt: string; help?: string; options: AssessmentBranch[] };

export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  {
    id: "concern",
    prompt: "What would you like help with?",
    help: "This guides service navigation and does not diagnose.",
    options: [
      { id: "vaginal", label: "Vaginal or urinary symptoms", serviceSlugs: ["bacterial-vaginosis", "yeast-infection", "uti"] },
      { id: "testing", label: "Sexual-health testing or care", serviceSlugs: ["std-sti", "herpes"] },
      { id: "contraception", label: "Contraception or pregnancy options", serviceSlugs: ["birth-control", "emergency-contraception", "medication-abortion"] },
      { id: "hormonal", label: "Hormonal, cycle, or hair concerns", serviceSlugs: ["pcos", "hair-loss"] },
      { id: "other", label: "Something else or I am not sure", serviceSlugs: [], outcome: "contact" },
    ],
  },
  {
    id: "vaginal-detail",
    prompt: "Which description is closest?",
    options: [
      { id: "discharge", label: "A change in discharge or odor", serviceSlugs: ["bacterial-vaginosis"] },
      { id: "itching", label: "Itching or irritation", serviceSlugs: ["yeast-infection"] },
      { id: "urinary", label: "Burning or urgency when urinating", serviceSlugs: ["uti"] },
      { id: "unsure", label: "I am not sure", serviceSlugs: ["bacterial-vaginosis", "yeast-infection", "uti"] },
    ],
  },
];

export type AssessmentAnswers = Record<string, string>;
export type AssessmentResult = { outcome: AssessmentOutcome; services: Service[]; rationale: string };

export function assessmentResult(answers: AssessmentAnswers): AssessmentResult {
  const first = ASSESSMENT_QUESTIONS[0].options.find((option) => option.id === answers.concern);
  if (!first || first.outcome === "contact") return { outcome: "contact", services: [], rationale: "Your answers do not map confidently to the current Care Haus catalogue." };
  const detail = answers["vaginal-detail"] ? ASSESSMENT_QUESTIONS[1].options.find((option) => option.id === answers["vaginal-detail"]) : undefined;
  const slugs = detail?.serviceSlugs ?? first.serviceSlugs;
  return {
    outcome: "recommend",
    services: slugs.map((slug) => serviceBySlug(slug)).filter((item): item is Service => Boolean(item)),
    rationale: "These services match the care category you selected. A clinician must assess medical suitability.",
  };
}
