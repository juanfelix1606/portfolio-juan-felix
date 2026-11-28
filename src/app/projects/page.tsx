import { ProjectFilter } from "@/components/project-filter";
import { Section } from "@/components/ui";
import { pageMetadata } from "@/lib/site";
export const metadata = pageMetadata("Projects", "Explore projects by Juan Felix.", "/projects");
export default function ProjectsPage() {
  return <Section><p className="eyebrow">The work</p><h1>Projects</h1><p className="lead">A collection of practical experiments and things built for the web.</p><ProjectFilter /></Section>;
}
