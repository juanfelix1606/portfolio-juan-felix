import { and, eq } from "drizzle-orm";
import { currentUserId } from "@/lib/auth/session";
import { apiError } from "@/lib/api";
import { db } from "@/lib/db";
import { links } from "@/lib/db/schema";
import { siteUrl } from "@/lib/site";
import { slugSchema } from "@/lib/validators/link";

export async function DELETE(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const userId = await currentUserId();
    if (!userId) return apiError("UNAUTHORIZED", "Sign in to delete links.", 401);
    if (request.headers.get("origin") !== new URL(siteUrl).origin) return apiError("FORBIDDEN", "Invalid request origin.", 403);
    const { slug } = await params;
    if (!slugSchema.safeParse(slug).success) return apiError("NOT_FOUND", "Link not found.", 404);
    const deleted = await db.delete(links).where(and(eq(links.slug, slug), eq(links.userId, userId))).returning({ id: links.id });
    if (!deleted.length) return apiError("NOT_FOUND", "Link not found.", 404);
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("Could not delete link", error);
    return apiError("SERVER_ERROR", "Could not delete the link.", 500);
  }
}
