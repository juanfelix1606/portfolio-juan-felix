import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/projects", "/about", "/contact", "/projects/shortener", "/projects/github-insights"].map((path) => ({ url: `${siteUrl}${path}` }));
}
