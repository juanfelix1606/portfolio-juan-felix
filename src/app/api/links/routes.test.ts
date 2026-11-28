// @vitest-environment node
import { beforeAll, afterAll, describe, expect, it, vi } from "vitest";
import { migrate } from "drizzle-orm/libsql/migrator";
import { eq } from "drizzle-orm";
import { siteUrl } from "@/lib/site";

const pending = vi.hoisted(() => [] as Promise<unknown>[]);
const session = vi.hoisted(() => ({ userId: null as string | null }));
vi.mock("next/server", () => ({ after: (callback: () => Promise<void>) => { pending.push(callback()); } }));
vi.mock("@/lib/auth/session", () => ({ currentUserId: async () => session.userId }));
process.env.DATABASE_URL = "file::memory:";
const { db, client } = await import("@/lib/db");
const { links, clicks } = await import("@/lib/db/schema");
const { POST } = await import("./route");
const { GET: stats } = await import("./[slug]/stats/route");
const { GET: redirect } = await import("../../s/[slug]/route");
const { GET: mine } = await import("./mine/route");
const { DELETE: remove } = await import("./[slug]/route");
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
  it("isolates owned links and protects deletion", async () => {
    session.userId = null;
    expect((await mine()).status).toBe(401);
    expect((await remove(new Request("http://localhost", { method: "DELETE", headers: { origin: new URL(siteUrl).origin } }), params("owned"))).status).toBe(401);
    session.userId = "github:123";
    expect((await post({ targetUrl: "https://example.com", slug: "owned", userId: "github:999" }, "owner")).status).toBe(201);
    const [owned] = await db.select().from(links).where(eq(links.slug, "owned"));
    expect(owned.userId).toBe("github:123");
    await db.insert(clicks).values({ linkId: owned.id, clickedAt: new Date() });
    expect((await (await mine()).json()).links.map((link: { slug: string }) => link.slug)).toEqual(["owned"]);
    session.userId = "github:999";
    expect((await (await mine()).json()).links).toEqual([]);
    expect((await remove(new Request("http://localhost", { method: "DELETE", headers: { origin: new URL(siteUrl).origin } }), params("owned"))).status).toBe(404);
    session.userId = "github:123";
    expect((await remove(new Request("http://localhost", { method: "DELETE", headers: { origin: "https://evil.example" } }), params("owned"))).status).toBe(403);
    expect((await remove(new Request("http://localhost", { method: "DELETE" }), params("owned"))).status).toBe(403);
    expect((await remove(new Request("http://localhost", { method: "DELETE", headers: { origin: new URL(siteUrl).origin } }), params("owned"))).status).toBe(204);
    expect(await db.select().from(clicks).where(eq(clicks.linkId, owned.id))).toHaveLength(0);
    session.userId = null;
  });
  it("keeps anonymous links unowned and unavailable for deletion", async () => {
    session.userId = null;
    expect((await post({ targetUrl: "https://example.com", slug: "anonymous", userId: "github:123" }, "anonymous")).status).toBe(201);
    const [link] = await db.select().from(links).where(eq(links.slug, "anonymous"));
    expect(link.userId).toBeNull();
    session.userId = "github:123";
    expect((await remove(new Request("http://localhost", { method: "DELETE", headers: { origin: new URL(siteUrl).origin } }), params("anonymous"))).status).toBe(404);
    session.userId = null;
  });
});
