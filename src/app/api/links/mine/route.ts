import { desc, eq } from "drizzle-orm";
import { currentUserId } from "@/lib/auth/session";
import { apiError } from "@/lib/api";
import { db } from "@/lib/db";
import { links } from "@/lib/db/schema";

export async function GET() {
  try {
    const userId = await currentUserId();
    if (!userId) return apiError("UNAUTHORIZED", "Sign in to view your links.", 401);
    const owned = await db.select({ slug: links.slug, targetUrl: links.targetUrl, createdAt: links.createdAt, expiresAt: links.expiresAt })
      .from(links).where(eq(links.userId, userId)).orderBy(desc(links.createdAt));
    return Response.json({ links: owned }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("Could not load owned links", error);
    return apiError("SERVER_ERROR", "Could not load your links.", 500);
  }
}
