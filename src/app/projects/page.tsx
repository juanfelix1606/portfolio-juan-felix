import type { Metadata } from "next";
import { ProjectFilter } from "@/components/project-filter";
import { Section } from "@/components/ui";
export const metadata: Metadata = { title: "Projects", description: "Explore projects by Juan Felix." };
export default function ProjectsPage() {
  return <Section><p className="eyebrow">The work</p><h1>Projects</h1><p className="lead">A collection of practical experiments and things built for the web.</p><ProjectFilter /></Section>;
}
