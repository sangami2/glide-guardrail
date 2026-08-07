import type { Metadata } from "next";
import "./globals.css";
import "./public.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://glide-guardrail.vercel.app"),
  title: "GLIDE Guardrail | Parking Compliance Operations Concept",
  description: "An independent product concept exploring explainable parking compliance, integration reliability, policy simulation, and operational traceability.",
  openGraph: {
    title: "GLIDE Guardrail | Parking Compliance Operations Concept",
    description: "An independent concept for making parking policy executable, uncertainty visible, and decisions traceable.",
    type: "website",
    siteName: "GLIDE Guardrail"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
