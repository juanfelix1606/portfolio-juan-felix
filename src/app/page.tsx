import Link from "next/link";

export default function Home() {
  return (
    <section className="container hero">
      <p className="eyebrow">Software developer · Indonesia</p>
      <h1>Hi, I&apos;m Juan Felix.</h1>
      <p className="lead">I build thoughtful digital experiences and explore ideas through code.</p>
      <div className="actions">
        <Link className="button" href="/projects">View projects</Link>
        <Link className="button secondary" href="/contact">Contact me</Link>
      </div>
    </section>
  );
}
