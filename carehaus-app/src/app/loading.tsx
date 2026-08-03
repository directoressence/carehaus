import Logo from "@/components/Logo";

export default function Loading() {
  return (
    <main className="min-h-screen grid place-items-center bg-cream" aria-live="polite" aria-busy="true">
      <div className="text-center">
        <Logo priority className="h-10 mx-auto" />
        <p className="text-sm text-muted mt-4">Loading the Care Haus demonstration…</p>
      </div>
    </main>
  );
}
