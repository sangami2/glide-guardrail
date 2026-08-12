import type { Metadata } from "next";
import { CaseStudyPage } from "@/components/public-site";

export const metadata: Metadata = {
  title: "GLIDE Investigator Case Study | Akash Sangami",
  description: "Designing an evidence-constrained AI investigator for parking operations.",
  openGraph: {
    title: "GLIDE Investigator Case Study | Akash Sangami",
    description: "A functional enterprise concept for agentic incident investigation across parking systems, configuration, and policy.",
    type: "article"
  }
};

export default function CaseStudy() {
  return <CaseStudyPage />;
}
