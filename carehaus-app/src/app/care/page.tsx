import Link from "next/link";
import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import PublicServiceCard from "@/components/PublicServiceCard";
import { PUBLIC_CATEGORIES, SERVICES, servicesForPublicCategory } from "@/lib/services";

export const metadata: Metadata = {
  title: "Women’s Health Services",
  description: "Explore Care Haus women’s healthcare categories and current demonstration service pathways.",
  alternates: { canonical: "/care" },
};

export default function CarePage() {
  const mapped = new Set(PUBLIC_CATEGORIES.flatMap((category) => servicesForPublicCategory(category.slug).map((service) => service.slug)));
  const additional = SERVICES.filter((service) => !mapped.has(service.slug));

  return (
    <>
      <Nav />
      <main>
        <header className="bg-surface border-b border-line">
          <div className="max-w-[900px] mx-auto px-6 sm:px-10 py-16 text-center">
            <span className="tag">Explore services</span>
            <h1 className="text-[clamp(38px,5vw,58px)] my-5">Care across every phase, stage, and change</h1>
            <p className="text-lg text-body max-w-[700px] mx-auto">
              Browse the current women’s healthcare catalogue by category. Demonstration prices, formats and availability remain subject to owner, clinical and operational approval.
            </p>
          </div>
        </header>

        <section id="services" className="py-16">
          <div className="max-w-[1200px] mx-auto px-6 sm:px-10">
            <div className="service-category-grid">
              {PUBLIC_CATEGORIES.map((category, index) => {
                const count = servicesForPublicCategory(category.slug).length;
                return (
                  <Link key={category.slug} href={`/care/${category.slug}`} className="service-category-card card">
                    <span className="service-category-number" aria-hidden>0{index + 1}</span>
                    <h2 className="text-[1.35rem]">{category.name}</h2>
                    <p>{category.intro}</p>
                    <span className="service-category-meta">{count} current demonstration {count === 1 ? "service" : "services"}</span>
                    <span className="service-category-link">Explore category <span aria-hidden>→</span></span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {additional.length > 0 && (
          <section id="additional-services" className="py-16 bg-sand">
            <div className="max-w-[1200px] mx-auto px-6 sm:px-10">
              <div className="max-w-[700px] mb-8">
                <span className="tag">Additional current pathways</span>
                <h2 className="text-[clamp(28px,3.6vw,40px)] mt-4">Services awaiting category confirmation</h2>
                <p className="mt-3">These existing catalogue items remain available without being forced into one of the five client categories before the treatment and pricing document is supplied.</p>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">{additional.map((service) => <PublicServiceCard key={service.slug} service={service} />)}</div>
            </div>
          </section>
        )}

        <section className="py-16">
          <div className="max-w-[760px] mx-auto px-6 sm:px-10 text-center">
            <h2 className="text-[clamp(28px,3.6vw,40px)]">Not sure which care pathway fits?</h2>
            <p className="text-body mt-3">The guided assessment supports service navigation and does not diagnose.</p>
            <Link href="/start" className="btn mt-7">Let us help you find the right care</Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
