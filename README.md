# Juan Felix Portfolio

[![CI](https://github.com/juanfelix1606/portfolio-juan-felix/actions/workflows/ci.yml/badge.svg)](https://github.com/juanfelix1606/portfolio-juan-felix/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

A portfolio and project playground for Juan Felix, a software developer based in Indonesia.

**Live demo:** not yet deployed. **Screenshots:** placeholders; add screenshots after deployment.

## Features

- Responsive portfolio with light and dark themes, project filters, accessible navigation, and a contact validation demo. The form does **not** send or store messages.
- URL shortener with optional custom slugs and expiry, anonymous creation, click statistics, and browser-local recent links.
- GitHub Insights dashboard for public accounts with language, repository, and sampled commit visualizations.

## Stack

Next.js App Router renders public pages on the server and hosts API routes. TypeScript provides strict types, Tailwind CSS and custom properties provide styling, Zod validates input, Drizzle and libSQL support SQLite locally and Turso remotely, and Recharts renders charts. Vitest and Testing Library cover validation, routes, transformations, and components.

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
| `NEXT_PUBLIC_SITE_URL` | Public origin used for metadata, sitemap, and short links; defaults to `http://localhost:3000`. Set it to the real HTTPS origin in production. |
| `DATABASE_URL` | libSQL connection URL. Defaults to `file:local.db` for local development. |
| `DATABASE_AUTH_TOKEN` | Authentication token for a remote libSQL/Turso database, if required. |
| `GITHUB_TOKEN` | Optional server-only GitHub token to increase API rate limits. |

`npm run db:generate` creates a migration after schema changes; `npm run db:migrate` applies migrations and `npm run db:seed` adds sample data. `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` run the checks. `npm start` starts the production build.

## Architecture and data flows

- Shortener: the browser validates input and posts to `/api/links`; the server validates again and writes to libSQL. `/s/[slug]` checks expiry and destination, then redirects and records a click after the response. `/api/links/[slug]/stats` aggregates stored clicks. Recent links are kept in the user's browser, not synchronized across devices.
- GitHub Insights: the browser requests `/api/github-insights?user=...`; the server validates the username, calls the GitHub REST API with one-hour fetch revalidation, and transforms results for the dashboard. It samples up to 20 recently updated public repositories and 100 matching commits per repository on the default branch, so charts and streaks are not complete contribution history. Times are UTC; forks and duplicate commits may affect counts.

## Deployment

Import this repository into Vercel and use the default Next.js build settings. Create a persistent libSQL/Turso database, configure `DATABASE_URL`, `DATABASE_AUTH_TOKEN`, and `NEXT_PUBLIC_SITE_URL` in the Vercel project, then run `npm run db:migrate` against that database before using the shortener. Optionally add `GITHUB_TOKEN`. Local SQLite files are ephemeral on serverless deployments and are not a production database. No Vercel connection or deployment is included.

Replace the CV placeholder and add verified contact details before publishing. The LinkedIn and email entries are placeholders.

## Security and privacy

Short links intentionally redirect to external HTTP(S) destinations. The application does not fetch destination URLs server-side. Do not treat arbitrary short links as trusted. Click records include a timestamp, referrer hostname, user agent, and optional country; configure a retention policy and privacy notice before public deployment. The in-memory rate limit is a best-effort per-instance demonstration, not production abuse protection. Use a trusted proxy that sanitizes `x-forwarded-for` and a shared rate limiter before public deployment.

GitHub OAuth and link ownership are not configured. Anonymous creation remains available; there is no account dashboard or deletion endpoint. To add them, register a GitHub OAuth app with the deployed origin and an appropriate callback URL, store its client ID, client secret, and a session secret in server-only environment variables, and implement secure sessions, ownership enforcement, and authorization tests. No credentials are included here.

The development-only `drizzle-kit` dependency currently brings in an esbuild advisory (GHSA-67mh-4wv8-2f99); `npm audit --omit=dev` reports no production vulnerabilities. Avoid exposing development servers to untrusted networks and update the tooling when a compatible fix is available.

## Roadmap

- Add a real contact delivery service and verified personal details.
- Add persistent shared rate limiting and an abuse reporting/retention policy.
- Consider GitHub OAuth and private link management.
- Expand GitHub pagination and add a deployed demo and screenshots.

## Contributing

Create a focused branch, make the change, run the checks above, and open a pull request describing the change and its verification. Do not include secrets or personal data in fixtures.

## License

MIT. See [LICENSE](LICENSE).
