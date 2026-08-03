import { describe, expect, it } from "vitest";

import { ASSESSMENT_QUESTIONS, assessmentResult } from "../assessment";
import { DEMO_COPY, DEMO_MODE } from "../demo";
import { canAccess, ROLES } from "../roles";
import { PUBLIC_CATEGORIES, SERVICES, servicesForPublicCategory } from "../services";
import { createJourney, DEMO_ADAPTERS } from "../workflow";

describe("demo governance", () => {
  it("has one enabled source of truth and explicit patient safety language", () => {
    expect(DEMO_MODE).toBe(true);
    expect(DEMO_COPY.global.body).toContain("Do not enter real patient");
  });

  it("keeps every external adapter simulated", () => {
    expect(Object.values(DEMO_ADAPTERS).every((adapter) => adapter.mode === "simulated")).toBe(true);
  });
});

describe("role access", () => {
  it("limits prescribing to clinicians", () => {
    expect(ROLES.clinician.canPrescribe).toBe(true);
    expect(ROLES.receptionist.canPrescribe).toBe(false);
    expect(ROLES.finance.canPrescribe).toBe(false);
  });

  it("keeps marketing away from patient-level workspaces", () => {
    expect(ROLES.marketing.phi).toBe(false);
    expect(canAccess("marketing", "patients")).toBe(false);
    expect(canAccess("marketing", "marketing")).toBe(true);
  });
});

describe("service catalogue and assessment", () => {
  it("provides a complete typed pathway for every approved service", () => {
    expect(SERVICES.length).toBeGreaterThan(0);
    for (const service of SERVICES) {
      expect(service.pathway.primary).toBeTruthy();
      expect(service.pathway.intakeTiming).toBeTruthy();
      expect(service.pathway.demoAvailable).toBe(true);
      expect(service.pathway.integration).toBe("browser-demo");
    }
    expect(new Set(SERVICES.map((service) => service.slug)).size).toBe(SERVICES.length);
  });

  it("keeps the primary assessment to six or fewer questions", () => {
    expect(ASSESSMENT_QUESTIONS.length).toBeLessThanOrEqual(6);
  });

  it("can return multiple navigational recommendations", () => {
    const result = assessmentResult({ concern: "vaginal", "vaginal-detail": "unsure" });
    expect(result.services.length).toBeGreaterThan(1);
    expect(result.rationale).toContain("care category");
  });

  it("maps all five client categories to functioning catalogue destinations", () => {
    expect(PUBLIC_CATEGORIES.map((category) => category.name)).toEqual([
      "Gynecology and Women’s Health",
      "Sexual Health Care",
      "Early Pregnancy and Postpartum Care",
      "Skin, Hair, and Beauty Care",
      "Hormone and Weight Care",
    ]);
    for (const category of PUBLIC_CATEGORIES) {
      expect(servicesForPublicCategory(category.slug).length).toBeGreaterThan(0);
    }
  });
});

describe("journey orchestration", () => {
  it("creates an explicit browser-local intake task", () => {
    const service = SERVICES[0];
    const journey = createJourney(service.slug, service.pathway.primary, service.pathway.intakeTiming);
    expect(journey.serviceSlug).toBe(service.slug);
    expect(journey.pathway).toBe(service.pathway.primary);
    expect(journey.intakeTasks[0].status).toBe("not-started");
  });
});
