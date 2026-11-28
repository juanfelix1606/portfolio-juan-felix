# Project instructions

Personal portfolio website for Juan Felix, a fullstack developer based in Indonesia.

## Stack

- Next.js (App Router) + TypeScript (strict mode) + Tailwind CSS
- Zod for validation, Vitest + Testing Library for tests
- Drizzle ORM + SQLite/Turso (or Supabase) for the database
- Recharts for data visualization
- Deploy target: Vercel

## Conventions

- Use Server Components by default; add "use client" only when needed
- Components in `src/components`, one component per file, PascalCase
- Utilities in `src/lib`, types in `src/types`
- No `any`; prefer explicit types and Zod inference
- Accessible by default: semantic HTML, alt text, visible focus states, aria labels where needed
- Mobile-first responsive design, dark mode via Tailwind `dark:` class
- Small, focused functions; add brief comments only where logic is non-obvious
- Write tests for all API routes and non-trivial utilities
- Commit messages follow Conventional Commits (feat:, fix:, chore:, docs:, test:)
