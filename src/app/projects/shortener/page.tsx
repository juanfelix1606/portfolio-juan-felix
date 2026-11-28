import type { Metadata } from "next";
import { ShortenerForm } from "@/components/shortener-form";
import { Section } from "@/components/ui";
export const metadata: Metadata = { title: "URL Shortener" };
export default function ShortenerPage() {
  return <Section><p className="eyebrow">Project 01</p><h1>URL Shortener</h1><p className="lead">Create a short link and see how it performs.</p><ShortenerForm /></Section>;
}
