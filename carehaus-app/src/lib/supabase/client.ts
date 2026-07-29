import { createBrowserClient } from "@supabase/ssr";

// Publishable (client) key — safe to ship in the browser bundle.
const PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "sb_publishable_9lniY-H5u0oIVXpC1L6q1Q_OoqPGRfE";

// Project URL — set NEXT_PUBLIC_SUPABASE_URL (looks like https://<ref>.supabase.co)
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";

export function getSupabase() {
  if (!URL || !PUBLISHABLE_KEY) return null;
  return createBrowserClient(URL, PUBLISHABLE_KEY);
}

export const supabaseConfigured = Boolean(URL && PUBLISHABLE_KEY);
