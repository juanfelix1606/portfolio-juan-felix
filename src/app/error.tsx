"use client";
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <section className="section container"><p className="eyebrow">Something went wrong</p><h1>Let&apos;s try that again.</h1><p className="lead">The page could not be loaded.</p><button className="button" onClick={reset}>Try again</button></section>;
}
