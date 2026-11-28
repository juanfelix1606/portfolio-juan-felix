"use client";
import { useEffect, useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { usernameSchema } from "@/lib/github/username";
import type { getInsights } from "@/lib/github/client";

type Insights = Awaited<ReturnType<typeof getInsights>>;
const colors = ["#0f766e", "#2563eb", "#a855f7", "#d97706", "#be123c", "#64748b"];
const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function GitHubDashboard() {
  const [input, setInput] = useState("juanfelix1606");
  const [query, setQuery] = useState({ username: "juanfelix1606", sequence: 0 });
  const [data, setData] = useState<Insights | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("");
  const [sort, setSort] = useState("updated");
  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/github-insights?user=${encodeURIComponent(query.username)}`, { signal: controller.signal }).then(async (response) => {
      const body = await response.json();
      if (!response.ok) throw new Error(body.error?.message || "Could not load GitHub data.");
      setData(body);
    }).catch((err: unknown) => { if (!controller.signal.aborted) setError(err instanceof Error ? err.message : "Could not load GitHub data."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [query]);
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = usernameSchema.safeParse(input.trim());
    if (!parsed.success) { setError("Enter a valid GitHub username."); return; }
    setError(""); setData(null); setLoading(true); setQuery((previous) => ({ username: parsed.data, sequence: previous.sequence + 1 }));
  }
  const repos = data?.repos.filter((repo) => `${repo.name} ${repo.language ?? ""}`.toLowerCase().includes(filter.toLowerCase())).sort((a, b) => sort === "name" ? a.name.localeCompare(b.name) : sort === "language" ? (a.language ?? "").localeCompare(b.language ?? "") : sort === "stars" ? b.stargazers_count - a.stargazers_count : b.updated_at.localeCompare(a.updated_at)) ?? [];
  const peak = data?.analytics.activity.reduce((best, cell) => cell.count > best.count ? cell : best, { weekday: 0, hour: 0, count: 0 });
  const maximum = Math.max(1, ...(data?.analytics.activity.map((cell) => cell.count) ?? []));
  return <>
    <form className="form inline-form" onSubmit={submit}><div><label htmlFor="github-username">GitHub username</label><input id="github-username" value={input} maxLength={39} onChange={(event) => setInput(event.target.value)} aria-invalid={!!error} /></div><button className="button" disabled={loading}>{loading ? "Loading…" : "Analyze"}</button></form>
    {error && <p className="error" role="alert">{error}</p>}
    {loading && <div className="skeleton" role="status">Loading public GitHub data…</div>}
    {data && !loading && <>
      <p className="muted">Snapshot for <strong>{data.username}</strong>. Analysis covers {data.repos.length} repositories{data.truncatedRepos ? " (most recently updated)" : ""}.</p>
      <div className="grid">
        <div className="card"><h2 className="card-title">Public repositories</h2><p className="stat">{data.totalRepos}</p></div>
        <div className="card"><h2 className="card-title">Stars analyzed</h2><p className="stat">{data.analytics.totalStars}</p></div>
        <div className="card"><h2 className="card-title">Top language</h2><p className="stat stat-text">{data.analytics.languages[0]?.name ?? "None"}</p></div>
        <div className="card"><h2 className="card-title">Longest streak</h2><p className="stat">{data.analytics.longestStreak} <small>days</small></p></div>
      </div>
      <h2>At a glance</h2><ul>
        <li>{data.repos.length} of {data.totalRepos} public repositories were analyzed.</li>
        <li>{data.analytics.languages[0] ? `${data.analytics.languages[0].name} has the most language bytes in the analyzed repositories.` : "No language bytes were reported for these repositories."}</li>
        <li>{data.analytics.starsByRepo[0] ? `${data.analytics.starsByRepo[0].name} has the most stars among the analyzed repositories (${data.analytics.starsByRepo[0].stars}).` : "There are no repositories to rank by stars."}</li>
        <li>{data.analytics.analyzedCommits} matching commits were found in the sampled history.</li>
        <li>{peak?.count ? `The busiest UTC activity cell is ${weekdays[peak.weekday]} at ${String(peak.hour).padStart(2, "0")}:00 (${peak.count} commits).` : "No recent commit activity was found."}</li>
      </ul>
      <div className="grid">
        <section className="card"><h2 className="card-title">Language bytes</h2>
          {data.analytics.languages.length ? <><div className="chart" aria-hidden="true"><ResponsiveContainer><PieChart><Pie data={data.analytics.languages} dataKey="value" nameKey="name" innerRadius="50%" outerRadius="80%">{data.analytics.languages.map((item, index) => <Cell key={item.name} fill={colors[index % colors.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div><ul>{data.analytics.languages.map((item) => <li key={item.name}>{item.name}: {item.value.toLocaleString()} bytes</li>)}</ul></> : <p>No language data.</p>}
        </section>
        <section className="card"><h2 className="card-title">Commits per week</h2><div className="chart" aria-hidden="true"><ResponsiveContainer><AreaChart data={data.analytics.weekly}><CartesianGrid stroke="var(--border)" /><XAxis dataKey="week" tickFormatter={(value: string) => value.slice(5)} /><YAxis allowDecimals={false} /><Tooltip /><Area dataKey="count" stroke="var(--accent)" fill="var(--accent)" fillOpacity={0.25} /></AreaChart></ResponsiveContainer></div><details><summary>Weekly commit data</summary><ul>{data.analytics.weekly.map((week) => <li key={week.week}>{week.week}: {week.count}</li>)}</ul></details></section>
        <section className="card"><h2 className="card-title">Repositories by creation year</h2><div className="chart" aria-hidden="true"><ResponsiveContainer><BarChart data={data.analytics.reposByYear}><CartesianGrid stroke="var(--border)" /><XAxis dataKey="year" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="count" fill="var(--accent)" /></BarChart></ResponsiveContainer></div><ul>{data.analytics.reposByYear.map((row) => <li key={row.year}>{row.year}: {row.count}</li>)}</ul></section>
      </div>
      <h2>Activity by weekday and hour</h2><p className="muted">Hours 00–23, UTC. Darker cells indicate more sampled commits.</p>
      <div className="heatmap" aria-hidden="true">{weekdays.map((day, weekday) => <div className="heatmap-row" key={day}><span>{day.slice(0, 3)}</span>{data.analytics.activity.filter((cell) => cell.weekday === weekday).map((cell) => <span key={cell.hour} className="heat-cell" style={{ opacity: .12 + .88 * cell.count / maximum }} />)}</div>)}</div>
      <details><summary>Activity data by weekday and hour</summary><ul>{data.analytics.activity.filter((cell) => cell.count > 0).map((cell) => <li key={`${cell.weekday}-${cell.hour}`}>{weekdays[cell.weekday]} {String(cell.hour).padStart(2, "0")}:00 UTC: {cell.count}</li>)}</ul>{!peak?.count && <p>No activity.</p>}</details>
      <h2>Repositories</h2><div className="table-controls"><label>Filter by name or language <input value={filter} onChange={(event) => setFilter(event.target.value)} /></label><label>Sort by <select value={sort} onChange={(event) => setSort(event.target.value)}><option value="updated">Last updated</option><option value="name">Name</option><option value="language">Language</option><option value="stars">Stars</option></select></label></div>
      <div className="table-scroll"><table><thead><tr><th>Name</th><th>Language</th><th>Stars</th><th>Updated</th></tr></thead><tbody>{repos.map((repo) => <tr key={repo.name}><td><a href={repo.html_url}>{repo.name}</a></td><td>{repo.language ?? "—"}</td><td>{repo.stargazers_count}</td><td>{repo.updated_at.slice(0, 10)}</td></tr>)}</tbody></table></div>{!repos.length && <p>No matching repositories.</p>}
      <section><h2>About this analysis</h2><p>Data comes from the public GitHub REST API and may be cached for one hour. The dashboard samples at most 20 most recently updated public repositories, their language bytes, and up to 100 commits per repository authored by this username on the default branch in the last 26 weeks. Stars, language distribution, repository years, and streaks reflect only this sample. Week buckets begin Monday and activity times are UTC. Private work, other branches, older commits, pagination beyond these limits, and GitHub contribution events are not included. Forks and duplicate commits can affect counts. GitHub API rate limits may prevent loading.</p></section>
    </>}
  </>;
}
