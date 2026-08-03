/**
 * Care Haus — integration layer (the "spine").
 *
 * This file is where the production backends plug in. The app already runs on a
 * local data layer (lib/db.ts); these adapters are wired and ready so the swap is
 * isolated and contained — no UI changes needed.
 *
 *   Front end .......... Next.js + Tailwind            (built, live)
 *   App data / auth ..... Supabase (Postgres + Auth)   (client ready — add keys)
 *   Clinical / FHIR ..... Medplum (records, e-Rx)      (client ready — add project)
 *   Telehealth video .... Jitsi                        (live, see /visit)
 *   Scheduling .......... in-app calendar + FullCalendar(live)
 *   Analytics ........... Chart.js                     (live, see /staff)
 *
 * Heavyweight servers from the stack (OpenEMR/OpenMRS, Keycloak, Metabase, Hasura)
 * are infrastructure provisioned in the HIPAA/funded phase — not frontend deps.
 */
import { MedplumClient } from "@medplum/core";

/** Medplum FHIR client — returns null until NEXT_PUBLIC_MEDPLUM_* are set. */
export function getMedplum(): MedplumClient | null {
  const baseUrl = process.env.NEXT_PUBLIC_MEDPLUM_BASE_URL;
  const clientId = process.env.NEXT_PUBLIC_MEDPLUM_CLIENT_ID;
  if (!baseUrl || !clientId) return null;
  return new MedplumClient({ baseUrl, clientId });
}

export const integrationStatus = {
  supabase: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
  medplum: Boolean(process.env.NEXT_PUBLIC_MEDPLUM_BASE_URL),
  jitsi: true,
};
