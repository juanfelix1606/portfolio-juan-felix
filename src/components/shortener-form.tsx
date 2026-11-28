"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { linkSchema } from "@/lib/validators/link";

type RecentLink = { slug: string; targetUrl: string; createdAt: string };
const storageKey = "juan-shortener-recent";

export function ShortenerForm() {
  const [recent, setRecent] = useState<RecentLink[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const saved: unknown = JSON.parse(localStorage.getItem(storageKey) || "[]");
        if (Array.isArray(saved)) setRecent(saved.filter((item): item is RecentLink => typeof item === "object" && item !== null && typeof item.slug === "string" && typeof item.targetUrl === "string" && typeof item.createdAt === "string").slice(0, 10));
      } catch { setStatus("Recent links could not be loaded from this browser."); }
    });
    return () => { active = false; };
  }, []);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const expiry = String(form.get("expiresAt") || "");
    const date = expiry ? new Date(expiry) : null;
    if (date && Number.isNaN(date.getTime())) { setErrors({ expiresAt: "Enter a valid date." }); return; }
    const parsed = linkSchema.safeParse({ targetUrl: form.get("targetUrl"), slug: form.get("slug") || undefined, expiresAt: date?.toISOString() });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0])] ??= issue.message;
      setErrors(next); return;
    }
    setErrors({}); setLoading(true); setStatus(""); setShortUrl("");
    try {
      const response = await fetch("/api/links", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      const result = await response.json();
      if (!response.ok) { setStatus(result.error?.message || "Could not create link."); return; }
      const item: RecentLink = { slug: result.slug, targetUrl: result.targetUrl, createdAt: result.createdAt };
      setShortUrl(result.shortUrl);
      const next = [item, ...recent.filter((entry) => entry.slug !== item.slug)].slice(0, 10);
      setRecent(next);
      try { localStorage.setItem(storageKey, JSON.stringify(next)); setStatus("Short link created."); }
      catch { setStatus("Short link created, but recent links could not be saved in this browser."); }
    } catch { setStatus("Could not reach the server."); }
    finally { setLoading(false); }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(shortUrl); setStatus("Copied to clipboard."); }
    catch { setStatus("Could not copy automatically. Select the link to copy it."); }
  }
  return <>
    <form className="form" onSubmit={submit} noValidate>
      <div><label htmlFor="targetUrl">Destination URL</label><input id="targetUrl" name="targetUrl" type="url" maxLength={2048} placeholder="https://example.com" aria-invalid={!!errors.targetUrl} aria-describedby={errors.targetUrl ? "targetUrl-error" : undefined} />{errors.targetUrl && <p className="error" id="targetUrl-error">{errors.targetUrl}</p>}</div>
      <div><label htmlFor="slug">Custom slug (optional)</label><input id="slug" name="slug" maxLength={32} aria-invalid={!!errors.slug} aria-describedby={errors.slug ? "slug-error" : undefined} />{errors.slug && <p className="error" id="slug-error">{errors.slug}</p>}</div>
      <div><label htmlFor="expiresAt">Expires (optional, local time)</label><input id="expiresAt" name="expiresAt" type="datetime-local" aria-invalid={!!errors.expiresAt} aria-describedby={errors.expiresAt ? "expiresAt-error" : undefined} />{errors.expiresAt && <p className="error" id="expiresAt-error">{errors.expiresAt}</p>}</div>
      <button className="button" disabled={loading}>{loading ? "Creating…" : "Create short link"}</button>
    </form>
    <p role="status">{status}</p>
    {shortUrl && <div className="card"><a href={shortUrl}>{shortUrl}</a> <button className="filter" onClick={copy}>Copy link</button></div>}
    <h2>Recent links</h2><p className="muted">Saved only in this browser.</p>
    {recent.length ? <ul className="recent-list">{recent.map((item) => <li key={item.slug}><Link href={`/projects/shortener/${encodeURIComponent(item.slug)}`}>{item.slug} — view statistics</Link><span className="muted"> {item.targetUrl} · {new Date(item.createdAt).toLocaleDateString()}</span></li>)}</ul> : <p>No links created in this browser yet.</p>}
  </>;
}
