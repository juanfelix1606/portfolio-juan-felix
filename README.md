# Juan Felix Portfolio

A portfolio and project playground built with Next.js, TypeScript, and Tailwind CSS.

## Getting started

Install dependencies with `npm install`, then run `npm run dev`. Open http://localhost:3000.

## Deployment

Import this repository into Vercel, configure `NEXT_PUBLIC_SITE_URL` to the final HTTPS origin, and deploy using the default Next.js settings. No Vercel account has been connected by this repository. Replace the CV and contact placeholders before sharing.

Available checks: `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build`.

## Security and optional authentication

The shortener accepts only HTTP(S) destinations outside the configured site hostname and never fetches destinations server-side. Redirects are intentional and public; do not treat short links as trusted content. Clicks store limited request metadata. The in-memory rate limit is a best-effort per-instance demonstration, not a production abuse control: use a trusted proxy and a shared rate limiter before public deployment. The `x-forwarded-for` header must be sanitized by the hosting proxy.

GitHub OAuth and link ownership are not configured. Anonymous creation remains available; there is no account dashboard or deletion endpoint. Add and configure an OAuth app and a secure session/ownership implementation before enabling those features.
