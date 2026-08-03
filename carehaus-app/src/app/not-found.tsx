import Link from "next/link";

import Footer from "@/components/Footer";
import Logo from "@/components/Logo";
import Nav from "@/components/Nav";

export default function NotFound() {
  return (
    <>
      <Nav />
      <main className="page-container flex-1 py-20 text-center">
        <Logo priority className="h-10 mx-auto mb-8" />
        <span className="tag">404</span>
        <h1 className="text-4xl mt-5">This page is not part of the current Care Haus demo.</h1>
        <p className="text-body max-w-xl mx-auto mt-4 mb-7">The link may be outdated, or the route may belong to a future integration.</p>
        <Link href="/" className="btn">Return home</Link>
      </main>
      <Footer />
    </>
  );
}
