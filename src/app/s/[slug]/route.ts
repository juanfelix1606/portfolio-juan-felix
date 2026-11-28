import { after } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { clicks, links } from "@/lib/db/schema";
import { apiError } from "@/lib/api";
import { linkSchema, slugSchema } from "@/lib/validators/link";

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!slugSchema.safeParse(slug).success) return apiError("NOT_FOUND", "Link not found.", 404);
  try {
    const [link] = await db.select().from(links).where(eq(links.slug, slug)).limit(1);
    if (!link) return apiError("NOT_FOUND", "Link not found.", 404);
    if (link.expiresAt && link.expiresAt <= new Date()) return apiError("EXPIRED", "This link has expired.", 410);
    if (!linkSchema.safeParse({ targetUrl: link.targetUrl }).success) {
      console.error("Stored link has an invalid destination", link.id);
      return apiError("INVALID_DESTINATION", "This link has an invalid destination.", 400);
    }
    let referrer: string | null = null;
    try { const value = request.headers.get("referer"); if (value) referrer = new URL(value).hostname.slice(0, 255); } catch { /* Ignore malformed referrer headers. */ }
    const userAgent = request.headers.get("user-agent")?.slice(0, 512) || null;
    const countryHeader = request.headers.get("x-vercel-ip-country");
    const country = countryHeader && /^[A-Z]{2}$/.test(countryHeader) ? countryHeader : null;
    after(async () => {
      try { await db.insert(clicks).values({ linkId: link.id, clickedAt: new Date(), referrer, userAgent, country }); }
      catch (error) { console.error("Click recording failed", error); }
    });
    return Response.redirect(link.targetUrl, 307);
  } catch (error) {
    console.error("Link redirect failed", error);
    return apiError("SERVER_ERROR", "Could not open the link.", 500);
  }
}
