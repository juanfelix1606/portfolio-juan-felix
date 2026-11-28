import type { NextRequest } from "next/server";
import { handlers } from "@/auth";
import { authConfigured } from "@/lib/auth/session";
import { apiError } from "@/lib/api";

export function GET(request: NextRequest) {
  if (!authConfigured()) return apiError("AUTH_UNAVAILABLE", "GitHub sign-in is not configured.", 503);
  return handlers.GET(request);
}
export function POST(request: NextRequest) {
  if (!authConfigured()) return apiError("AUTH_UNAVAILABLE", "GitHub sign-in is not configured.", 503);
  return handlers.POST(request);
}
