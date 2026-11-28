import { GitHubDashboard } from "@/components/github-dashboard";
import { Section } from "@/components/ui";
import { pageMetadata } from "@/lib/site";
export const metadata = pageMetadata("GitHub Insights", "Explore a snapshot of public GitHub repositories and recent activity.", "/projects/github-insights");
export default function InsightsPage() {
  return <Section><p className="eyebrow">Project 02</p><h1>GitHub Insights</h1><p className="lead">Explore a snapshot of public GitHub repositories and recent activity.</p><GitHubDashboard /></Section>;
}
