import type { Commit, Repo } from "../analytics";
export const repos: Repo[] = [
  { name: "alpha", html_url: "https://github.com/example/alpha", language: "TypeScript", stargazers_count: 3, created_at: "2024-01-01T00:00:00Z", updated_at: "2026-01-01T00:00:00Z", languages: { TypeScript: 100, CSS: 50 } },
  { name: "beta", html_url: "https://github.com/example/beta", language: "TypeScript", stargazers_count: 1, created_at: "2025-01-01T00:00:00Z", updated_at: "2026-01-01T00:00:00Z", languages: { TypeScript: 50 } },
];
export const commits: Commit[] = [{ date: "2026-01-05T10:00:00Z" }, { date: "2026-01-06T10:00:00Z" }, { date: "2026-01-06T11:00:00Z" }];
