import { createLink } from "@/lib/db/links";
import { apiError } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { siteUrl } from "@/lib/site";
import { linkSchema } from "@/lib/validators/link";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim().slice(0, 100) || "unknown";
  if (!rateLimit(ip)) return apiError("RATE_LIMITED", "Too many requests. Try again later.", 429);
  const text = await request.text();
  if (text.length > 8192) return apiError("INVALID_INPUT", "Request is too large.", 400);
  let body: unknown;
  try { body = JSON.parse(text); } catch { return apiError("INVALID_INPUT", "Invalid JSON.", 400); }
  const parsed = linkSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: { code: "INVALID_INPUT", message: "Please check your link details.", fields: parsed.error.flatten().fieldErrors } }, { status: 400 });
  try {
    const link = await createLink(parsed.data);
    return Response.json({ slug: link.slug, targetUrl: link.targetUrl, createdAt: link.createdAt.toISOString(), shortUrl: `${siteUrl}/s/${link.slug}` }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "SLUG_TAKEN") return apiError("SLUG_TAKEN", "This slug is already in use.", 409);
    console.error("Link creation failed", error);
    return apiError("SERVER_ERROR", "Could not create the link.", 500);
  }
}
