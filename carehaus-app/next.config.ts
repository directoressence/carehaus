import type { NextConfig } from "next";

// Static export: every route is client-hydrated, so we can ship a fully static
// build to any host (Netlify static today). When Supabase + SSR/auth are wired,
// drop `output: "export"` to deploy on Netlify's Next runtime or Vercel.
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
