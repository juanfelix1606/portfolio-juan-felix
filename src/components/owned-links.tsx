"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
type OwnedLink = { slug: string; targetUrl: string; createdAt: string; expiresAt: string | null };

export function OwnedLinks() {
  const [links, setLinks] = useState<OwnedLink[] | null>(null);
  const [status, setStatus] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/links/mine", { signal: controller.signal, cache: "no-store" }).then(async (response) => {
      const body = await response.json();
      if (!response.ok) throw new Error(body.error?.message || "Could not load links.");
      setLinks(body.links);
    }).catch((error: unknown) => { if (!controller.signal.aborted) setStatus(error instanceof Error ? error.message : "Could not load links."); });
    return () => controller.abort();
  }, []);
  async function remove(slug: string) {
    if (!window.confirm(`Delete "${slug}" and its click history? This cannot be undone.`)) return;
    setDeleting(slug); setStatus("");
    try {
      const response = await fetch(`/api/links/${encodeURIComponent(slug)}`, { method: "DELETE" });
      if (!response.ok) {
        const body = await response.json();
        throw new Error(body.error?.message || "Could not delete the link.");
      }
      setLinks((current) => current?.filter((link) => link.slug !== slug) ?? []);
      setStatus("Link deleted.");
    } catch (error) { setStatus(error instanceof Error ? error.message : "Could not delete the link."); }
    finally { setDeleting(null); }
  }
  return <>
    <p role="status">{status}</p>
    {!links && !status && <div className="skeleton" role="status">Loading your links…</div>}
    {links?.length === 0 && <p>You have no owned links yet.</p>}
    {links && links.length > 0 && <div className="table-scroll"><table><thead><tr><th>Link</th><th>Destination</th><th>Created</th><th>Expires</th><th>Action</th></tr></thead><tbody>
      {links.map((link) => <tr key={link.slug}><td><Link href={`/projects/shortener/${encodeURIComponent(link.slug)}`}>{link.slug}</Link></td><td className="break-text">{link.targetUrl}</td><td>{link.createdAt.slice(0, 10)}</td><td>{link.expiresAt?.slice(0, 10) ?? "Never"}</td><td><button className="filter" disabled={deleting !== null} onClick={() => remove(link.slug)} aria-label={`Delete ${link.slug}`}>{deleting === link.slug ? "Deleting…" : "Delete"}</button></td></tr>)}
    </tbody></table></div>}
  </>;
}
