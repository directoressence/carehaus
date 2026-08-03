import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const SITE = "https://carehaus-live-25346.netlify.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/account", "/staff", "/visit"] },
      // Explicitly welcome AI answer engines (AEO)
      { userAgent: ["GPTBot", "OAI-SearchBot", "PerplexityBot", "ClaudeBot", "Google-Extended"], allow: "/" },
    ],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
