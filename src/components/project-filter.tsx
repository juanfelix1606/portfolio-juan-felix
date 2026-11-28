"use client";
import { useState } from "react";
import { filterProjects, projects } from "@/data/projects";
import { ProjectCard } from "./project-card";

export function ProjectFilter() {
  const [tag, setTag] = useState("All");
  const tags = ["All", ...new Set(projects.flatMap((project) => project.tags))];
  return <>
    <h2>All projects</h2>
    <div className="filters" aria-label="Filter projects by tag">
      {tags.map((item) => <button key={item} type="button" className={`filter${tag === item ? " selected" : ""}`} aria-pressed={tag === item} onClick={() => setTag(item)}>{item}</button>)}
    </div>
    <div className="grid">{filterProjects(projects, tag).map((project) => <ProjectCard key={project.slug} project={project} />)}</div>
  </>;
}
