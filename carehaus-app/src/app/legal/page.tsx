import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Privacy, Consent & Terms",
  description: "Care Haus Notice of Privacy Practices, Telehealth Informed Consent, SMS terms and Terms of Service.",
  alternates: { canonical: "/legal" },
};

const updated = "June 2026";

export default function LegalPage() {
  return (
    <>
      <Nav />
      <header className="bg-surface border-b border-line">
        <div className="max-w-[820px] mx-auto px-6 sm:px-10 py-12">
          <span className="tag">Privacy &amp; legal</span>
          <h1 className="text-[clamp(28px,4vw,42px)] font-medium mt-4 mb-2 leading-tight">Privacy, consent &amp; terms</h1>
          <p className="text-body">Last updated {updated}. Jump to: <a href="#npp" className="text-clay font-semibold">Privacy Practices</a> · <a href="#telehealth-consent" className="text-clay font-semibold">Telehealth Consent</a> · <a href="#sms" className="text-clay font-semibold">SMS / Text</a> · <a href="#terms" className="text-clay font-semibold">Terms</a></p>
        </div>
      </header>

      <main className="max-w-[820px] mx-auto px-6 sm:px-10 py-10 space-y-12">
        <div className="rounded-xl bg-[#FBF4E4] border border-[#E8D9B0] px-5 py-4 text-sm text-[#7A5A1E]">
          <b>Template — pending counsel review.</b> These documents are working templates for the Care Haus demo. They must be finalized and approved by licensed healthcare counsel before the platform serves real patients.
        </div>

        {/* NPP */}
        <section id="npp" className="scroll-mt-24">
          <h2 className="text-2xl mb-3">Notice of Privacy Practices (NPP)</h2>
          <p className="text-body mb-4">This notice describes how medical information about you may be used and disclosed and how you can get access to this information, as required by the HIPAA Privacy Rule (45 CFR § 164.520). Please review it carefully.</p>
          <div className="space-y-4 text-[15px] text-body">
            <p><b className="text-ink">How we use your Protected Health Information (PHI).</b> We use and disclose your PHI to provide treatment, arrange payment for services, and run our health-care operations. We share information only with the clinicians and staff who need it to care for you, and with vendors bound by a Business Associate Agreement.</p>
            <p><b className="text-ink">Your rights.</b> You have the right to access and obtain a copy of your records, request corrections, request restrictions on certain uses, receive an accounting of disclosures, and request confidential communications.</p>
            <p><b className="text-ink">Specialized protections (2024/2026 Part 2 updates).</b> Consistent with recent federal updates protecting sensitive categories of care, Care Haus will <b>not disclose reproductive-health-care information or substance-use-disorder (42 CFR Part 2) records</b> without your specific written authorization or a valid court order / judicial subpoena. We will not use such information against you in any investigation or proceeding.</p>
            <p><b className="text-ink">Breach notification.</b> We will notify you if a breach compromises the privacy or security of your PHI.</p>
            <p className="text-sm text-muted">To exercise any right or ask a question, contact our Privacy Officer at <a href="mailto:privacy@carehaus.co" className="text-clay font-semibold">privacy@carehaus.co</a>.</p>
          </div>
        </section>

        {/* Telehealth consent */}
        <section id="telehealth-consent" className="scroll-mt-24 border-t border-line pt-10">
          <h2 className="text-2xl mb-3">Telehealth Informed Consent</h2>
          <div className="space-y-4 text-[15px] text-body">
            <p>By booking a virtual visit, you acknowledge and agree to the following:</p>
            <p>&ldquo;I acknowledge that telehealth treatments involve electronic communication of my personal medical records, and that security transmission vulnerabilities exist despite all enterprise encryption implementations.&rdquo;</p>
            <ul className="space-y-2 list-disc pl-5">
              <li>Telehealth has potential benefits and risks; the same standard of care applies as for in-person treatment, but technical limitations may affect a clinician&apos;s ability to evaluate or treat you.</li>
              <li>I may decline or stop a telehealth visit at any time without affecting my right to future care.</li>
              <li><b className="text-ink">Telehealth is not a substitute for emergency care. In an emergency, call 911 or go to the nearest emergency room.</b></li>
              <li>A licensed clinician reviews every request; not all conditions are appropriate for virtual care and I may be referred to in-person treatment.</li>
            </ul>
          </div>
        </section>

        {/* SMS / TCPA */}
        <section id="sms" className="scroll-mt-24 border-t border-line pt-10">
          <h2 className="text-2xl mb-3">SMS / text-message terms (TCPA)</h2>
          <div className="space-y-4 text-[15px] text-body">
            <p>SMS notifications are <b>optional</b> and require separate opt-in — they are never bundled into our Terms of Service. By opting in you agree:</p>
            <p>&ldquo;By checking this box, you agree to receive automated text messages and medical care updates at the phone number provided. Message and data rates may apply. Reply STOP to cancel.&rdquo;</p>
            <p>You can opt out at any time by replying <b>STOP</b>, or reply <b>HELP</b> for assistance. Opting out of texts does not affect your care or your account.</p>
          </div>
        </section>

        {/* Terms */}
        <section id="terms" className="scroll-mt-24 border-t border-line pt-10">
          <h2 className="text-2xl mb-3">Terms of Service</h2>
          <div className="space-y-4 text-[15px] text-body">
            <p>Care Haus is being designed for transparent cash-pay telehealth and in-person care for select concerns. Services would be available only where clinicians are appropriately licensed. Final prices, inclusions and payment timing require owner and counsel approval.</p>
            <p>This demonstration does not collect payment or establish a final insurance, cancellation or rescheduling policy. Approved policies must be presented before production booking.</p>
            <p className="text-sm text-muted">Questions: <a href="mailto:hello@carehaus.co" className="text-clay font-semibold">hello@carehaus.co</a>.</p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
