import type { Metadata } from "next";
import { ShortenerStats } from "@/components/shortener-stats";
import { Section } from "@/components/ui";

export const metadata: Metadata = { title: "Link statistics", robots: { index: false, follow: false } };

export default async function StatsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <Section><p className="eyebrow">Link statistics</p><h1>{slug}</h1><ShortenerStats slug={slug} /></Section>;
}
