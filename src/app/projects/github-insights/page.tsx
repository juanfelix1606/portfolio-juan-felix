import type { Metadata } from "next";
import { GitHubDashboard } from "@/components/github-dashboard";
import { Section } from "@/components/ui";
export const metadata: Metadata = { title: "GitHub Insights", description: "Explore a snapshot of public GitHub repositories and recent activity." };
export default function InsightsPage() {
  return <Section><p className="eyebrow">Project 02</p><h1>GitHub Insights</h1><p className="lead">Explore a snapshot of public GitHub repositories and recent activity.</p><GitHubDashboard /></Section>;
}
