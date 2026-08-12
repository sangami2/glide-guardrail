import type { Metadata } from "next";
import { PublicAboutPage } from "@/components/public-site";

export const metadata: Metadata = {
  title: "About GLIDE Investigator | Akash Sangami",
  description: "Project context and disclaimer for the independent GLIDE Investigator product concept."
};

export default function AboutPage() {
  return <PublicAboutPage />;
}
