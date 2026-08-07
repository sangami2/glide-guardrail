import type { Metadata } from "next";
import { CaseStudyPage } from "@/components/public-site";

export const metadata: Metadata = {
  title: "GLIDE Guardrail Case Study | Akash Sangami",
  description: "Designing a safer operating layer for explainable parking compliance.",
  openGraph: {
    title: "GLIDE Guardrail Case Study | Akash Sangami",
    description: "A functional enterprise product concept for policy configuration, compliance simulation, integration reliability, and operational traceability.",
    type: "article"
  }
};

export default function CaseStudy() {
  return <CaseStudyPage />;
}
