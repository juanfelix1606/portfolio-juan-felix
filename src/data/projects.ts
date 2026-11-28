import type { Project } from "@/types/project";

export const projects: Project[] = [
  { slug: "shortener", title: "URL Shortener", description: "A compact link shortener with click analytics.", tags: ["Next.js", "SQLite", "Analytics"], repoUrl: null, liveUrl: "https://portfolio-juan-felix.vercel.app/projects/shortener", featured: true },
  { slug: "github-insights", title: "GitHub Insights", description: "A dashboard for exploring public GitHub activity.", tags: ["Next.js", "GitHub API", "Analytics"], repoUrl: null, liveUrl: "https://portfolio-juan-felix.vercel.app/projects/github-insights", featured: true },
  { slug: "portfolio", title: "Portfolio", description: "A home for projects, experiments, and ways to get in touch.", tags: ["Next.js", "TypeScript", "Design"], repoUrl: "https://github.com/juanfelix1606/portfolio-juan-felix", liveUrl: "https://portfolio-juan-felix.vercel.app", featured: true },
];

export function filterProjects(items: Project[], tag: string) {
  return tag === "All" ? items : items.filter((project) => project.tags.includes(tag));
}
