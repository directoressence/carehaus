"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { db } from "@/lib/db";
import Logo from "@/components/Logo";
import DemoNotice from "@/components/DemoNotice";

function LoginContent() {
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<"login" | "signup">(() => searchParams.get("mode") === "signup" ? "signup" : "login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");
  const next = searchParams.get("next")?.startsWith("/") ? searchParams.get("next") as string : "/account";

  const submit = (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    try {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) throw new Error("Please enter a valid email.");
      if (form.password.length < 4) throw new Error("Password must be at least 4 characters.");
      if (mode === "signup") {
        if (!form.name.trim()) throw new Error("Please enter your name.");
        db.signup(form);
      } else db.login({ email: form.email, password: form.password });
      window.location.href = next;
    } catch (ex) { setErr((ex as Error).message); }
  };

  return (
    <div className="min-h-screen grid md:grid-cols-[1.1fr_1fr]">
      <div className="hidden md:flex flex-col justify-between bg-ink text-[#e7ddcf] p-14 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.16] bg-cover bg-center" style={{ backgroundImage: "url('/img/care-people_practice.webp')" }} />
        <Link href="/" className="relative z-10" aria-label="Care Haus home"><Logo variant="cream" priority className="h-10" /></Link>
        <div className="relative z-10">
          <div className="font-serif text-[38px] text-white leading-tight">Care that<br /><em className="italic text-[#dcae93]">remembers you.</em></div>
          <p className="text-[#c2b6a5] mt-3.5 max-w-[340px]">Book appointments, message your provider, and keep all your care in one calm place.</p>
        </div>
      </div>

      <div className="flex items-center justify-center p-10">
        <div className="w-full max-w-[380px]">
          <Link href="/" className="inline-flex md:hidden" aria-label="Care Haus home"><Logo priority className="h-8" /></Link>
          <h1 className="text-3xl mt-2">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
          <p className="text-muted mb-6">{mode === "login" ? "Log in to manage your care." : "It takes less than a minute."}</p>
          <DemoNotice context="auth" compact className="mb-5" />

          <div className="flex bg-sand rounded-[10px] p-1 mb-6">
            {(["login", "signup"] as const).map((m) => (
              <button key={m} onClick={() => { setMode(m); setErr(""); }}
                className={`flex-1 py-2.5 rounded-[7px] text-sm font-semibold transition ${mode === m ? "bg-white text-ink shadow-sm" : "text-muted"}`}>
                {m === "login" ? "Log in" : "Create account"}
              </button>
            ))}
          </div>

          {err && <div className="bg-[#F8E7E1] text-[#9A4631] rounded-lg px-3.5 py-2.5 text-sm mb-4">{err}</div>}

          <form onSubmit={submit} className="space-y-4">
            {mode === "signup" && (
              <div className="field"><label>Full name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Jane Doe" /></div>
            )}
            <div className="field"><label htmlFor="patient-email">Email</label><input id="patient-email" name="email" autoComplete="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@email.com" /></div>
            <div className="field"><label>Password</label><input name="password" autoComplete={mode === "login" ? "current-password" : "new-password"} type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" /></div>
            <button className="btn w-full" type="submit">{mode === "login" ? "Log in" : "Create account"}</button>
          </form>
          <p className="text-xs text-muted mt-4 text-center">Demo credentials stay in this browser and are not a production account.</p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return <Suspense fallback={<div className="min-h-screen bg-cream" aria-label="Loading portal access" />}><LoginContent /></Suspense>;
}
