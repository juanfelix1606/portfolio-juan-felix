import Link from "next/link";
import type { ReactNode } from "react";

export function Section({ children, id }: { children: ReactNode; id?: string }) {
  return <section id={id} className="section container">{children}</section>;
}
export function Card({ children }: { children: ReactNode }) {
  return <article className="card">{children}</article>;
}
export function Tag({ children }: { children: ReactNode }) {
  return <span className="tag">{children}</span>;
}
export function ButtonLink({ children, href, secondary = false }: { children: ReactNode; href: string; secondary?: boolean }) {
  return <Link className={`button${secondary ? " secondary" : ""}`} href={href}>{children}</Link>;
}
