import { auth } from "@/auth";

export function authConfigured() {
  return Boolean(process.env.AUTH_SECRET && process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET);
}
export async function currentUserId() {
  if (!authConfigured()) return null;
  const session = await auth();
  const id = session?.user?.id;
  return id && /^github:\d+$/.test(id) ? id : null;
}
