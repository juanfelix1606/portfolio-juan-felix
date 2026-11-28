"use client";
import { useEffect, useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
type Stats = { slug: string; targetUrl: string; total: number; daily: { date: string; clicks: number }[]; referrers: { referrer: string; count: number }[] };
export function ShortenerStats({ slug }: { slug: string }) {
  const [data, setData] = useState<Stats | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/links/${encodeURIComponent(slug)}/stats`, { signal: controller.signal }).then(async (response) => {
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message || "Could not load statistics.");
      setData(result);
    }).catch((err: unknown) => { if (!controller.signal.aborted) setError(err instanceof Error ? err.message : "Could not load statistics."); });
    return () => controller.abort();
  }, [slug]);
  if (error) return <p role="alert" className="error">{error}</p>;
  if (!data) return <div className="skeleton" role="status">Loading statistics…</div>;
  return <>
    <div className="card"><h2>Total clicks</h2><p className="stat">{data.total}</p><p className="muted">Destination: {data.targetUrl}</p></div>
    <h2>Clicks in the last 14 days</h2>
    {data.total === 0 && <p>No clicks recorded yet.</p>}
    <div className="chart" aria-hidden="true"><ResponsiveContainer width="100%" height="100%"><LineChart data={data.daily}><CartesianGrid stroke="var(--border)" /><XAxis dataKey="date" tickFormatter={(value: string) => value.slice(5)} /><YAxis allowDecimals={false} /><Tooltip /><Line type="monotone" dataKey="clicks" stroke="var(--accent)" strokeWidth={2} /></LineChart></ResponsiveContainer></div>
    <details><summary>Daily click data</summary><ul>{data.daily.map((day) => <li key={day.date}>{day.date}: {day.clicks}</li>)}</ul></details>
    <h2>Top referrers</h2>{data.referrers.length ? <table><thead><tr><th>Referrer</th><th>Clicks</th></tr></thead><tbody>{data.referrers.map((row) => <tr key={row.referrer}><td>{row.referrer}</td><td>{row.count}</td></tr>)}</tbody></table> : <p>No referrers yet.</p>}
  </>;
}
