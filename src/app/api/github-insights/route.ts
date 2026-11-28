import { apiError } from "@/lib/api";
import { getInsights, GitHubError } from "@/lib/github/client";
import { usernameSchema } from "@/lib/github/username";
import { rateLimit } from "@/lib/rate-limit";
export async function GET(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim().slice(0, 100) || "unknown";
  try {
    if (!await rateLimit(`github:${ip}`, 10)) return apiError("RATE_LIMITED", "Too many requests. Try again later.", 429);
  } catch (error) {
    console.error("Rate limiter unavailable", error);
    return apiError("SERVICE_UNAVAILABLE", "Please try again later.", 503);
  }
  const username = new URL(request.url).searchParams.get("user") || "juanfelix1606";
  if (!usernameSchema.safeParse(username).success) return apiError("INVALID_INPUT", "Enter a valid GitHub username.", 400);
  try { return Response.json(await getInsights(username)); }
  catch (error) {
    if (error instanceof GitHubError) return apiError(error.code, error.message, error.code === "NOT_FOUND" ? 404 : error.code === "RATE_LIMITED" ? 429 : 502);
    console.error("GitHub insights failed", error);
    return apiError("UPSTREAM", "Could not load GitHub data.", 502);
  }
}
