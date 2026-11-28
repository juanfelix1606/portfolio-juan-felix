import { z } from "zod";
import { siteUrl } from "@/lib/site";

const reserved = new Set(["api", "admin", "login", "logout", "new", "stats", "projects", "about", "contact", "s"]);
export const slugSchema = z.string().min(3).max(32).regex(/^[a-zA-Z0-9-]+$/, "Use only letters, numbers, and dashes").refine((value) => !reserved.has(value.toLowerCase()), "This slug is reserved");
export const linkSchema = z.object({
  targetUrl: z.string().trim().max(2048).url("Enter a valid URL").refine((value) => {
    try {
      const url = new URL(value);
      return (url.protocol === "http:" || url.protocol === "https:") && !url.username && !url.password && url.hostname.replace(/\.$/, "") !== new URL(siteUrl).hostname.replace(/\.$/, "");
    } catch { return false; }
  }, "Use an HTTP(S) URL outside this site"),
  slug: slugSchema.optional(),
  expiresAt: z.string().datetime({ offset: true }).optional(),
}).refine((value) => !value.expiresAt || new Date(value.expiresAt).getTime() > Date.now(), { path: ["expiresAt"], message: "Expiry must be in the future" });
