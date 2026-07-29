"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";

import DemoNotice from "@/components/DemoNotice";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import { priceLabel, serviceBySlug, type IntakeField, type Mode } from "@/lib/services";
import { createJourney } from "@/lib/workflow";

type IntakeAnswers = Record<string, string | boolean>;

const PATHWAY_LABELS = {
  "async-telehealth": "Asynchronous clinician review",
  "scheduled-telehealth": "Scheduled telehealth",
  "in-person": "In-person care",
  referral: "Referral-originated care",
  "clinician-approval": "Clinician approval pathway",
  "testing-future": "Testing pathway — future integration",
} as const;

function IntakeControl({ field, value, onChange }: { field: IntakeField; value: string | boolean | undefined; onChange: (value: string | boolean) => void }) {
  if (field.kind === "textarea") return <textarea id={field.id} rows={4} value={String(value ?? "")} onChange={(event) => onChange(event.target.value)} />;
  if (field.kind === "select") return (
    <select id={field.id} value={String(value ?? "")} onChange={(event) => onChange(event.target.value)}>
      <option value="">Select an option</option>
      {field.options?.map((option) => <option key={option} value={option}>{option}</option>)}
    </select>
  );
  if (field.kind === "boolean") return <input id={field.id} type="checkbox" checked={Boolean(value)} onChange={(event) => onChange(event.target.checked)} className="h-5 w-5 accent-clay" />;
  return <input id={field.id} value={String(value ?? "")} onChange={(event) => onChange(event.target.value)} />;
}

