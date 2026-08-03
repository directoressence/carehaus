import Link from "next/link";

export const CARE_STEPS = [
  {
    title: "Choose your care",
    body: "Find your desired treatment or concern, then tell us only what is needed for that care pathway.",
  },
  {
    title: "Clinician review",
    body: "A licensed provider would review your request or meet with you for a scheduled visit. Timing and format depend on the service and remain unconnected in this demo.",
  },
  {
    title: "Treatment",
    body: "If clinically appropriate, the future care system would provide treatment instructions and the configured pharmacy or fulfilment option. Nothing is prescribed, shipped or transmitted in this demo.",
  },
] as const;

export default function HowItWorks({ includeLink = true }: { includeLink?: boolean }) {
  return (
    <div>
      <div className="grid md:grid-cols-3 gap-5">
        {CARE_STEPS.map((step, index) => (
          <article key={step.title} className="card p-6">
            <span className="w-10 h-10 rounded-full bg-clay-soft text-clay-dark font-serif text-lg flex items-center justify-center mb-5" aria-hidden>{index + 1}</span>
            <h3 className="text-xl">{step.title}</h3>
            <p className="text-[15px] text-body mt-2">{step.body}</p>
          </article>
        ))}
      </div>
      {includeLink && <div className="text-center mt-8"><Link href="/how-it-works" className="btn btn-ghost">See how care pathways work</Link></div>}
    </div>
  );
}
