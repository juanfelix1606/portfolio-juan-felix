import { z } from "zod";
import { analyze, type Repo } from "./analytics";

export const usernameSchema = z.string().min(1).max(39).regex(/^[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*$/, "Enter a valid GitHub username");
const repoSchema = z.object({ name: z.string(), html_url: z.string().url(), language: z.string().nullable(), stargazers_count: z.number(), created_at: z.string(), updated_at: z.string() });
const userSchema = z.object({ login: z.string(), public_repos: z.number() });
const commitsSchema = z.array(z.object({ commit: z.object({ author: z.object({ date: z.string().nullable() }).nullable() }) }));

export class GitHubError extends Error {
  constructor(public code: "NOT_FOUND" | "RATE_LIMITED" | "UPSTREAM", message: string) { super(message); }
}
async function github(path: string, allowEmpty = false): Promise<unknown> {
  const response = await fetch(`https://api.github.com${path}`, {
    headers: { Accept: "application/vnd.github+json", "User-Agent": "juan-felix-portfolio", ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}) },
    next: { revalidate: 3600 },
  });
  if (allowEmpty && response.status === 409) return [];
  if (response.status === 404) throw new GitHubError("NOT_FOUND", "GitHub user or repository not found.");
  if (response.status === 429 || (response.status === 403 && response.headers.get("x-ratelimit-remaining") === "0")) throw new GitHubError("RATE_LIMITED", "GitHub's API rate limit was reached. Try again later.");
  if (!response.ok) throw new GitHubError("UPSTREAM", "GitHub data is temporarily unavailable.");
  return response.json();
}
export async function getInsights(username: string) {
  const user = userSchema.parse(await github(`/users/${encodeURIComponent(username)}`));
  const rawRepos = z.array(repoSchema).parse(await github(`/users/${encodeURIComponent(user.login)}/repos?per_page=20&sort=updated`));
  const since = new Date(Date.now() - 26 * 7 * 86400000).toISOString();
  const details = await Promise.all(rawRepos.map(async (repo) => {
    const path = `/repos/${encodeURIComponent(user.login)}/${encodeURIComponent(repo.name)}`;
    const [languages, rawCommits] = await Promise.all([
      github(`${path}/languages`),
      github(`${path}/commits?author=${encodeURIComponent(user.login)}&since=${encodeURIComponent(since)}&per_page=100`, true),
    ]);
    return { repo: { ...repo, languages: z.record(z.string(), z.number().nonnegative()).parse(languages) } satisfies Repo, commits: commitsSchema.parse(rawCommits).flatMap((item) => item.commit.author?.date ? [{ date: item.commit.author.date }] : []) };
  }));
  const repos = details.map((detail) => detail.repo);
  const commits = details.flatMap((detail) => detail.commits);
  return { username: user.login, totalRepos: user.public_repos, repos, analytics: analyze(repos, commits), truncatedRepos: user.public_repos > repos.length };
}
