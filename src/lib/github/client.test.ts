// @vitest-environment node
import { afterEach, expect, it, vi } from "vitest";
import { getInsights, GitHubError } from "./client";
import { repos } from "./__fixtures__/analytics";

afterEach(() => vi.restoreAllMocks());
it("loads and transforms public repository data", async () => {
  vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url = String(input);
    if (url.endsWith("/users/example")) return Response.json({ login: "example", public_repos: 1 });
    if (url.includes("/users/example/repos?")) return Response.json([repos[0]]);
    if (url.endsWith("/languages")) return Response.json({ TypeScript: 100 });
    if (url.includes("/commits?")) return Response.json([{ commit: { author: { date: "2026-01-05T10:00:00Z" } } }]);
    throw new Error(`Unexpected URL: ${url}`);
  });
  const result = await getInsights("example");
  expect(result.totalRepos).toBe(1);
  expect(result.analytics.languages[0]).toEqual({ name: "TypeScript", value: 100 });
  expect(result.analytics.analyzedCommits).toBe(1);
});
it("surfaces GitHub rate limiting", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("", { status: 403, headers: { "x-ratelimit-remaining": "0" } }));
  await expect(getInsights("example")).rejects.toMatchObject<Partial<GitHubError>>({ code: "RATE_LIMITED" });
});
