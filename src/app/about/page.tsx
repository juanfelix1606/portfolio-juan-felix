import { Section } from "@/components/ui";
import { education, experience, skills } from "@/data/about";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("About", "About Juan Felix.", "/about");

export default function AboutPage() {
  return (
    <Section>
      <p className="eyebrow">A little about me</p>
      <h1>About</h1>
      <p className="lead">
        I&apos;m Juan Felix, a software developer based in Indonesia and an Informatics student at Universitas Potensi Utama.
        My background is a mix of full-stack web development, finance and accounting operations, and computer networking,
        which taught me to care about accurate data, reliable systems, and the people who depend on both. I like taking a
        project from idea to production, and this portfolio is an example: a Next.js app with a URL shortener and a GitHub
        Insights dashboard, both live. I&apos;m open to internships and junior full-stack roles.
      </p>
      <div className="actions">
        <a className="button" href="https://www.linkedin.com/in/juan-felix-b4322841b/" target="_blank" rel="noreferrer">LinkedIn</a>
        <a className="button secondary" href="https://github.com/juanfelix1606" target="_blank" rel="noreferrer">GitHub</a>
      </div>

      <h2>Education</h2>
      <div className="grid">
        {education.map((item) => (
          <article className="card" key={item.institution}>
            <h3>{item.institution}</h3>
            <p className="muted">{item.period}</p>
            <p>{item.qualification}</p>
          </article>
        ))}
      </div>

      <h2>Experience</h2>
      <div className="grid">
        {experience.map((item) => (
          <article className="card" key={item.organization}>
            <h3>{item.organization}</h3>
            <p className="muted">{item.role} · {item.period}</p>
            <ul>
              {item.responsibilities.map((responsibility) => <li key={responsibility}>{responsibility}</li>)}
            </ul>
          </article>
        ))}
      </div>

      <h2>Skills</h2>
      <div className="grid">
        {skills.map((item) => (
          <article className="card" key={item.category}>
            <h3>{item.category}</h3>
            <p>{item.details}</p>
          </article>
        ))}
      </div>
    </Section>
  );
}
