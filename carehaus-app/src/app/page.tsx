import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { SERVICES, CATEGORIES } from "@/lib/services";
import { IconDiscreet, IconPricing, IconClinician, IconChannels, IconPortal } from "@/components/icons";

const steps = [
  { n: 1, t: "Choose your care", d: "Pick a treatment and tell us a little about your symptoms." },
  { n: 2, t: "A clinician reviews", d: "A licensed clinician would review the request before any treatment decision." },
  { n: 3, t: "Continue in one place", d: "The product is designed to connect visits, follow-up, messages, and record status in one patient portal." },
];
const faqs = [
  { q: "Do you take insurance?", a: "Care Haus is being designed around a direct-pay model. Final prices, inclusions, and payment policy require owner approval before launch." },
  { q: "Virtual or in person?", a: "The current catalogue demonstrates both formats where configured. Final service and location availability requires clinical and operational approval." },
  { q: "How quickly are requests reviewed?", a: "Review times and availability will be confirmed before launch. The demonstration does not submit a real request." },
  { q: "Who makes clinical decisions?", a: "Care Haus is designed so licensed clinicians—not automated tools—make diagnosis, prescribing, and treatment decisions." },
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
        description: "A product demonstration for a private, direct-pay healthcare experience.",
        logo: `${SITE}/brand/care-haus-logo-primary.png`,
        image: `${SITE}/brand/care-haus-social-preview.png`,
      },
      { "@type": "WebSite", "@id": `${SITE}/#website`, url: SITE, name: "Care Haus", publisher: { "@id": `${SITE}/#organization` } },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Nav />

      {/* HERO */}
      <header className="bg-surface">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-10 grid md:grid-cols-[1.05fr_1fr] gap-10 items-center py-16 md:py-20">
          <div>
            <span className="tag">Virtual &amp; in person · Direct-pay model</span>
            <h1 className="text-[clamp(38px,5.4vw,60px)] font-medium my-5 leading-[1.08]">
              Care for what<br /><em className="italic text-clay">actually matters.</em>
            </h1>
            <p className="text-lg text-body max-w-[450px] mb-7">
              A private, direct-pay care experience designed to connect treatment discovery, clinician-led visits, and ongoing care in one calm place.
            </p>
            <div className="flex gap-3 flex-wrap mb-3">
              <Link href="/book" className="btn">Plan a visit</Link>
              <Link href="/care" className="btn btn-ghost">See what we treat</Link>
            </div>
            <Link href="/start" className="inline-flex items-center gap-1.5 text-sm font-semibold text-clay-dark hover:text-clay mb-6">Not sure where to start? Take our 60-second assessment <span aria-hidden>→</span></Link>
            <div className="flex gap-5 flex-wrap text-sm text-muted font-medium">
              <span>✓ Clear pricing</span><span>✓ Virtual and in-person pathways</span><span>✓ Clinician-led decisions</span>
            </div>
          </div>
          <div className="rounded-3xl overflow-hidden shadow-[0_18px_44px_-26px_rgba(60,45,30,.4)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/care-people_aesthetic.jpg" alt="Care Haus" className="w-full aspect-[4/5] object-cover" />
          </div>
        </div>
      </header>

      {/* TRUST STRIP */}
      <div className="bg-clay-soft border-y border-line">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-10 flex flex-wrap justify-center gap-x-10 gap-y-3 py-4 text-sm font-semibold text-ink">
          <span><b className="text-clay-dark">Direct-pay</b> pricing</span>
          <span><b className="text-clay-dark">Direct-pay</b> model</span>
          <span><b className="text-clay-dark">Virtual &amp;</b> in person</span>
          <span><b className="text-clay-dark">One connected</b> portal</span>
        </div>
      </div>

      {/* WHY */}
      <section className="py-20">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-10">
          <div className="text-center max-w-[640px] mx-auto mb-12">
            <span className="tag">Why Care Haus</span>
            <h2 className="text-[clamp(28px,3.6vw,40px)] my-3">Care that respects your time, money and privacy</h2>
            <p className="text-lg text-body">Designed for care needs people may prefer to handle quietly, with a clear path from discovery to follow-up.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {[
              { Icon: IconDiscreet, t: "Discreet by design", d: "A calm digital path designed to reduce unnecessary exposure and administrative friction." },
              { Icon: IconPricing, t: "Clear direct-pay pricing", d: "The intended cost is shown before booking, without depending on insurance processing." },
              { Icon: IconClinician, t: "Clinician-led care", d: "The product is designed around licensed human review before diagnosis, prescribing, or treatment." },
              { Icon: IconChannels, t: "Virtual or in person", d: "Choose the visit format offered for your care need when scheduling." },
              { Icon: IconPortal, t: "One portal for everything", d: "Profile, visits, prescriptions, invoices and messages — all in one place that remembers you." },
            ].map(({ Icon, t, d }) => (
              <div key={t} data-aos="fade-up" className="card p-6">
                <span className="w-11 h-11 rounded-full bg-clay-soft text-clay-dark flex items-center justify-center mb-4" aria-hidden>
                  <Icon className="w-[22px] h-[22px]" />
                </span>
                <div className="font-serif text-lg text-ink leading-tight">{t}</div>
                <p className="text-sm text-muted mt-2">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="py-20 bg-surface">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-10">
          <div className="text-center max-w-[640px] mx-auto mb-12">
            <span className="tag">What we treat</span>
            <h2 className="text-[clamp(28px,3.6vw,40px)] my-3">Select care, done right</h2>
            <p className="text-lg text-body">A focused service catalogue with intended direct-pay prices and configured virtual or in-person pathways.</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CATEGORIES.map((cat) => {
              const count = SERVICES.filter((s) => s.cat === cat).length;
              return (
                <Link key={cat} href="/care" data-aos="fade-up" className="card p-6 text-center hover:-translate-y-1 transition hover:shadow-[0_18px_44px_-26px_rgba(60,45,30,.4)]">
                  <h3 className="text-lg font-serif text-ink">{cat}</h3>
                  <p className="text-sm text-muted mt-2">{count} treatments</p>
                  <span className="text-clay font-semibold text-sm mt-4 inline-block">View treatments →</span>
                </Link>
              );
            })}
          </div>
          <div className="text-center mt-10">
            <Link href="/care" className="btn">See all treatments &amp; pricing</Link>
          </div>
        </div>
      </section>

      {/* HOW */}
      <section id="how" className="py-20 bg-sand">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-10">
          <div className="text-center mb-12"><span className="tag">How it works</span><h2 className="text-[clamp(28px,3.6vw,40px)] mt-3">Care in 3 simple steps</h2></div>
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((s) => (
              <div key={s.n} className="text-center">
                <div className="w-14 h-14 rounded-full bg-clay-soft text-clay-dark font-serif font-semibold text-2xl flex items-center justify-center mx-auto mb-4">{s.n}</div>
                <h4 className="text-xl mb-2">{s.t}</h4>
                <p className="text-[15px] max-w-[280px] mx-auto">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MODEL */}
      <section className="py-20">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-10">
          <div className="grid md:grid-cols-2 rounded-[18px] overflow-hidden border border-line">
            <div className="bg-ink text-[#e7ddcf] p-12">
              <span className="tag" style={{ background: "rgba(220,174,147,.2)", color: "#dcae93" }}>Simple, honest pricing</span>
              <h2 className="text-white text-[clamp(28px,3.4vw,40px)] mt-3.5 mb-2.5">A clear direct-pay model.</h2>
              <div className="font-serif italic text-xl text-[#dcae93] mb-5">Illustrative pricing shown before the simulated booking stage</div>
              <ul className="mb-7">
                {["Catalogue prices remain pending owner approval", "No card is collected and no charge is made in the demo", "Fulfilment and shipping are not connected", "Visit formats appear only where configured"].map((x) => (
                  <li key={x} className="py-2.5 border-b border-white/[0.13] flex gap-3 text-[15px] text-[#ddd3c5]"><span className="text-[#dcae93]">✦</span>{x}</li>
                ))}
              </ul>
              <Link href="/book" className="btn" style={{ background: "#fff", color: "#2A2520", borderColor: "#fff" }}>Plan a visit</Link>
            </div>
            <div className="relative min-h-[340px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/img/care-people_practice.webp" alt="A calm Care Haus clinic environment" className="absolute inset-0 w-full h-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* DOCTORS */}
      <section id="about" className="py-20">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-10 grid md:grid-cols-[1.2fr_0.8fr] gap-12 items-center">
          <div>
            <span className="tag">Human clinical authority</span>
            <h2 className="text-[32px] mt-3">Designed around licensed clinicians</h2>
            <p className="text-body max-w-[520px] mt-3">
              Care Haus is being designed so licensed clinicians remain responsible for clinical review and decisions. Credentials, availability, and service coverage will be published only after operational verification.
            </p>
            <div className="grid sm:grid-cols-3 gap-3 mt-6 max-w-[540px]">
              {[["Clinician-led", "Human decisions"], ["Connected", "One care history"], ["Discreet", "Private by design"]].map(([t, d]) => (
                <div key={t} className="card p-4"><div className="font-serif text-lg text-ink">{t}</div><div className="text-sm text-muted mt-0.5">{d}</div></div>
              ))}
            </div>
          </div>
          <div className="rounded-[18px] overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/care-people_physicians.jpg" alt="A clinician preparing for a patient conversation" className="w-full aspect-[4/5] object-cover" />
          </div>
        </div>
      </section>

      {/* CONNECT */}
      <section className="py-20 bg-sand">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-10 grid md:grid-cols-[1.1fr_0.9fr] gap-10 items-center">
          <div>
            <span className="tag">Always reachable</span>
            <h2 className="text-[clamp(28px,3.6vw,40px)] mt-3 mb-3">Connect with our medical team</h2>
            <p className="text-body max-w-[480px] mb-6">The patient portal demonstrates how messages, visits, prescriptions, and records can stay connected. In this demo, nothing is transmitted to a clinical team.</p>
            <div className="flex gap-3 flex-wrap">
              <Link href="/account?tab=messages" className="btn">Message our team</Link>
              <Link href="/book" className="btn btn-ghost">Book a visit</Link>
            </div>
          </div>
          <div className="space-y-3">
            {[["Clear next steps", "Each request shows what happens next and who owns it."], ["One connected history", "Messages, visits, and prescriptions share a common record model."], ["Privacy by design", "Production privacy controls remain a launch requirement, not a demo claim."]].map(([t, d]) => (
              <div key={t} className="card p-5"><div className="font-serif text-lg text-ink">{t}</div><div className="text-sm text-muted mt-1">{d}</div></div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-sand">
        <div className="max-w-[760px] mx-auto px-6 sm:px-10">
          <div className="text-center mb-12"><span className="tag">Help</span><h2 className="text-[clamp(28px,3.6vw,40px)] mt-3">Questions? Answered.</h2></div>
          {faqs.map((f, i) => (
            <details key={f.q} open={i === 0} className="card mb-3 px-5 group">
              <summary className="list-none cursor-pointer py-5 flex justify-between gap-4 font-semibold text-ink">
                {f.q}<span className="text-clay text-2xl transition group-open:rotate-45">+</span>
              </summary>
              <div className="pb-5 text-[15px]">{f.a}</div>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-10">
          <div className="bg-clay rounded-[18px] text-center py-16 px-8 text-white">
            <h2 className="text-white text-[clamp(26px,3.4vw,40px)] mb-3">Ready when you are</h2>
            <p className="text-[#fbeee6] max-w-[480px] mx-auto mb-6">Explore the visit path—virtual or in person—with clear direct-pay pricing.</p>
            <Link href="/book" className="btn" style={{ background: "#fff", color: "#9A5739", borderColor: "#fff" }}>Plan a visit</Link>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
