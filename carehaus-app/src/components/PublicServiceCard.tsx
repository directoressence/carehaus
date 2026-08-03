import Link from "next/link";
import { priceLabel, type Service } from "@/lib/services";

export default function PublicServiceCard({ service }: { service: Service }) {
  const pathwayLabel = service.pathway.asynchronousEligible
    ? "Asynchronous pathway"
    : service.pathway.schedulingRequired
      ? "Appointment-based"
      : "Pathway configured";
  return (
    <article className="card p-5 flex flex-col">
      <div className="flex justify-between items-start gap-3">
        <h3 className="text-[18px] text-ink">{service.name}</h3>
        <span className="font-serif font-semibold text-clay-dark whitespace-nowrap">{priceLabel(service)}*</span>
      </div>
      <p className="text-sm text-muted mt-2 flex-1">{service.desc}</p>
      <div className="flex flex-wrap gap-2 mt-4" aria-label="Available care formats">
        {service.modes.map((mode) => <span key={mode} className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-sand text-body">{mode}</span>)}
        <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-olive-soft text-body">{pathwayLabel}</span>
      </div>
      <Link href={`/pathway?service=${service.slug}`} className="inline-flex mt-5 min-h-11 items-center text-sm font-semibold text-clay-dark hover:text-clay">
        Explore this care pathway <span aria-hidden className="ml-1">→</span>
      </Link>
    </article>
  );
}
