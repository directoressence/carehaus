import Link from "next/link";
import Logo from "@/components/Logo";
import DemoNotice from "@/components/DemoNotice";

export default function Footer() {
  return (
    <footer className="bg-ink text-[#d9d1c4] pt-14 pb-8 mt-auto">
      <div className="max-w-[1200px] mx-auto px-6 sm:px-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <Logo variant="cream" className="h-10" />
            <p className="text-sm text-[#b3a998] max-w-[260px] mt-3.5 leading-relaxed">
              A calm, connected demonstration of how virtual and in-person care could be discovered and managed.
            </p>
          </div>
          <div>
            <h5 className="text-white text-sm font-semibold mb-3.5 font-sans">Treatments</h5>
            <ul className="space-y-2.5 text-sm text-[#c7bdac]">
              <li><Link href="/care" className="hover:text-white">Vaginal &amp; urinary</Link></li>
              <li><Link href="/care" className="hover:text-white">Sexual health</Link></li>
              <li><Link href="/care" className="hover:text-white">Hormonal &amp; skin</Link></li>
              <li><Link href="/care" className="hover:text-white">All treatments &amp; pricing</Link></li>
            </ul>
          </div>
          <div>
            <h5 className="text-white text-sm font-semibold mb-3.5 font-sans">Company</h5>
            <ul className="space-y-2.5 text-sm text-[#c7bdac]">
              <li><Link href="/start" className="hover:text-white">Find your care</Link></li>
              <li><Link href="/#how" className="hover:text-white">How it works</Link></li>
              <li><Link href="/care#pricing" className="hover:text-white">Pricing</Link></li>
              <li><Link href="/account" className="hover:text-white">My portal</Link></li>
              <li><Link href="/refer" className="hover:text-white">Refer a patient</Link></li>
            </ul>
          </div>
          <div>
            <h5 className="text-white text-sm font-semibold mb-3.5 font-sans">Get in touch</h5>
            <ul className="space-y-2.5 text-sm text-[#c7bdac]">
              <li><a href="mailto:hello@carehaus.co" className="hover:text-white">hello@carehaus.co</a></li>
              <li>Hours pending operational approval</li>
              <li><Link href="/login" className="hover:text-white">Log in</Link></li>
              <li><Link href="/legal#npp" className="hover:text-white">Privacy Practices</Link></li>
              <li><Link href="/legal#terms" className="hover:text-white">Terms &amp; consent</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-white/10"><DemoNotice compact /></div>
        <div className="mt-4 flex flex-wrap justify-between gap-2 text-xs text-[#9a907f]">
          <span>© 2026 Care Haus · Private, direct-pay care</span>
          <span>Product demonstration · No real patient data</span>
        </div>
      </div>
    </footer>
  );
}
