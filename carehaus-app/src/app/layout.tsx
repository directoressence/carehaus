import type { Metadata } from "next";
import { Inter, Fraunces } from "next/font/google";
import "./globals.css";
import ConnectButton from "@/components/ConnectButton";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], weight: ["400", "500", "600"] });

const SITE = "https://carehaus-live-25346.netlify.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "Care Haus | Connected Virtual & In-Person Care",
    template: "%s | Care Haus",
  },
  description:
    "Explore the Care Haus demonstration for comprehensive, modern women’s healthcare across life stages.",
  keywords: [
    "women's healthcare", "gynecology", "sexual health care", "postpartum care",
    "birth control", "pregnancy options", "PCOS care", "hormone care",
    "telehealth", "in-person women's health", "cash-pay healthcare", "Care Haus",
  ],
  applicationName: "Care Haus",
  authors: [{ name: "Care Haus" }],
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  openGraph: {
    type: "website",
    siteName: "Care Haus",
    title: "Care Haus | Connected Virtual & In-Person Care",
    description:
      "Explore the Care Haus demonstration for comprehensive, modern women’s healthcare across life stages.",
    url: SITE,
    images: [{ url: "/brand/care-haus-social-preview.png", width: 1200, height: 630, alt: "Care Haus" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Care Haus | Women’s Healthcare Across Life Stages",
    description: "Explore the Care Haus women’s healthcare and care-pathway demonstration.",
    images: ["/brand/care-haus-social-preview.png"],
  },
  category: "health",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Care Haus", statusBarStyle: "default" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}<ConnectButton /></body>
    </html>
  );
}
