export type Repo = { name: string; html_url: string; language: string | null; stargazers_count: number; created_at: string; updated_at: string; languages: Record<string, number> };
export type Commit = { date: string };
export type Analytics = ReturnType<typeof analyze>;

export function languageDistribution(repos: Repo[]) {
  const totals: Record<string, number> = {};
  for (const repo of repos) for (const [language, bytes] of Object.entries(repo.languages)) totals[language] = (totals[language] ?? 0) + bytes;
  return Object.entries(totals).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
}
export function reposByYear(repos: Repo[]) {
  const totals: Record<string, number> = {};
  for (const repo of repos) { const year = repo.created_at.slice(0, 4); totals[year] = (totals[year] ?? 0) + 1; }
  return Object.entries(totals).sort(([a], [b]) => a.localeCompare(b)).map(([year, count]) => ({ year, count }));
}
export function starsByRepo(repos: Repo[]) {
  return repos.map((repo) => ({ name: repo.name, stars: repo.stargazers_count })).sort((a, b) => b.stars - a.stars || a.name.localeCompare(b.name));
}
function monday(date: Date) {
  const result = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  result.setUTCDate(result.getUTCDate() - ((result.getUTCDay() + 6) % 7));
  return result;
}
export function commitsByWeek(commits: Commit[], now = new Date()) {
  const current = monday(now);
  const counts = new Map<string, number>();
  for (const commit of commits) {
    const date = new Date(commit.date);
    if (!Number.isNaN(date.getTime()) && date <= now) {
      const key = monday(date).toISOString().slice(0, 10);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return Array.from({ length: 26 }, (_, index) => {
    const week = new Date(current.getTime() - (25 - index) * 7 * 86400000).toISOString().slice(0, 10);
    return { week, count: counts.get(week) ?? 0 };
  });
}
export function activityByHour(commits: Commit[]) {
  const cells = Array.from({ length: 7 * 24 }, (_, index) => ({ weekday: Math.floor(index / 24), hour: index % 24, count: 0 }));
  for (const commit of commits) {
    const date = new Date(commit.date);
    if (!Number.isNaN(date.getTime())) cells[date.getUTCDay() * 24 + date.getUTCHours()].count++;
  }
  return cells;
}
export function longestStreak(commits: Commit[]) {
  const days = [...new Set(commits.map((commit) => commit.date.slice(0, 10)).filter((date) => !Number.isNaN(Date.parse(`${date}T00:00:00Z`))))].sort();
  let longest = 0, current = 0, previous = 0;
  for (const day of days) {
    const time = Date.parse(`${day}T00:00:00Z`);
    current = time - previous === 86400000 ? current + 1 : 1;
    longest = Math.max(longest, current); previous = time;
  }
  return longest;
}
export function analyze(repos: Repo[], commits: Commit[], now = new Date()) {
  const languages = languageDistribution(repos);
  const weekly = commitsByWeek(commits, now);
  const activity = activityByHour(commits);
  return { languages, reposByYear: reposByYear(repos), starsByRepo: starsByRepo(repos), weekly, activity, longestStreak: longestStreak(commits), totalStars: repos.reduce((sum, repo) => sum + repo.stargazers_count, 0), analyzedCommits: commits.length };
}
