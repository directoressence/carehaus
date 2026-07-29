import Link from "next/link";
import Logo from "@/components/Logo";

const links = [
  ["Treatments", "/care"],
  ["Pricing", "/care#pricing"],
  ["How it works", "/#how"],
  ["For physicians", "/refer"],
] as const;

export default function Nav() {
  return (
    <nav className="sticky top-0 z-50 bg-cream/95 backdrop-blur border-b border-line" aria-label="Primary navigation">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-10 py-3.5 flex items-center justify-between gap-3">
        <Link href="/" aria-label="Care Haus home"><Logo compact priority className="h-[28px] sm:h-[32px]" /></Link>
        <div className="hidden md:flex items-center gap-7 text-[15px] font-medium text-body">
          {links.map(([label, href]) => <Link key={label} href={href} className="hover:text-clay transition">{label}</Link>)}
        </div>
        <div className="flex items-center gap-2.5 sm:gap-3.5">
          <Link href="/login" className="hidden sm:inline text-[15px] font-semibold hover:text-clay">Portal</Link>
          <Link href="/book" className="btn btn-sm">Book a visit</Link>
          <details className="relative md:hidden">
            <summary className="list-none cursor-pointer min-h-11 min-w-11 rounded-xl border border-line bg-white grid place-items-center text-ink" aria-label="Open navigation menu">
              <span aria-hidden>☰</span>
            </summary>
            <div className="absolute right-0 top-[calc(100%+.65rem)] w-56 rounded-2xl border border-line bg-white p-2 shadow-[0_18px_45px_-22px_rgba(42,37,32,.45)]">
              {[...links, ["Patient portal", "/login"] as const].map(([label, href]) => (
                <Link key={label} href={href} className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-body hover:bg-sand hover:text-ink">{label}</Link>
              ))}
            </div>
          </details>
        </div>
      </div>
    </nav>
  );
}
