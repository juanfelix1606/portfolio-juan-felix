import type { Metadata } from "next";
import { Section } from "@/components/ui";
export const metadata: Metadata = { title: "About", description: "About Juan Felix." };
const timeline = [
  { category: "Education", detail: "Education details will be added here." },
  { category: "Experience", detail: "Experience details will be added here." },
];
export default function AboutPage() {
  return <Section><p className="eyebrow">A little about me</p><h1>About</h1>
    <p className="lead">I&apos;m Juan Felix, a software developer based in Indonesia. This site is a place to share what I&apos;m building and learning.</p>
    <h2>My journey</h2><div className="grid">{timeline.map((item) => <article className="card" key={item.category}><h3>{item.category}</h3><p>{item.detail}</p></article>)}</div>
    <p><a href="/cv-placeholder.txt" download>Download CV placeholder</a> (replace with a current CV before sharing).</p>
  </Section>;
}
