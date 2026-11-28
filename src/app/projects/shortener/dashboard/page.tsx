import type { Metadata } from "next";
import Link from "next/link";
import { AuthControls } from "@/components/auth-controls";
import { OwnedLinks } from "@/components/owned-links";
import { Section } from "@/components/ui";
import { currentUserId } from "@/lib/auth/session";
export const metadata: Metadata = { title: "My short links", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export default async function DashboardPage() {
  const userId = await currentUserId();
  return <Section><p className="eyebrow">Shortener</p><h1>My links</h1>
    {userId ? <><p className="lead">Manage links created while signed in.</p><AuthControls signedIn /><OwnedLinks /></> : <><p className="lead">Sign in to view and delete links you created while signed in.</p><AuthControls signedIn={false} /></>}
    <p><Link href="/projects/shortener">← Back to shortener</Link></p>
  </Section>;
}
