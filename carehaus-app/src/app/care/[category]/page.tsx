import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import DemoNotice from "@/components/DemoNotice";
import PublicServiceCard from "@/components/PublicServiceCard";
import { PUBLIC_CATEGORIES, publicCategoryBySlug, servicesForPublicCategory } from "@/lib/services";

export const dynamicParams = false;

export function generateStaticParams() {
  return PUBLIC_CATEGORIES.map((category) => ({ category: category.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category: slug } = await params;
  const category = publicCategoryBySlug(slug);
  if (!category) return {};
  return {
    title: category.name,
    description: category.intro,
    alternates: { canonical: `/care/${category.slug}` },
  };
}

export default async function ServiceCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category: slug } = await params;
  const category = publicCategoryBySlug(slug);
  if (!category) notFound();
  const services = servicesForPublicCategory(category.slug);

  return (
    <>
      <Nav />
      <main>
        <header className="bg-surface border-b border-line">
          <div className="max-w-[900px] mx-auto px-6 sm:px-10 py-16 text-center">
            <span className="tag">Care across every phase and stage</span>
            <h1 className="text-[clamp(36px,5vw,58px)] my-5">{category.name}</h1>
            <p className="text-lg text-body max-w-[680px] mx-auto">{category.intro}</p>
          </div>
        </header>

        <section className="py-16" aria-labelledby="category-services">
          <div className="max-w-[1200px] mx-auto px-6 sm:px-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
              <div>
                <span className="text-xs uppercase tracking-[.14em] text-clay-dark font-semibold">Current demonstration catalogue</span>
                <h2 id="category-services" className="text-[clamp(28px,3.5vw,40px)] mt-2">Available care pathways</h2>
              </div>
              <Link href="/start" className="btn btn-ghost">Let us help you find the right care</Link>
            </div>
            {services.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {services.map((service) => <PublicServiceCard key={service.slug} service={service} />)}
              </div>
            ) : (
              <div className="card p-8">
                <h3>Services are being defined</h3>
                <p className="mt-2">Care Haus has not yet approved services or pricing for this category. Nothing has been invented to fill the gap.</p>
              </div>
            )}
            <p className="text-xs text-muted mt-5">* Demonstration pricing remains subject to owner, clinical and operational approval.</p>
            {category.slug === "hormone-weight-care" && (
              <div className="mt-6 space-y-3"><DemoNotice /><p className="text-sm text-muted">No weight-care service is currently approved in the central catalogue. This category is ready for the client’s separate treatment and pricing document without creating unsupported offerings.</p></div>
            )}
            {category.slug === "early-pregnancy-postpartum-care" && (
              <div className="mt-6 space-y-3"><DemoNotice /><p className="text-sm text-muted">The current catalogue includes a pregnancy-options pathway. Additional early-pregnancy and postpartum services remain pending client and clinical definition.</p></div>
            )}
          </div>
        </section>

        <section className="py-16 bg-sand">
          <div className="max-w-[760px] mx-auto px-6 sm:px-10 text-center">
            <span className="tag">What happens next</span>
            <h2 className="text-[clamp(28px,3.5vw,40px)] mt-4">A pathway shaped around the service</h2>
            <p className="text-body mt-3">Care format, scheduling, intake and clinician-review requirements come from the shared service catalogue. Purchasing or starting a pathway never guarantees medication, diagnosis or fulfilment.</p>
            <div className="flex justify-center gap-3 flex-wrap mt-7">
              <Link href="/start" className="btn">Find your care</Link>
              <Link href="/care" className="btn btn-ghost">Explore all services</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
