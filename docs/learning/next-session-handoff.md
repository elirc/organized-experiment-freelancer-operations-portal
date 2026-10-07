# Next Session Handoff

Start here next time.

## Repo Status

- `npm run lint` — claimed passing on 2026-04-07; **not re-verified** on 2026-10-06 (no `node_modules` in this checkout; nothing installed)
- `npm run build` — same: claimed, not re-verified
- `npm test` — same: claimed, not re-verified. The logic under test was re-checked with dependency-free `node --test` scratch files (12/12 + 3/3 passed; see `docs/architecture/testing-strategy.md`)
- app runtime is in learning mode, backed by `src/lib/demo/state.ts`
- production database target is modeled in `prisma/schema.prisma` (never migrated: no `prisma/migrations` directory)

## What Is Actually Done

- app shell and login
- session + role table — **with known gaps**: unsigned, non-expiring cookie (`src/lib/auth/session.ts:23-25`, `:37-42`); plaintext password compare (`src/modules/auth/service.ts:13`); one route enforces a permission (`src/app/api/dashboard/overview/route.ts:9`)
- dashboard API + screen (firm-wide numbers for every role, including `CLIENT`)
- demo operational state for major entities
- architecture/learning/AI docs baseline
- initial tests

## What Is Not Done

- full CRUD routes and pages for clients, proposals, projects, time, invoices, deliverables, communications
- repository layer backed by Prisma
- file uploads
- jobs/notifications execution path
- richer record-level authorization

## Do First: Slice 0 — Session And Identity Hardening (small)

Added 2026-10-06. Every module built after this copies the auth and service shape, so fix the shape first. Each step is small and independently testable.

1. **Hash demo passwords.** Replace `password` with `passwordHash` in `DemoUser` (`src/lib/demo/state.ts:27`), generate hashes with `bcryptjs` (already a dependency; `prisma/seed.ts:26` shows the call), and use `compare` in `src/modules/auth/service.ts:13`.
   - **Check:** the auth repository test still passes; a new test asserts a wrong password returns the 401 `AppError`.
2. **Opaque, expiring session.** Generate a random token in `createSession`, store `{ token, userId, expiresAt }` (mirror `Session` in `prisma/schema.prisma:169-180`), set `maxAge` on the cookie, look the token up in `getCurrentSession`, delete it in `clearSession`. Also move the cookie write after the user lookup (`session.ts:37` vs `:44`).
   - **Check:** a cookie built from `{"userId":"user_admin"}` no longer authenticates; logging out and replaying the old cookie returns 401.
3. **Validation → 400.** Teach `errorResponse` (`src/lib/api/responses.ts:9-29`) about `ZodError`.
   - **Check:** `POST /api/auth/login` with a 3-character password returns 400 with issues in `error.details`.
4. **Identity into services.** Change `dashboardService.getOverview()` to `getOverview(session)` and scope by `clientIds` for `CLIENT`.
   - **Check:** for `user_client`, paid = 0, leads = 0, outstanding = 420000 (reference values verified in a scratch test; see Level 5 in `how-to-study-this-codebase.md`).
5. **Reword the header badges** in `src/components/layout/app-shell.tsx:33-35` to match what is true.

## Best Next Slice (after Slice 0)

Implement `clients` end to end.

Reason:

- it is the cleanest first CRUD slice
- it touches auth, filtering, service boundaries, and UI tables without invoice complexity
- it creates patterns the other modules can copy

Recommended order:

1. add `src/modules/clients` schemas/service/repository interface
2. add `/api/clients` GET/POST and `/api/clients/[clientId]` PATCH
3. replace the clients placeholder page with a searchable list and create form
4. add tests for client filtering and archive flow
5. update docs and PR slices

## Important Constraint

Do not rip out the demo store all at once.

Safer approach:

- keep repository interfaces
- implement one module with demo-backed repository first
- then add Prisma-backed repository behind the same service boundary

## Clients Slice: Details The Original Plan Left Implicit

Grounded in what the store and schema already contain:

- **Fields.** `DemoClient` (`src/lib/demo/state.ts:31-44`) has no `slug`, but `Client.slug` is `@unique` in the schema (`prisma/schema.prisma:185`). Decide now whether the demo repository generates slugs, or the Prisma migration will need a backfill.
- **Archive flow.** The schema has both `ClientStatus.ARCHIVED` (`:19`) and `archivedAt` (`:195`). Pick one source of truth; set both in the same service call if you keep both. Do **not** implement delete — `Invoice.client` cascades (`:491`).
- **History.** Status changes must append to `DemoClient.history` (`state.ts:43`) with `byUserId` from the session — which means the service needs the session (Slice 0, step 4).
- **Scoping.** `GET /api/clients` for a `CLIENT` returns only clients in `user.clientIds` (`state.ts:179` gives `user_client` exactly `client_northstar`).
- **Permissions.** Use `clients.read` / `clients.write` (`src/lib/auth/permissions.ts:7-8`). `CLIENT` has read, not write (`:44-52`).
- **IDs.** `createDemoId(prefix)` already exists for new rows (`state.ts:450-452`) and is currently unused.
- **Mutation and the global store.** Writes go into `global.__demoPortalState__` (`state.ts:438-448`): shared by all users, lost on restart, and not reset by hot reload. Mention this in the PR description so reviewers do not mistake it for persistence.

## Handoff Checklist For The Next Person

- [ ] Run `npm install`, `npm run prisma:generate`, then `npm run lint`, `npm run build`, `npm test`; replace the "not re-verified" lines above with dated results.
- [ ] Do Slice 0 before the clients slice.
- [ ] When you change any file cited in `docs/architecture/*.md`, update the line references.
