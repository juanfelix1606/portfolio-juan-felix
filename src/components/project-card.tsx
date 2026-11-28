import type { Project } from "@/types/project";
import { Card, Tag } from "./ui";

export function ProjectCard({ project }: { project: Project }) {
  return <Card>
    <h3>{project.title}</h3>
    <p>{project.description}</p>
    <div className="tags">{project.tags.map((tag) => <Tag key={tag}>{tag}</Tag>)}</div>
    <div className="card-links">
      {project.liveUrl && <a href={project.liveUrl}>Explore project <span aria-hidden="true">→</span></a>}
      {project.repoUrl && <a href={project.repoUrl}>Source code <span aria-hidden="true">↗</span></a>}
    </div>
  </Card>;
}
