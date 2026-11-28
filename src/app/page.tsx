import Link from "next/link";
import type { Metadata } from "next";
import { projects } from "@/data/projects";
import { ProjectCard } from "@/components/project-card";
import { ButtonLink, Section, Tag } from "@/components/ui";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    title: "Juan Felix | Developer",
    description: "Portfolio and projects by Juan Felix, a software developer based in Indonesia.",
    type: "website",
    url: "/",
  },
};

const skills = {
  Frontend: ["React", "Next.js", "TypeScript", "Tailwind CSS"],
  Backend: ["Node.js", "API design"],
  Data: ["SQLite", "Data visualization"],
  Tools: ["Git", "GitHub", "Vitest"],
};

export default function Home() {
  return <>
    <section className="container hero">
      <p className="eyebrow">Software developer · Indonesia</p>
      <h1>Hi, I&apos;m Juan Felix.</h1>
      <p className="lead">I build thoughtful digital experiences and explore ideas through code.</p>
      <div className="actions"><ButtonLink href="/projects">View projects</ButtonLink><ButtonLink href="/contact" secondary>Contact me</ButtonLink></div>
    </section>
    <Section><div className="section-heading"><div><p className="eyebrow">Selected work</p><h2>Projects in focus</h2></div><Link href="/projects">All projects →</Link></div>
      <div className="grid">{projects.filter((project) => project.featured).map((project) => <ProjectCard key={project.slug} project={project} />)}</div>
    </Section>
    <Section><p className="eyebrow">Toolkit</p><h2>Technologies I explore</h2><p className="muted">A selection of technologies used across these projects.</p>
      <div className="grid">{Object.entries(skills).map(([category, items]) => <div className="card" key={category}><h3>{category}</h3><div className="tags">{items.map((item) => <Tag key={item}>{item}</Tag>)}</div></div>)}</div>
    </Section>
    <Section><div className="callout"><p className="eyebrow">Let&apos;s connect</p><h2>Have an idea in mind?</h2><p>Explore the work here or get in touch.</p><ButtonLink href="/contact">Contact me</ButtonLink></div></Section>
  </>;
}
