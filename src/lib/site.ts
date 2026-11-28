import type { Metadata } from "next";

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://portfolio-juan-felix.vercel.app").replace(/\/+$/, "");

export function pageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: `${title} | Juan Felix`, description, type: "website", url: path, images: ["/opengraph-image"] },
  };
}
