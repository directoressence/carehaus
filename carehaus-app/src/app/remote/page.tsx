import Link from "next/link";
import Logo from "@/components/Logo";
import DemoNotice from "@/components/DemoNotice";

export default function RemotePage() {
  return (
    <main className="min-h-screen bg-surface grid place-items-center p-5">
      <section className="surface-card w-full max-w-[520px] p-7 sm:p-9 text-center">
        <Logo priority className="h-9 mx-auto mb-5" />
        <span className="tag">Patient experience</span>
        <h1 className="text-3xl mt-4 mb-3">The patient remote now lives in one portal</h1>
        <p className="text-body mb-5">
          Appointments, prescriptions, messages, documents, billing, and visit entry now share one responsive Care Haus experience.
        </p>
        <DemoNotice compact className="text-left mb-6" />
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/login" className="btn">Open patient portal</Link>
          <Link href="/" className="btn btn-ghost">Return home</Link>
        </div>
      </section>
    </main>
  );
}