function PathwayContent() {
  const searchParams = useSearchParams();
  const service = serviceBySlug(searchParams.get("service") ?? "");
  const storageKey = `carehaus_demo_pathway_${service?.slug ?? "unknown"}`;
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState<Mode | null>(service?.modes[0] ?? null);
  const [answers, setAnswers] = useState<IntakeAnswers>({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as { step?: number; mode?: Mode; answers?: IntakeAnswers };
      queueMicrotask(() => {
        setStep(parsed.step ?? 0);
        setMode(parsed.mode ?? service?.modes[0] ?? null);
        setAnswers(parsed.answers ?? {});
      });
    } catch {
      window.localStorage.removeItem(storageKey);
    }
  }, [service?.modes, storageKey]);

  const journey = useMemo(
    () => service ? createJourney(service.slug, service.pathway.primary, service.pathway.intakeTiming) : null,
    [service],
  );

  if (!service || !journey) return (
    <>
      <Nav />
      <main className="page-container py-16">
        <h1>Choose a Care Haus service first</h1>
        <p className="text-body mt-3 mb-6">This pathway link does not identify a current catalogue service.</p>
        <Link href="/care" className="btn">Browse services</Link>
      </main>
      <Footer />
    </>
  );

  const save = (nextStep = step) => {
    window.localStorage.setItem(storageKey, JSON.stringify({ step: nextStep, mode, answers }));
    setSaved(true);
  };
  const continueTo = (nextStep: number) => {
    save(nextStep);
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const requiredComplete = service.pathway.serviceIntake
    .filter((field) => field.required)
    .every((field) => Boolean(answers[field.id]));
  const isFutureBlocked = service.pathway.primary === "testing-future";

  return (
    <>
      <Nav />
      <main className="bg-surface min-h-[75vh]">
        <div className="page-container py-10 sm:py-14">
          <DemoNotice compact className="mb-6" />
          <div className="max-w-[820px] mx-auto">
            <div className="flex items-center justify-between text-xs font-semibold text-muted mb-2">
              <span>Step {step + 1} of 3</span>
              {saved ? <span role="status">Progress saved in this browser</span> : null}
            </div>
            <div className="h-1.5 rounded-full bg-cream-deep overflow-hidden mb-8" aria-label={`${((step + 1) / 3) * 100}% complete`}>
              <div className="h-full bg-clay" style={{ width: `${((step + 1) / 3) * 100}%` }} />
            </div>

            {step === 0 ? (
              <section className="surface-card p-6 sm:p-8">
                <span className="tag">{PATHWAY_LABELS[service.pathway.primary]}</span>
                <div className="flex flex-col sm:flex-row sm:items-start gap-6 mt-4">
                  <div className="flex-1">
                    <h1 className="text-[clamp(28px,4vw,42px)]">{service.name}</h1>
                    <p className="text-body mt-3">{service.desc}</p>
                  </div>
                  <div className="sm:text-right">
                    <div className="font-serif text-2xl font-semibold">{priceLabel(service)}</div>
                    <div className="text-xs text-muted">Pricing requires owner verification</div>
                  </div>
                </div>
                <dl className="grid sm:grid-cols-2 gap-4 mt-8 text-sm">
                  <div><dt className="font-bold text-ink">Clinical review</dt><dd className="text-muted">{service.pathway.clinicianApprovalBeforeFulfilment ? "Required before any fulfilment" : "Configured by the service pathway"}</dd></div>
                  <div><dt className="font-bold text-ink">Intake timing</dt><dd className="text-muted">{service.pathway.intakeTiming.replaceAll("-", " ")}</dd></div>
                  <div><dt className="font-bold text-ink">Appointment</dt><dd className="text-muted">{service.pathway.schedulingRequired ? "Required" : "Not required by this demo configuration"}</dd></div>
                  <div><dt className="font-bold text-ink">External systems</dt><dd className="text-muted">No payment, EMR, laboratory, or communication service is connected</dd></div>
                </dl>
                {service.modes.length > 1 ? (
                  <fieldset className="mt-8">
                    <legend className="font-bold text-ink mb-3">How would you prefer to receive care?</legend>
                    <div className="flex flex-wrap gap-3">
                      {service.modes.map((item) => <button type="button" key={item} onClick={() => setMode(item)} className={`btn ${mode === item ? "" : "btn-ghost"}`}>{item}</button>)}
                    </div>
                  </fieldset>
                ) : null}
                <div className="flex flex-wrap gap-3 mt-8">
                  <button type="button" className="btn" onClick={() => continueTo(1)}>Continue to minimum intake</button>
                  <Link href="/care" className="btn btn-ghost">Choose another service</Link>
                </div>
              </section>
            ) : null}

            {step === 1 ? (
              <section className="surface-card p-6 sm:p-8">
                <span className="tag">Progressive intake</span>
                <h1 className="text-3xl mt-4">Only what this stage needs</h1>
                <p className="text-body mt-2 mb-6">This demonstration saves fictional answers in this browser. A production intake must be stored in the approved clinical system.</p>
                <div className="space-y-5">
                  {service.pathway.serviceIntake.map((field) => (
                    <div className="field" key={field.id}>
                      <label htmlFor={field.id}>{field.label} {field.required ? <span aria-label="required">*</span> : <span className="text-muted">(optional)</span>}</label>
                      {field.help ? <p id={`${field.id}-help`} className="text-xs text-muted mb-2">{field.help}</p> : null}
                      <IntakeControl field={field} value={answers[field.id]} onChange={(value) => setAnswers((current) => ({ ...current, [field.id]: value }))} />
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-3 mt-8">
                  <button type="button" className="btn btn-ghost" onClick={() => setStep(0)}>Back</button>
                  <button type="button" className="btn" disabled={!requiredComplete} onClick={() => continueTo(2)}>Review next step</button>
                  <button type="button" className="font-semibold text-clay px-3" onClick={() => save()}>Save and return later</button>
                </div>
              </section>
            ) : null}

            {step === 2 ? (
              <section className="surface-card p-6 sm:p-8">
                <span className="tag">Next step</span>
                <h1 className="text-3xl mt-4">{isFutureBlocked ? "This pathway needs an approved integration" : service.pathway.schedulingRequired ? "Continue to simulated scheduling" : "Ready for simulated clinician review"}</h1>
                <p className="text-body mt-3">
                  {isFutureBlocked
                    ? "Care Haus can demonstrate the intended testing states, but cannot create a laboratory order or fulfil a kit."
                    : service.pathway.schedulingRequired
                      ? `You selected ${mode?.toLowerCase()} care. The scheduling screen uses illustrative availability and creates no real appointment.`
                      : "Submitting would create a browser-local staff task only. It would not contact a clinician, charge a card, or create an EMR record."}
                </p>
                <DemoNotice context={service.pathway.schedulingRequired ? "booking" : "clinical"} className="mt-6" />
                <div className="flex flex-wrap gap-3 mt-8">
                  <button type="button" className="btn btn-ghost" onClick={() => setStep(1)}>Back</button>
                  {isFutureBlocked ? <Link href="/login?next=/account?tab=messages" className="btn">Contact the team pathway</Link> : service.pathway.schedulingRequired ? <Link href={`/book?service=${service.slug}&mode=${mode}`} className="btn">Open simulated scheduling</Link> : <button type="button" className="btn" onClick={() => save(2)}>Submit simulated review task</button>}
                </div>
              </section>
            ) : null}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

export default function PathwayPage() {
  return <Suspense fallback={<div className="min-h-screen bg-surface" aria-label="Loading care pathway" />}><PathwayContent /></Suspense>;
}
