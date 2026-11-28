import { signIn, signOut } from "@/auth";
import { authConfigured } from "@/lib/auth/session";

export function AuthControls({ signedIn }: { signedIn: boolean }) {
  if (!authConfigured()) return <p className="muted">GitHub sign-in is not configured. Anonymous links remain available.</p>;
  if (signedIn) return <form action={async () => { "use server"; await signOut({ redirectTo: "/projects/shortener" }); }}><button className="button secondary">Sign out</button></form>;
  return <form action={async () => { "use server"; if (!authConfigured()) throw new Error("GitHub sign-in is not configured"); await signIn("github", { redirectTo: "/projects/shortener/dashboard" }); }}><button className="button secondary">Sign in with GitHub</button></form>;
}
