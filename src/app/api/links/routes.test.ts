// @vitest-environment node
import { beforeAll, afterAll, describe, expect, it, vi } from "vitest";
import { migrate } from "drizzle-orm/libsql/migrator";
import { eq } from "drizzle-orm";

const pending = vi.hoisted(() => [] as Promise<unknown>[]);
vi.mock("next/server", () => ({ after: (callback: () => Promise<void>) => { pending.push(callback()); } }));
process.env.DATABASE_URL = "file::memory:";
const { db, client } = await import("@/lib/db");
const { links } = await import("@/lib/db/schema");
const { POST } = await import("./route");
const { GET: stats } = await import("./[slug]/stats/route");
const { GET: redirect } = await import("../../s/[slug]/route");
const params = (slug: string) => ({ params: Promise.resolve({ slug }) });
const post = (body: unknown, ip = "test") => POST(new Request("http://localhost/api/links", { method: "POST", headers: { "x-forwarded-for": ip }, body: JSON.stringify(body) }));
beforeAll(async () => migrate(db, { migrationsFolder: "./drizzle" }));
afterAll(() => client.close());
describe("shortener routes", () => {
  it("creates, redirects and records statistics", async () => {
    const response = await post({ targetUrl: "https://example.com/path", slug: "hello" });
    expect(response.status).toBe(201);
    expect((await response.json()).shortUrl).toContain("/s/hello");
    const result = await redirect(new Request("http://localhost/s/hello", { headers: { referer: "https://referrer.example/path" } }), params("hello"));
    expect(result.status).toBe(307);
    expect(result.headers.get("location")).toBe("https://example.com/path");
    await Promise.all(pending);
    const data = await (await stats(new Request("http://localhost"), params("hello"))).json();
    expect(data.total).toBe(1);
    expect(data.daily).toHaveLength(14);
    expect(data.referrers[0]).toEqual({ referrer: "referrer.example", count: 1 });
  });
  it("rejects invalid input and duplicates", async () => {
    expect((await post({ targetUrl: "javascript:alert(1)" })).status).toBe(400);
    expect((await post({ targetUrl: "https://example.com", slug: "hello" })).status).toBe(409);
  });
  it("handles missing and expired links", async () => {
    expect((await redirect(new Request("http://localhost"), params("missing"))).status).toBe(404);
    expect((await stats(new Request("http://localhost"), params("missing"))).status).toBe(404);
    await db.update(links).set({ expiresAt: new Date(0) }).where(eq(links.slug, "hello"));
    expect((await redirect(new Request("http://localhost"), params("hello"))).status).toBe(410);
  });
  it("does not redirect to an unsafe stored destination", async () => {
    await db.insert(links).values({ slug: "unsafe", targetUrl: "javascript:alert(1)", createdAt: new Date() });
    expect((await redirect(new Request("http://localhost"), params("unsafe"))).status).toBe(400);
  });
  it("rate limits requests per client", async () => {
    for (let i = 0; i < 10; i++) expect((await post({}, "limited")).status).toBe(400);
    expect((await post({}, "limited")).status).toBe(429);
  });
});
