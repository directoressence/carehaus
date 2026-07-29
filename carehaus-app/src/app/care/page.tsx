import Link from "next/link";
import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { SERVICES, CATEGORIES, priceLabel } from "@/lib/services";

export const metadata: Metadata = {
  title: "Treatments & Pricing",
  description:
    "Explore the current Care Haus service catalogue and its intended virtual and in-person care pathways.",
  alternates: { canonical: "/care" },
};

export default function CarePage() {
  return (
    <>
      <Nav />

      <header className="bg-surface border-b border-line">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-10 py-14 text-center">
          <span className="tag">Treatments &amp; pricing</span>
          <h1 className="text-[clamp(32px,4.6vw,50px)] my-4">What we treat</h1>
          <p className="text-lg text-body max-w-[620px] mx-auto">
            Explore intended cash-pay pathways for virtual and in-person care. Prices, availability, and clinical-review requirements remain subject to final approval.
          </p>
        </div>
      </header>

      <section id="pricing" className="py-16">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-10">
          {CATEGORIES.map((cat) => (
            <div key={cat} className="mb-12 last:mb-0">
              <h2 className="font-serif text-2xl text-ink mb-5">{cat}</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {SERVICES.filter((s) => s.cat === cat).map((s) => (
                  <Link key={s.slug} href={`/pathway?service=${s.slug}`} className="card p-5 flex flex-col hover:-translate-y-1 transition hover:shadow-[0_18px_44px_-26px_rgba(60,45,30,.4)]">
                    <div className="flex justify-between items-start gap-3">
                      <h3 className="text-[17px] font-serif text-ink">{s.name}</h3>
                      <span className="font-serif font-semibold text-clay-dark whitespace-nowrap">{priceLabel(s)}</span>
                    </div>
                    <p className="text-sm text-muted mt-1.5 flex-1">{s.desc}</p>
                    <div className="flex items-center gap-2 mt-4">
                      {s.modes.map((m) => (
                        <span key={m} className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-sand text-body">{m}</span>
                      ))}
                      <span className="ml-auto text-sm font-semibold text-clay">Start →</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-10">
          <div className="bg-clay rounded-[18px] text-center py-14 px-8 text-white">
            <h2 className="text-white text-[clamp(24px,3.2vw,36px)] mb-3">Not sure which is right for you?</h2>
            <p className="text-[#fbeee6] max-w-[460px] mx-auto mb-6">Use the guided assessment to explore the Care Haus service catalogue. It supports navigation and does not diagnose.</p>
            <Link href="/start" className="btn" style={{ background: "#fff", color: "#9A5739", borderColor: "#fff" }}>Find a care pathway</Link>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
