import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { fhir } from "../fhir";

const values = new Map<string, string>();
const storage = {
  getItem: (key: string) => values.get(key) ?? null,
  setItem: (key: string, value: string) => values.set(key, value),
  removeItem: (key: string) => values.delete(key),
  clear: () => values.clear(),
  key: (index: number) => [...values.keys()][index] ?? null,
  get length() { return values.size; },
};

beforeAll(() => {
  Object.defineProperty(globalThis, "window", { value: globalThis, configurable: true });
  Object.defineProperty(globalThis, "localStorage", { value: storage, configurable: true });
});

beforeEach(() => values.clear());

describe("append-only record and smart-queue integrity", () => {
  it("appends encounter versions instead of overwriting the original", () => {
    const encounter = fhir.checkIn({
      id: "demo-appointment",
      email: "engine@example.test",
      name: "Fictional Patient",
      service: "Demo service",
      mode: "Virtual",
      provider: "Demo clinician",
    });
    const closed = fhir.closeEncounter(encounter.id);

    expect(closed?.meta.versionId).toBe("2");
    expect(fhir.history(encounter.id).map((record) => record.status)).toEqual(["in-progress", "finished"]);
    expect(fhir.history(encounter.id)[0].meta.versionId).toBe("1");
  });

  it("routes and completes a queue task without deleting its history", () => {
    const task = fhir.createTask({
      role: "clinician",
      description: "Review fictional intake",
      patient: { reference: "Patient/demo", display: "Fictional Patient" },
      apptId: "demo-appointment",
    });

    expect(fhir.tasksForRole("clinician").map((item) => item.id)).toContain(task.id);
    fhir.completeTask(task.id);
    expect(fhir.tasksForRole("clinician")).toHaveLength(0);
    expect(fhir.history(task.id).map((record) => record.status)).toEqual(["requested", "completed"]);
  });
});

describe("approved logo integration", () => {
  it("uses only the approved derivative in the central runtime component", () => {
    const component = readFileSync(resolve(process.cwd(), "src/components/Logo.tsx"), "utf8");
    expect(component).toContain('"/brand/care-haus-logo-primary.png"');
    expect(component).toContain('data-logo-source="Logo final 1.png"');
    expect(component).not.toMatch(/wordmark-(ink|cream)|brand-logo-monogram/);
  });

  it("ships a 1280 by 320 PNG derivative in the public build input", () => {
    const png = readFileSync(resolve(process.cwd(), "public/brand/care-haus-logo-primary.png"));
    expect(png.subarray(1, 4).toString()).toBe("PNG");
    expect(png.readUInt32BE(16)).toBe(1280);
    expect(png.readUInt32BE(20)).toBe(320);
  });
});

describe("client-directed public experience", () => {
  const home = readFileSync(resolve(process.cwd(), "src/app/page.tsx"), "utf8");
  const navigation = readFileSync(resolve(process.cwd(), "src/components/Nav.tsx"), "utf8");

  it("uses the approved hero hierarchy and destinations", () => {
    expect(home).toContain("Welcome to Care Haus");
    expect(home).toContain("Care for every phase, stage, and change");
    expect(home).toContain('<Logo size="hero" placement="hero" decorative priority />');
    expect(navigation).toContain('<Logo compact priority size="header" placement="header" />');
    expect(home).toContain('href="/care" className="btn">Explore services');
    expect(home).toContain('href="/how-it-works"');
    expect(home).toContain('href="/start"');
    expect(home).not.toMatch(/Care for what|Get treated|No insurance needed|Free discreet shipping/);
  });

  it("keeps repeated hero branding decorative while the header remains the accessible identity", () => {
    const component = readFileSync(resolve(process.cwd(), "src/components/Logo.tsx"), "utf8");
    expect(component).toContain('alt={decorative ? "" : "Care Haus"}');
    expect(component).toContain("aria-hidden={decorative || undefined}");
    expect(navigation).toContain('aria-label="Care Haus home"');
  });

  it("retains login and routes Book Now through service selection", () => {
    expect(navigation).toContain('href="/login"');
    expect(navigation).toContain('href="/care" className="btn btn-sm">Book Now');
  });

  it("does not use physician-only generic public positioning", () => {
    expect(home).not.toMatch(/real doctors|physician-led|doctor-led/i);
    expect(home).toContain("licensed clinicians");
  });
});
