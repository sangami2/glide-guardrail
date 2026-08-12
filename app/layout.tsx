import type { Metadata } from "next";
import "./globals.css";
import "./public.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://glide-investigator.vercel.app"),
  title: "GLIDE Investigator | AI Parking Incident Investigation",
  description: "An independent product concept for correlating parking operations evidence, classifying failures, and preparing actionable remediation.",
  openGraph: {
    title: "GLIDE Investigator | AI Parking Incident Investigation",
    description: "Correlate LPR, permits, sessions, payments, configuration, and policy to find and prove the cause of parking incidents.",
    type: "website",
    siteName: "GLIDE Investigator"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
