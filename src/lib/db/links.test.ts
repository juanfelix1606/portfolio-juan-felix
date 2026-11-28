// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { migrate } from "drizzle-orm/libsql/migrator";
import { createDatabase } from "./index";
import { createLink } from "./links";
const { client, db } = createDatabase("file::memory:");
beforeAll(async () => migrate(db, { migrationsFolder: "./drizzle" }));
afterAll(() => client.close());
describe("link creation", () => {
  it("retries generated slug collisions and rejects duplicate custom slugs", async () => {
    await createLink({ targetUrl: "https://example.com", slug: "taken" }, db);
    const slugs = ["taken", "fresh"];
    const link = await createLink({ targetUrl: "https://example.com" }, db, () => slugs.shift() ?? "fresh");
    expect(link.slug).toBe("fresh");
    await expect(createLink({ targetUrl: "https://example.com", slug: "taken" }, db)).rejects.toThrow("SLUG_TAKEN");
    await expect(createLink({ targetUrl: "https://example.com" }, db, () => "taken")).rejects.toThrow("SLUG_RETRY_EXHAUSTED");
  });
});
