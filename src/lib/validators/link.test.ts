import { describe, expect, it } from "vitest";
import { linkSchema, slugSchema } from "./link";
import { generateSlug } from "../slug";
import { siteUrl } from "../site";

describe("link validation", () => {
  it("accepts a safe target and custom slug", () => expect(linkSchema.safeParse({ targetUrl: "https://example.com", slug: "hello-world" }).success).toBe(true));
  it.each(["javascript:alert(1)", `${siteUrl}/s/example`, `${new URL(siteUrl).protocol}//${new URL(siteUrl).hostname}./s/example`, "https://user:pass@example.com"])("rejects unsafe target %s", (targetUrl) => expect(linkSchema.safeParse({ targetUrl }).success).toBe(false));
  it.each(["ab", "bad_slug", "admin", "a".repeat(33)])("rejects invalid slug %s", (slug) => expect(slugSchema.safeParse(slug).success).toBe(false));
  it("rejects an expired expiry", () => expect(linkSchema.safeParse({ targetUrl: "https://example.com", expiresAt: "2000-01-01T00:00:00Z" }).success).toBe(false));
  it("generates valid slugs", () => expect(slugSchema.safeParse(generateSlug()).success).toBe(true));
});
