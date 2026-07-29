import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Care Haus",
    short_name: "Care Haus",
    description: "Your Care Haus remote — appointments, prescriptions, visits and care team, in one place.",
    start_url: "/remote",
    display: "standalone",
    background_color: "#F4F0E8",
    theme_color: "#2A2520",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png", purpose: "any" },
    ],
  };
}
