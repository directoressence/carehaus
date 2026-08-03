"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { db } from "@/lib/db";
import { IconConnect } from "@/components/icons";

export default function ConnectButton() {
  const path = usePathname() || "/";
  const authed = useSyncExternalStore(
    () => () => undefined,
    () => db.isAuthed(),
    () => false,
  );

  if (path.startsWith("/staff") || path.startsWith("/visit") || path.startsWith("/login")) return null;
  const href = authed ? "/account?tab=messages" : "/login?next=" + encodeURIComponent("/account?tab=messages");

  return (
    <Link href={href} aria-label="Connect with our medical team"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 bg-clay text-white rounded-full pl-4 pr-5 py-3 shadow-[0_10px_30px_-8px_rgba(60,45,30,.5)] hover:bg-clay-dark transition text-sm font-semibold">
      <IconConnect className="w-[18px] h-[18px]" /> Connect with our team
    </Link>
  );
}
