"use client";

import Logo from "@/components/Logo";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="min-h-screen grid place-items-center bg-cream px-5">
      <div className="surface-card max-w-lg p-8 text-center">
        <Logo priority className="h-10 mx-auto mb-7" />
        <h1 className="text-3xl">The demo could not load this view.</h1>
        <p className="text-body mt-3 mb-6">No information was transmitted. You can safely retry the browser-local experience.</p>
        <button type="button" className="btn" onClick={reset}>Try again</button>
      </div>
    </main>
  );
}
