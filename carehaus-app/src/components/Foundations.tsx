export const FOUNDATIONS = [
  {
    title: "The full picture",
    body: "We consider your symptoms, health history, daily life and goals to provide care that sees the whole person—not just the immediate concern.",
  },
  {
    title: "Care on your terms",
    body: "Healthcare should work with your life, not create another obstacle in it. Choose from configured virtual or in-person pathways, with efficient visits, transparent cash-pay pricing and clear next steps.",
  },
  {
    title: "More than an appointment",
    body: "Good care doesn’t end when your appointment does. We help you understand your options, navigate your next steps and feel supported as your symptoms, priorities and needs evolve.",
  },
  {
    title: "Evidence with intention",
    body: "We combine current clinical evidence with your unique situation. You’ll receive clear, thoughtful recommendations focused on what can meaningfully benefit your health and wellbeing.",
  },
] as const;

export default function Foundations() {
  return (
    <div className="grid sm:grid-cols-2 gap-4">
      {FOUNDATIONS.map((foundation, index) => (
        <details key={foundation.title} className="foundation-card card group">
          <summary className="list-none cursor-pointer min-h-[150px] p-6 flex flex-col justify-between gap-8">
            <span className="text-xs uppercase tracking-[.15em] text-clay-dark font-semibold">Foundation {index + 1}</span>
            <span className="flex justify-between items-end gap-4">
              <span className="font-serif text-[clamp(21px,2.6vw,28px)] text-ink">{foundation.title}</span>
              <span className="foundation-toggle" aria-hidden>+</span>
            </span>
          </summary>
          <div className="px-6 pb-6 text-body max-w-[56ch]">{foundation.body}</div>
        </details>
      ))}
    </div>
  );
}
