import { and, desc, eq, gte, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { clicks, links } from "@/lib/db/schema";
import { apiError } from "@/lib/api";
import { slugSchema } from "@/lib/validators/link";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!slugSchema.safeParse(slug).success) return apiError("NOT_FOUND", "Link not found.", 404);
  try {
    const [link] = await db.select().from(links).where(eq(links.slug, slug)).limit(1);
    if (!link) return apiError("NOT_FOUND", "Link not found.", 404);
    const now = new Date();
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 13));
    const [total] = await db.select({ count: sql<number>`count(*)` }).from(clicks).where(eq(clicks.linkId, link.id));
    const recent = await db.select({ clickedAt: clicks.clickedAt }).from(clicks).where(and(eq(clicks.linkId, link.id), gte(clicks.clickedAt, start)));
    const counts = new Map<string, number>();
    for (const click of recent) { const day = click.clickedAt.toISOString().slice(0, 10); counts.set(day, (counts.get(day) ?? 0) + 1); }
    const daily = Array.from({ length: 14 }, (_, index) => {
      const date = new Date(start.getTime() + index * 86400000).toISOString().slice(0, 10);
      return { date, clicks: counts.get(date) ?? 0 };
    });
    const referrers = await db.select({ referrer: clicks.referrer, count: sql<number>`count(*)` }).from(clicks).where(eq(clicks.linkId, link.id)).groupBy(clicks.referrer).orderBy(desc(sql`count(*)`)).limit(5);
    return Response.json({ slug, targetUrl: link.targetUrl, total: total.count, daily, referrers: referrers.map((item) => ({ referrer: item.referrer || "Direct", count: item.count })) });
  } catch (error) {
    console.error("Link statistics failed", error);
    return apiError("SERVER_ERROR", "Could not load statistics.", 500);
  }
}
