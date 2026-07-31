import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import HowItWorks from "@/components/HowItWorks";
import DemoNotice from "@/components/DemoNotice";

export const metadata: Metadata = {
  title: "How It Works",
  description: "See how Care Haus service discovery, clinician review and follow-up are designed to connect.",
  alternates: { canonical: "/how-it-works" },
};

export default function HowItWorksPage() {
  return (
    <>
      <Nav />
      <main>
        <header className="bg-surface border-b border-line">
          <div className="max-w-[860px] mx-auto px-6 sm:px-10 py-16 text-center">
            <span className="tag">3 simple steps</span>
            <h1 className="text-[clamp(38px,5vw,58px)] my-5">Care how you want it, when you need it.</h1>
            <p className="text-lg text-body">Choose a care need, follow its configured pathway and keep the next steps connected—without treating every service like the same transaction.</p>
          </div>
        </header>
        <section className="py-16">
          <div className="max-w-[1200px] mx-auto px-6 sm:px-10"><HowItWorks includeLink={false} /></div>
        </section>
        <section className="pb-16">
          <div className="max-w-[820px] mx-auto px-6 sm:px-10">
            <DemoNotice />
            <p className="text-sm text-muted mt-3">Review timing, in-person availability, pharmacy pickup and medication shipping require service-level operational approval. No request, prescription or fulfilment is transmitted by this browser-local demonstration.</p>
            <div className="flex justify-center gap-3 flex-wrap mt-8">
              <Link href="/care" className="btn">Explore services</Link>
              <Link href="/start" className="btn btn-ghost">Let us help you find the right care</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
