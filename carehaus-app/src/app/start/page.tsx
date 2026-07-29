"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import DemoNotice from "@/components/DemoNotice";
import { ASSESSMENT_QUESTIONS, assessmentResult, type AssessmentAnswers } from "@/lib/assessment";
import { priceLabel } from "@/lib/services";

export default function StartPage() {
  const [answers, setAnswers] = useState<AssessmentAnswers>({});
  const [step, setStep] = useState(0);
  const questions = useMemo(() => {
    const first = ASSESSMENT_QUESTIONS[0];
    return answers.concern === "vaginal" ? [first, ASSESSMENT_QUESTIONS[1]] : [first];
  }, [answers.concern]);
  const done = step >= questions.length;
  const current = questions[step];
  const result = done ? assessmentResult(answers) : null;
  const progress = done ? 100 : ((step + 1) / (questions.length + 1)) * 100;

  const choose = (questionId: string, optionId: string) => {
    setAnswers((value) => ({ ...value, [questionId]: optionId }));
    setStep((value) => value + 1);
  };
  const back = () => setStep((value) => Math.max(0, value - 1));
  const restart = () => { setAnswers({}); setStep(0); };

  return (
    <>
      <Nav />
      <main className="bg-surface min-h-[72vh]">
        <div className="max-w-[720px] mx-auto px-4 sm:px-10 py-10 sm:py-14">
          <DemoNotice compact className="mb-6" />
          <div className="flex items-center justify-between mb-2 text-xs font-semibold text-muted">
            <span>{done ? "Recommendations" : `Question ${step + 1} of ${questions.length}`}</span>
            {step > 0 && !done ? <button onClick={back} className="min-h-11 px-2 hover:text-clay">← Back</button> : null}
          </div>
          <div className="h-1.5 bg-cream-deep rounded-full overflow-hidden mb-8" aria-label={`${Math.round(progress)}% complete`}>
            <div className="h-full bg-clay transition-[width]" style={{ width: `${progress}%` }} />
          </div>

          {!done && current ? (
            <section>
              <span className="tag">Find your care</span>
              <h1 className="text-[clamp(28px,4vw,40px)] mt-4 mb-2">{current.prompt}</h1>
              <p className="text-body mb-7">{current.help ?? "Choose the option that feels closest."}</p>
              <div className="space-y-3">
                {current.options.map((option) => (
                  <button key={option.id} onClick={() => choose(current.id, option.id)} className="surface-card w-full min-h-16 text-left px-5 py-4 flex items-center justify-between gap-4 hover:border-clay focus-visible:border-clay">
                    <span className="font-semibold text-ink">{option.label}</span><span aria-hidden className="text-clay text-xl">→</span>
                  </button>
                ))}
              </div>
              <p className="text-xs text-muted mt-7">This tool supports service navigation only. It does not diagnose, assess urgency, or replace medical advice.</p>
            </section>
          ) : result ? (
            <section>
              <span className="tag">Care options</span>
              <h1 className="text-[clamp(28px,4vw,40px)] mt-4 mb-2">
                {result.outcome === "recommend" ? "We can help address your needs with the following services." : "Let’s find the right next step."}
              </h1>
              <p className="text-body mb-7">{result.rationale}</p>
              {result.services.length ? (
                <div className="space-y-4">
                  {result.services.map((item) => (
                    <article key={item.slug} className="surface-card p-5 sm:p-6">
                      <div className="flex flex-col sm:flex-row gap-4 sm:items-start">
                        <div className="flex-1">
                          <h2 className="text-xl">{item.name}</h2>
                          <p className="text-sm text-muted mt-1">{item.desc}</p>
                          <p className="text-sm mt-3">{result.rationale}</p>
                          <div className="flex flex-wrap gap-2 mt-4">
                            {item.modes.map((mode) => <span key={mode} className="tag">{mode}</span>)}
                            <span className="tag">{item.pathway.schedulingRequired ? "Appointment-based" : "Review pathway"}</span>
                          </div>
                        </div>
                        <div className="sm:text-right">
                          <div className="font-serif text-xl font-semibold text-ink">{priceLabel(item)} <span className="block text-[11px] font-sans font-normal text-muted">Price pending owner verification</span></div>
                          <Link href={`/pathway?service=${item.slug}`} className="btn btn-sm mt-3">Continue</Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="surface-card p-6">
                  <p className="mb-4">The current catalogue does not provide a responsible match for that answer.</p>
                  <Link href="/login?next=/account?tab=messages" className="btn">Explore the contact pathway</Link>
                </div>
              )}
              <div className="flex flex-wrap gap-5 mt-7">
                <button onClick={restart} className="font-semibold text-clay hover:underline">Restart assessment</button>
                <Link href="/care" className="font-semibold text-body hover:text-clay">Browse all services</Link>
              </div>
            </section>
          ) : null}
        </div>
      </main>
      <Footer />
    </>
  );
}
