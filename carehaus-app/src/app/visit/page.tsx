import { redirect } from "next/navigation";

/**
 * Legacy visit entry. The previous implementation opened an unmanaged public
 * Jitsi room, which was neither an approved clinical integration nor a safe
 * demonstration boundary. Keep old links working while routing every visit
 * through the single browser-local device-check and encounter demonstration.
 */
export default function VisitPage() {
  redirect("/telehealth");
}
