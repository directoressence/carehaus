import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Foundations from "@/components/Foundations";

export const metadata: Metadata = {
  title: "Why Care Haus",
  description: "Care Haus is designed around clinical listening, clear options and thoughtful support across a lifetime of healthcare.",
  alternates: { canonical: "/why-care-haus" },
};

export default function WhyCareHausPage() {
  return (
    <>
      <Nav />
      <main>
        <header className="bg-surface border-b border-line">
          <div className="max-w-[900px] mx-auto px-6 sm:px-10 py-16">
            <span className="tag">Why Care Haus</span>
            <h1 className="text-[clamp(38px,5vw,58px)] my-5">Care, built to a higher standard.</h1>
            <p className="text-lg text-body leading-relaxed">
              Care Haus was created to address the gaps women encounter throughout a lifetime of healthcare. Your health deserves more than rushed visits, fragmented answers or being told that uncomfortable symptoms are simply something you have to live with. Our intended licensed-clinician model combines evidence-based care with curiosity, kindness and an individualized approach. We listen to what you know about your body, help you understand your options and support the decisions that feel right for you.
            </p>
          </div>
        </header>
        <section className="py-16">
          <div className="max-w-[1200px] mx-auto px-6 sm:px-10">
            <div className="max-w-[620px] mb-9">
              <span className="text-xs uppercase tracking-[.14em] text-clay-dark font-semibold">Foundations of Care</span>
              <h2 className="text-[clamp(30px,4vw,44px)] mt-3">What thoughtful care asks of us</h2>
              <p className="mt-3">Open each foundation to read more. All four are available by keyboard, touch and assistive technology.</p>
            </div>
            <Foundations />
          </div>
        </section>
        <section className="health-topics-band">
          <div className="max-w-[1200px] mx-auto px-6 sm:px-10 py-20">
            <p className="health-topics-list">Periods. Painful sex. Infections. Abortion. Postpartum depression. Perimenopause. Libido. Weight loss.</p>
            <h2>Nothing about your health is too awkward, complicated or insignificant to discuss here.</h2>
          </div>
        </section>
        <section className="py-16">
          <div className="max-w-[760px] mx-auto px-6 sm:px-10 text-center">
            <h2 className="text-[clamp(28px,3.8vw,42px)]">Find care that starts by listening</h2>
            <div className="flex justify-center gap-3 flex-wrap mt-7">
              <Link href="/care" className="btn">Explore services</Link>
              <Link href="/start" className="btn btn-ghost">Find your care</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
