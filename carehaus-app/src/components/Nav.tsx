"use client";

import Link from "next/link";
import { useRef } from "react";
import Logo from "@/components/Logo";
import { PUBLIC_CATEGORIES } from "@/lib/services";

export default function Nav() {
  const servicesMenu = useRef<HTMLDetailsElement>(null);
  const mobileMenu = useRef<HTMLDetailsElement>(null);
  const closeOnEscape = (event: React.KeyboardEvent, ref: React.RefObject<HTMLDetailsElement | null>) => {
    if (event.key === "Escape") {
      ref.current?.removeAttribute("open");
      ref.current?.querySelector<HTMLElement>("summary")?.focus();
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-cream/95 backdrop-blur border-b border-line" aria-label="Primary navigation">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 xl:px-10 py-2.5 flex items-center justify-between gap-3">
        <Link href="/" aria-label="Care Haus home" className="flex-none">
          <Logo compact priority size="header" placement="header" />
        </Link>

        <div className="hidden lg:flex items-center gap-7 text-[15px] font-semibold text-body">
          <details ref={servicesMenu} className="relative group" onKeyDown={(event) => closeOnEscape(event, servicesMenu)}>
            <summary className="list-none cursor-pointer inline-flex min-h-11 items-center gap-1.5 hover:text-clay transition">
              Services <span aria-hidden className="text-xs transition group-open:rotate-180">⌄</span>
            </summary>
            <div className="absolute left-1/2 -translate-x-1/2 top-[calc(100%+.45rem)] w-[330px] rounded-2xl border border-line bg-white p-2.5 shadow-[0_22px_55px_-25px_rgba(42,37,32,.5)]">
              <Link href="/care" className="block rounded-xl px-3.5 py-2.5 text-xs uppercase tracking-[.12em] text-clay-dark hover:bg-sand" onClick={() => servicesMenu.current?.removeAttribute("open")}>Explore all services</Link>
              {PUBLIC_CATEGORIES.map((category) => (
                <Link
                  key={category.slug}
                  href={`/care/${category.slug}`}
                  className="block rounded-xl px-3.5 py-2.5 text-sm text-body hover:bg-sand hover:text-ink"
                  onClick={() => servicesMenu.current?.removeAttribute("open")}
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </details>
          <Link href="/how-it-works" className="min-h-11 inline-flex items-center hover:text-clay transition">How it works</Link>
          <Link href="/why-care-haus" className="min-h-11 inline-flex items-center hover:text-clay transition">Why Care Haus</Link>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3.5">
          <Link href="/login" className="hidden sm:inline-flex min-h-11 items-center text-[15px] font-semibold hover:text-clay">Log in</Link>
          <Link href="/care" className="btn btn-sm">Book Now</Link>
          <details ref={mobileMenu} className="relative lg:hidden" onKeyDown={(event) => closeOnEscape(event, mobileMenu)}>
            <summary className="list-none cursor-pointer min-h-11 min-w-11 rounded-xl border border-line bg-white grid place-items-center text-ink" aria-label="Open navigation menu">
              <span aria-hidden>☰</span>
            </summary>
            <div className="absolute right-0 top-[calc(100%+.65rem)] w-[min(88vw,330px)] max-h-[calc(100vh-6rem)] overflow-y-auto rounded-2xl border border-line bg-white p-2.5 shadow-[0_18px_45px_-22px_rgba(42,37,32,.45)]">
              <div className="px-3 py-2 text-xs uppercase tracking-[.12em] text-clay-dark font-semibold">Services</div>
              {PUBLIC_CATEGORIES.map((category) => (
                <Link key={category.slug} href={`/care/${category.slug}`} className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-body hover:bg-sand hover:text-ink" onClick={() => mobileMenu.current?.removeAttribute("open")}>{category.name}</Link>
              ))}
              <div className="my-2 border-t border-line" />
              {[
                ["All services", "/care"],
                ["How it works", "/how-it-works"],
                ["Why Care Haus", "/why-care-haus"],
                ["Log in", "/login"],
                ["Book Now", "/care"],
              ].map(([label, href]) => (
                <Link key={label} href={href} className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-body hover:bg-sand hover:text-ink" onClick={() => mobileMenu.current?.removeAttribute("open")}>{label}</Link>
              ))}
            </div>
          </details>
        </div>
      </div>
    </nav>
  );
}
