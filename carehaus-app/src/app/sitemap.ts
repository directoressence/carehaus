import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const SITE = "https://carehaus-live-25346.netlify.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: SITE, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE}/care`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE}/start`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE}/book`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE}/refer`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE}/legal`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: `${SITE}/login`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
  ];
}
