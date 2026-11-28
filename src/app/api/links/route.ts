import { createLink } from "@/lib/db/links";
import { apiError, readJson } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { siteUrl } from "@/lib/site";
import { linkSchema } from "@/lib/validators/link";
import { currentUserId } from "@/lib/auth/session";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim().slice(0, 100) || "unknown";
  try {
    if (!await rateLimit(ip)) return apiError("RATE_LIMITED", "Too many requests. Try again later.", 429);
  } catch (error) {
    console.error("Rate limiter unavailable", error);
    return apiError("SERVICE_UNAVAILABLE", "Please try again later.", 503);
  }
  const body = await readJson(request);
  if (!body.ok) return apiError("INVALID_INPUT", "Invalid or oversized JSON.", 400);
  const parsed = linkSchema.safeParse(body.value);
  if (!parsed.success) return Response.json({ error: { code: "INVALID_INPUT", message: "Please check your link details.", fields: parsed.error.flatten().fieldErrors } }, { status: 400 });
  try {
    const userId = await currentUserId();
    const link = await createLink({ ...parsed.data, userId });
    return Response.json({ slug: link.slug, targetUrl: link.targetUrl, createdAt: link.createdAt.toISOString(), shortUrl: `${siteUrl}/s/${link.slug}` }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "SLUG_TAKEN") return apiError("SLUG_TAKEN", "This slug is already in use.", 409);
    console.error("Link creation failed", error);
    return apiError("SERVER_ERROR", "Could not create the link.", 500);
  }
}
