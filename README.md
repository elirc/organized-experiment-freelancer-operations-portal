# Freelancer Operations Portal

Production-style learning project for backend-heavy product engineering with:

- Next.js App Router
- React + TypeScript
- Tailwind
- React Query
- Prisma schema targeting PostgreSQL
- Zod-style boundary thinking and explicit RBAC

> **Read this first (verified 2026-10-06 against the code).** The app is a learning-mode shell, not a secure product. Only three route handlers exist (`/api/auth/login`, `/api/auth/logout`, `/api/dashboard/overview`). The session cookie is an **unsigned** base64url JSON blob `{"userId": ...}` (`src/lib/auth/session.ts:23-25`), so anyone can hand-craft a cookie for `user_admin`. Passwords are compared as plaintext against the in-memory store (`src/modules/auth/service.ts:13`). The `CLIENT` role sees the same firm-wide dashboard totals as an admin (`src/modules/dashboard/service.ts:6-28` never filters by client). See `docs/architecture/auth-permissions.md` for the full trace and evidence.

## Current State

This repo is intentionally in a **learning-mode runtime**:

- The shipped app runtime uses the in-memory demo store in `src/lib/demo/state.ts`
- The production database target is modeled in `prisma/schema.prisma`
- The Prisma singleton is left in place as the future integration point for a real PostgreSQL runtime

Why:

- the codebase stays usable offline
- the architecture remains reviewable
- the domain model, docs, and build all continue to teach production patterns

## Shipped Today

- Protected app shell and login screen (the `(app)` route group redirects to `/login` when `getCurrentSession()` returns null — `src/app/(app)/layout.tsx:11-15`)
- Session handling and a role-to-permission table. Caveats: the cookie is not signed, has no expiry, and has no server-side record (the Prisma `Session` model at `prisma/schema.prisma:169-180` is never used at runtime); the permission table is enforced in exactly one place, `src/app/api/dashboard/overview/route.ts:9`
- Dashboard API and dashboard screen
- Demo operational data for clients, proposals, projects, invoices, time, deliverables, and communications
- Prisma domain schema and seed script as the production target
- Initial unit/integration-style tests (three files, six `it` blocks; the "integration" test calls the service directly against the in-memory store — no HTTP, no database)
- Architecture, learning, and AI workflow docs

## What Runs Where (verified)

| Concern | File | What it actually does |
| --- | --- | --- |
| Login HTTP boundary | `src/app/api/auth/login/route.ts:7-19` | Zod schema (`z.email()`, password `min(8)`), then `authService.login`, then returns the session object as JSON |
| Credential check | `src/modules/auth/service.ts:6-18` | Looks up the user by lower-cased email, compares `user.password !== password` in plaintext |
| User store | `src/lib/demo/state.ts:161-186` | Three hard-coded users, all with password `Password123!` |
| Session cookie | `src/lib/auth/session.ts:35-59` | Writes `portal_session` = base64url(JSON `{userId}`), `httpOnly`, `sameSite: "lax"`, `secure` only in production, no `maxAge`/`expires` |
| Page protection | `src/app/(app)/layout.tsx:11-15` | Redirects to `/login` if the cookie is missing or names an unknown user; no role check |
| API protection | `src/app/api/dashboard/overview/route.ts:8-9` | `requireSession()` then `assertPermission(role, "dashboard.read")` — every role has that permission |
| Dashboard numbers | `src/modules/dashboard/service.ts:6-50` | Array filters/reduces over the global demo store |
| Prisma client | `src/lib/db/prisma.ts:13-21` | Constructed but imported only by `prisma/seed.ts`; nothing under `src/app` or `src/modules` uses it |

There is no `middleware.ts` / `proxy.ts`, no `src/modules/*/repository.ts` other than `auth`, and no `prisma/migrations` directory (the path is referenced at `prisma.config.ts:32` but does not exist yet).

## Not Finished Yet

- CRUD pages and REST routes for each domain module beyond dashboard/auth
- Real Prisma-backed repository implementations
- Upload route, job runner, and notification processing
- Stronger table/detail workflows for the internal ops views

## Key Paths

- `src/app/(app)` protected pages
- `src/app/api` route handlers
- `src/lib/auth` auth/session/permissions
- `src/lib/demo/state.ts` current runtime data source
- `src/modules` backend service layer
- `prisma/schema.prisma` production data model
- `docs/learning/next-session-handoff.md` fastest continuation notes

## Commands

```bash
npm run lint
npm run build
npm test
```

These are the scripts defined in `package.json:5-15` (plus `dev`, `start`, `test:watch`, `prisma:generate`, `prisma:migrate`, `prisma:seed`). The 2026-10-06 docs pass did **not** run them: `node_modules` is not committed and nothing was installed. The pure logic behind the docs' claims was instead re-checked with dependency-free scratch tests (`node --test`, 12/12 passing); see `docs/architecture/testing-strategy.md` for exactly what was checked.

Demo accounts (from `src/lib/demo/state.ts:161-186`, also hard-coded into the client bundle at `src/app/login/page.tsx:20-24`):

| Email | Role | Password |
| --- | --- | --- |
| `admin@opsportal.dev` | `ADMIN` | `Password123!` |
| `ops@opsportal.dev` | `TEAM_MEMBER` | `Password123!` |
| `client@northstar.dev` | `CLIENT` | `Password123!` |

Production database work later:

1. add the Prisma PostgreSQL adapter packages
2. wire the adapter in `src/lib/db/prisma.ts`
3. migrate service modules from demo-store access to repository-backed Prisma access

Before any of that is exposed beyond localhost, fix the session first (sign or store the token, add expiry, hash passwords with the `bcryptjs` dependency that `prisma/seed.ts:1,26` already uses). The order and reasoning are in `docs/learning/next-session-handoff.md`.

## Documentation Map

- `docs/architecture/` — what the system is and what it claims; each file now separates "verified in code" from "target design"
- `docs/learning/` — reading order, Goal/**Check** exercise ladders, review guide, debugging scenarios
- `docs/ai-workflows/` — how to drive AI on this repo, with checklists derived from the gaps found here
