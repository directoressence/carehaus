import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Foundations from "@/components/Foundations";
import HowItWorks from "@/components/HowItWorks";
import Logo from "@/components/Logo";
import { PUBLIC_CATEGORIES, servicesForPublicCategory } from "@/lib/services";
import { IconChannels, IconClinician, IconPricing } from "@/components/icons";

const faqs = [
  { q: "What kind of care does Care Haus offer?", a: "Care Haus is being designed as a comprehensive women’s healthcare practice spanning gynecological, sexual, pregnancy-options, hair, hormone and future life-stage care. The current demonstration catalogue is narrower than the intended practice." },
  { q: "How does transparent cash-pay pricing work?", a: "The demonstration shows intended catalogue prices before a pathway begins. Final fees, inclusions and payment policy require owner approval, and no card is collected in this demo." },
  { q: "Is care virtual or in person?", a: "The catalogue shows virtual and in-person formats only where currently configured. Final availability depends on service, location, clinician licensing and operational approval." },
  { q: "Who makes clinical decisions?", a: "Care Haus is designed so licensed clinicians—not automated tools—make diagnosis, prescribing and treatment decisions. The current demonstration does not submit a real clinical request." },
];

const SITE = "https://carehaus-live-25346.netlify.app";

export default function Home() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE}/#organization`,
        name: "Care Haus",
        url: SITE,
        description: "A demonstration of a comprehensive, modern women’s healthcare practice.",
        logo: `${SITE}/brand/care-haus-logo-primary.png`,
        image: `${SITE}/brand/care-haus-social-preview.png`,
      },
      { "@type": "WebSite", "@id": `${SITE}/#website`, url: SITE, name: "Care Haus", publisher: { "@id": `${SITE}/#organization` } },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Nav />
      <main>
        <header className="bg-surface">
          <div className="max-w-[1200px] mx-auto px-6 sm:px-10 py-9 sm:py-11 lg:py-12">
            <div className="hero-brand-moment">
              <Logo size="hero" placement="hero" decorative priority />
            </div>
            <div className="hero-content-grid">
              <div className="hero-copy">
                <span className="text-xs uppercase tracking-[.16em] text-clay-dark font-semibold">Welcome to Care Haus</span>
                <h1 className="text-[clamp(42px,5.6vw,68px)] my-5 leading-[1.03] max-w-[680px]">Care for every phase, stage, and change</h1>
                <p className="text-[clamp(17px,1.6vw,20px)] text-body max-w-[610px] leading-relaxed">
                  You know your body. Our licensed clinicians bring the expertise, clear options and thoughtful support to help you care for it—without judgment, pressure or guesswork.
                </p>
                <div className="flex gap-3 flex-wrap mt-8">
                  <Link href="/care" className="btn">Explore services</Link>
                  <Link href="/how-it-works" className="btn btn-ghost">How it works</Link>
                </div>
                <Link href="/start" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-clay-dark hover:text-clay mt-3">
                  Not sure where to begin? Let us help you find the right care <span aria-hidden>→</span>
                </Link>
              </div>
              <div className="hero-editorial-image">
                <picture>
                  <source media="(max-width: 600px)" srcSet="/img/care-haus-clinician-consultation-800.jpg" />
                  <source media="(max-width: 1200px)" srcSet="/img/care-haus-clinician-consultation-1200.jpg" />
                  <img
                    src="/img/care-haus-clinician-consultation.jpg"
                    width={1200}
                    height={1800}
                    alt="A clinician listens while speaking privately with a patient in a calm care setting"
                    fetchPriority="high"
                  />
                </picture>
              </div>
              <div className="hero-trust-grid">
                {[
                  [IconClinician, "Personalized, private clinical care"],
                  [IconPricing, "Transparent cash-pay pricing"],
                  [IconChannels, "Virtual & in-person options available"],
                ].map(([Icon, label]) => {
                  const TrustIcon = Icon as typeof IconClinician;
                  return (
                    <div key={label as string} className="hero-trust-point">
                      <span className="hero-trust-icon" aria-hidden><TrustIcon className="w-[18px] h-[18px]" /></span>
                      <span>{label as string}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </header>

        <section id="services" className="py-20" aria-labelledby="services-heading">
          <div className="max-w-[1200px] mx-auto px-6 sm:px-10">
            <div className="max-w-[700px] mb-10">
              <span className="tag">Services</span>
              <h2 id="services-heading" className="text-[clamp(32px,4.2vw,48px)] mt-4">Women’s healthcare, across more of life</h2>
              <p className="text-lg mt-3">Explore care by category, symptom or goal. Beauty-related care remains one part of a broader clinical practice—not the definition of it.</p>
            </div>
            <div className="service-category-grid">
              {PUBLIC_CATEGORIES.map((category, index) => {
                const count = servicesForPublicCategory(category.slug).length;
                return (
                  <Link key={category.slug} href={`/care/${category.slug}`} className="service-category-card card">
                    <span className="service-category-number" aria-hidden>0{index + 1}</span>
                    <h3>{category.name}</h3>
                    <p>{category.intro}</p>
                    <span className="service-category-meta">{count > 0 ? `${count} current demonstration ${count === 1 ? "service" : "services"}` : "Catalogue pending"}</span>
                    <span className="service-category-link">Explore category <span aria-hidden>→</span></span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        <section className="assessment-prompt">
          <div className="max-w-[1000px] mx-auto px-6 sm:px-10 py-14 flex flex-col md:flex-row md:items-center justify-between gap-7">
            <div>
              <span className="text-xs uppercase tracking-[.15em] font-semibold text-clay-dark">Guided service navigation</span>
              <h2 className="text-[clamp(28px,3.8vw,42px)] mt-2">Not sure where to begin?</h2>
              <p className="mt-2 max-w-[620px]">Answer a few non-diagnostic questions and explore care pathways from the current catalogue.</p>
            </div>
            <Link href="/start" className="btn flex-none">Let us help you find the right care</Link>
          </div>
        </section>

        <section id="how" className="py-20 bg-sand">
          <div className="max-w-[1200px] mx-auto px-6 sm:px-10">
            <div className="text-center max-w-[680px] mx-auto mb-11">
              <span className="tag">3 simple steps</span>
              <h2 className="text-[clamp(32px,4.2vw,48px)] mt-4">Care how you want it, when you need it.</h2>
            </div>
            <HowItWorks />
          </div>
        </section>

        <section id="why" className="py-20">
          <div className="max-w-[1000px] mx-auto px-6 sm:px-10">
            <span className="tag">Why Care Haus</span>
            <h2 className="text-[clamp(34px,4.5vw,52px)] mt-5">Care, built to a higher standard.</h2>
            <p className="text-lg text-body leading-relaxed mt-5">
              Care Haus was created to address the gaps women encounter throughout a lifetime of healthcare. Your health deserves more than rushed visits, fragmented answers or being told that uncomfortable symptoms are simply something you have to live with. Our intended licensed-clinician model combines evidence-based care with curiosity, kindness and an individualized approach. We listen to what you know about your body, help you understand your options and support the decisions that feel right for you.
            </p>
            <Link href="/why-care-haus" className="inline-flex min-h-11 items-center text-sm font-semibold text-clay-dark mt-4">Read why Care Haus was created <span aria-hidden className="ml-1">→</span></Link>
          </div>
        </section>

        <section id="foundations" className="pb-20">
          <div className="max-w-[1200px] mx-auto px-6 sm:px-10">
            <div className="max-w-[620px] mb-9">
              <span className="text-xs uppercase tracking-[.14em] text-clay-dark font-semibold">Foundations of Care</span>
              <h2 className="text-[clamp(30px,4vw,44px)] mt-3">Care that considers more</h2>
            </div>
            <Foundations />
          </div>
        </section>

        <section id="health-topics" className="health-topics-band">
          <div className="max-w-[1200px] mx-auto px-6 sm:px-10 py-20">
            <p className="health-topics-list">Periods. Painful sex. Infections. Abortion. Postpartum depression. Perimenopause. Libido. Weight loss.</p>
            <h2>Nothing about your health is too awkward, complicated or insignificant to discuss here.</h2>
          </div>
        </section>

        <section className="py-20">
          <div className="max-w-[900px] mx-auto px-6 sm:px-10 text-center">
            <span className="tag">Human clinical care</span>
            <h2 className="text-[clamp(30px,4vw,46px)] mt-4">Listening first. Clear options next.</h2>
            <p className="text-lg text-body mt-4">Care Haus is designed around licensed clinicians remaining responsible for clinical review and decisions. Credentials, availability and service coverage will be published only after operational verification.</p>
          </div>
        </section>

        <section className="py-20 bg-sand">
          <div className="max-w-[760px] mx-auto px-6 sm:px-10">
            <div className="text-center mb-11"><span className="tag">Common questions</span><h2 className="text-[clamp(30px,4vw,44px)] mt-4">Straightforward answers</h2></div>
            {faqs.map((item, index) => (
              <details key={item.q} open={index === 0} className="card mb-3 px-5 group">
                <summary className="list-none cursor-pointer py-5 flex justify-between gap-4 font-semibold text-ink">{item.q}<span className="text-clay text-2xl transition group-open:rotate-45" aria-hidden>+</span></summary>
                <div className="pb-5 text-[15px]">{item.a}</div>
              </details>
            ))}
          </div>
        </section>

        <section className="py-20">
          <div className="max-w-[1200px] mx-auto px-6 sm:px-10">
            <div className="bg-clay rounded-[22px] text-center py-16 px-8 text-white">
              <h2 className="text-white text-[clamp(28px,3.8vw,44px)]">Find the care that fits what you need now</h2>
              <p className="text-[#fbeee6] max-w-[560px] mx-auto mt-3">Browse the current service categories or use the guided assessment. Every action remains clearly simulated until Care Haus completes its clinical and operational integrations.</p>
              <div className="flex justify-center gap-3 flex-wrap mt-7">
                <Link href="/care" className="btn" style={{ background: "#fff", color: "#9A5739", borderColor: "#fff" }}>Explore services</Link>
                <Link href="/start" className="btn" style={{ background: "transparent", color: "#fff", borderColor: "rgba(255,255,255,.65)" }}>Find your care</Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
