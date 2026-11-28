import { ShortenerForm } from "@/components/shortener-form";
import { Section } from "@/components/ui";
import { AuthControls } from "@/components/auth-controls";
import { currentUserId } from "@/lib/auth/session";
import { pageMetadata } from "@/lib/site";
import Link from "next/link";
export const metadata = pageMetadata("URL Shortener", "Create short links and explore their click statistics.", "/projects/shortener");
export const dynamic = "force-dynamic";
export default async function ShortenerPage() {
  const signedIn = Boolean(await currentUserId());
  return <Section><p className="eyebrow">Project 01</p><h1>URL Shortener</h1><p className="lead">Create a short link and see how it performs.</p>
    <p>{signedIn ? "You are signed in. New links will belong to your GitHub account." : "Create links anonymously, or sign in to manage new links."}</p>
    <AuthControls signedIn={signedIn} />
    {signedIn && <p><Link href="/projects/shortener/dashboard">Manage your links →</Link></p>}
    <ShortenerForm />
  </Section>;
}
