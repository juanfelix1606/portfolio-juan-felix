# Juan Felix Portfolio

[![CI](https://github.com/juanfelix1606/portfolio-juan-felix/actions/workflows/ci.yml/badge.svg)](https://github.com/juanfelix1606/portfolio-juan-felix/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

A portfolio and project playground for Juan Felix, a software developer based in Indonesia.

**Live demo:** [portfolio-juan-felix.vercel.app](https://portfolio-juan-felix.vercel.app).

## Screenshots

![Home page](docs/screenshots/home.png)

![Projects page](docs/screenshots/projects.png)

![Shortener statistics](docs/screenshots/shortener.png)

<!-- TODO: Add a My links dashboard screenshot after checking it contains no private data. -->

## Features

- Responsive portfolio with light and dark themes, project filters, accessible navigation, and a contact form delivered through Resend when configured.
- URL shortener with optional custom slugs and expiry, anonymous creation, click statistics, browser-local recent links, and optional GitHub sign-in for managing owned links.
- GitHub Insights dashboard for public accounts with language, repository, and sampled commit visualizations.

## Stack

Next.js App Router renders public pages on the server and hosts API routes. TypeScript provides strict types, Tailwind CSS and custom properties provide styling, Zod validates input, Drizzle and libSQL support SQLite locally and Turso remotely, Auth.js provides optional GitHub OAuth sessions, and Recharts renders charts. Vitest and Testing Library cover validation, routes, transformations, and components.

## Setup

Requirements: Node.js 24 LTS and npm. Clone the repository, then:

```sh
npm ci
```

Copy `.env.example` to `.env.local`, configure the values as needed, and run:

```sh
npm run db:migrate
npm run db:seed
npm run dev
```

Open http://localhost:3000. The seed adds an `example` short link if it does not already exist. Never commit secrets.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public origin used for metadata, sitemap, and short links; defaults to `https://portfolio-juan-felix.vercel.app`. Set it to `http://localhost:3000` for local development. |
| `DATABASE_URL` | libSQL connection URL. Defaults to `file:local.db` for local development. |
| `DATABASE_AUTH_TOKEN` | Authentication token for a remote libSQL/Turso database, if required. |
| `GITHUB_TOKEN` | Optional server-only GitHub token to increase API rate limits. |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Optional Upstash Redis REST credentials for shared sliding-window rate limiting. |
| `RESEND_API_KEY` | Server-only Resend API key for contact delivery. |
| `CONTACT_TO_EMAIL` | Recipient address for contact messages. |
| `CONTACT_FROM_EMAIL` | Sender address from a domain verified with Resend. |
| `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET` | GitHub OAuth app credentials; optional together with `AUTH_SECRET`. |
| `AUTH_SECRET` | Server-only random secret of at least 32 characters for encrypted Auth.js sessions. |
| `AUTH_TRUST_HOST` | Set to `true` only when running behind a trusted proxy that sanitizes forwarded headers. Auth.js detects supported hosts such as Vercel. |

`npm run db:generate` creates a migration after schema changes; `npm run db:migrate` applies migrations and `npm run db:seed` adds sample data. `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` run the checks. `npm start` starts the production build.

The standalone typecheck excludes Next.js-generated route types so it can run without or alongside a build; `npm run build` also checks the generated route types.

## What I learned / technical decisions

- Next.js App Router keeps public page rendering and API endpoints together, with client components for interactive features.
- Drizzle with libSQL enables local SQLite development and a persistent Turso database in production; migrations are tracked separately.
- Upstash provides shared rate limiting across serverless instances, unlike the local in-memory fallback.
- Auth.js offers optional GitHub sign-in while preserving anonymous short-link creation.
- Vitest and Testing Library exercise validation, routes, data transformations, and interactive components; lint, typecheck, and production builds complement the tests.

## Architecture and data flows

- Shortener: the browser validates input and posts to `/api/links`; the server validates again and writes to libSQL. Links created while signed in are associated with the immutable GitHub account ID from the encrypted Auth.js session. `/projects/shortener/dashboard` and its list/delete APIs require a session; deletion also checks ownership and request origin. `/s/[slug]` checks expiry and destination, then redirects and records a click after the response. `/api/links/[slug]/stats` aggregates stored clicks. Recent links are kept in the user's browser, not synchronized across devices.
- GitHub Insights: the browser requests `/api/github-insights?user=...`; the server validates the username, calls the GitHub REST API with one-hour fetch revalidation, and transforms results for the dashboard. It samples up to 20 recently updated public repositories and 100 matching commits per repository on the default branch, so charts and streaks are not complete contribution history. Times are UTC; forks and duplicate commits may affect counts.

## Deployment

Import this repository into Vercel and use the default Next.js build settings.

### Production setup

Configure these values in Vercel; keep secrets out of the repository and chat:

- `NEXT_PUBLIC_SITE_URL`: the exact public HTTPS origin.
- `DATABASE_URL` and, when required by the database, `DATABASE_AUTH_TOKEN`: a persistent libSQL/Turso database. Local SQLite is ephemeral on serverless deployments.
- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`: both are needed for shared production rate limiting.
- `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, and `CONTACT_FROM_EMAIL`: all three are needed for contact delivery; the sender domain must be verified.
- `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`, and `AUTH_SECRET`: all three are needed only if GitHub sign-in is enabled.
- `GITHUB_TOKEN`: optional, to increase GitHub API rate limits. `AUTH_TRUST_HOST` is only needed behind a trusted proxy that sanitizes forwarded headers.

Vercel uses the `vercel-build` script for Production deployments. It requires a remote `DATABASE_URL` and `DATABASE_AUTH_TOKEN`, runs `npm run db:migrate`, and then runs the production build. If the migration fails, the build stops. Drizzle records applied migrations so sequential builds skip completed migrations. Other Vercel environments, including Preview, build without running migrations; give previews a separate database and configure it independently rather than pointing preview deployments at the production database.

Do not run overlapping Production builds against the same database: the migration runner does not acquire a deployment-wide lock, so concurrent builds can race while applying a new migration. Serialize Production deployments. Keep schema changes backward-compatible with the currently deployed application, since migrations complete before the new build is deployed and are not rolled back if a later build step fails.

For local development, apply migrations manually before using the shortener:

```sh
npm run db:migrate
```

The About page includes selected education, experience, and skills. No downloadable CV is published.

To enable contact delivery, verify a sender domain in Resend, create an API key, and set `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, and `CONTACT_FROM_EMAIL` in the deployment. Without these values, submissions return an unavailable message rather than pretending to send. Test delivery and reply-to after deployment.

### Optional GitHub sign-in

1. Register a GitHub OAuth app for each environment. Set its homepage to the site origin and its production authorization callback URL to `https://portfolio-juan-felix.vercel.app/api/auth/callback/github` (for local development, `http://localhost:3000/api/auth/callback/github`).
2. Set `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`, and `AUTH_SECRET` in `.env.local` or the deployment's secret settings. Generate a unique `AUTH_SECRET` using `npm exec auth secret` or another cryptographically secure generator. Never commit these values.
3. Set `NEXT_PUBLIC_SITE_URL` to the exact public origin; the delete endpoint checks it against the browser's `Origin` header. On a self-hosted trusted reverse proxy, set `AUTH_TRUST_HOST=true` only if that proxy sanitizes forwarded host headers. Vercel is detected by Auth.js.
4. Apply migrations with `npm run db:migrate`, deploy, then test GitHub sign-in, creation, and deletion. Without all three OAuth variables, sign-in is disabled and anonymous creation continues. Existing anonymous links cannot be claimed or managed from the dashboard.

## Security and privacy

Short links intentionally redirect to external HTTP(S) destinations. The application does not fetch destination URLs server-side. Do not treat arbitrary short links as trusted. Click records include a timestamp, referrer hostname, user agent, and optional country; configure a retention policy and privacy notice before public deployment. Contact messages are sent to the configured recipient through Resend; establish a privacy notice and retention policy before public use. Configure both Upstash variables for shared sliding-window rate limits. With neither variable, the fixed-window in-memory fallback is per-instance only and unsuitable for production; partial configuration or a Redis failure returns a service error rather than bypassing limits. Use a trusted proxy that sanitizes `x-forwarded-for`.

GitHub OAuth is optional and requires deployment configuration; no credentials are included. Auth.js uses encrypted JWT sessions, and only the owner can list or delete an owned link. Statistics and redirects remain public. Deleting a link also deletes its click history. Anonymous links have no owner and cannot be deleted from the dashboard.

The stricter Content Security Policy is report-only; the existing limited policy remains enforced. After deployment, open browser developer tools and inspect Console CSP report-only violations while exercising navigation, theme switching, charts, short links, contact, and GitHub sign-in. There is no reporting endpoint configured, so reports are not collected centrally. Resolve legitimate violations (including Next.js inline scripts/styles, which may require nonces and dynamic rendering) before considering enforcement; do not blindly copy violation URLs containing user data.

The development-only `drizzle-kit` dependency currently brings in an esbuild advisory (GHSA-67mh-4wv8-2f99); `npm audit --omit=dev` reports no production vulnerabilities. Avoid exposing development servers to untrusted networks and update the tooling when a compatible fix is available.

## Roadmap

- Add an abuse reporting and retention policy.
- Add link editing and configurable click-data retention.
- Expand GitHub pagination and add screenshots.

## Contributing

Create a focused branch, make the change, run the checks above, and open a pull request describing the change and its verification. Do not include secrets or personal data in fixtures.

## License

MIT. See [LICENSE](LICENSE).
