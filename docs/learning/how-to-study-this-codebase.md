# How To Study This Codebase

Recommended reading pass:

1. [README.md](../../README.md)
2. [docs/architecture/major-decisions.md](../architecture/major-decisions.md)
3. [prisma/schema.prisma](../../prisma/schema.prisma)
4. [src/lib/auth/session.ts](../../src/lib/auth/session.ts)
5. [src/lib/auth/permissions.ts](../../src/lib/auth/permissions.ts)
6. [src/lib/demo/state.ts](../../src/lib/demo/state.ts)
7. [src/modules/dashboard/service.ts](../../src/modules/dashboard/service.ts)
8. [src/app/api/dashboard/overview/route.ts](../../src/app/api/dashboard/overview/route.ts)
9. tests

What juniors often do wrong:

- focus on pages before data flow
- ignore auth and permissions
- treat schema work as “later”

What stronger engineers do:

- trace one request completely
- compare current implementation vs target architecture
- ask where the code would be painful to extend in six months
- check what the code *says about itself* (badges, comments, docs) against what it *does*

## Guided reading: the three questions this repo answers

Read with one question at a time; each has a short answer you can verify.

**Q1. Who is the caller?** Start at `src/lib/auth/session.ts`. The answer is "whoever the cookie says" — `getCurrentSession` decodes the cookie (`:81`) and trusts `payload.userId` (`:87`). There is no signature to check and nothing stored server-side. Then read `src/app/(app)/layout.tsx:11-15` (pages) and `src/app/api/dashboard/overview/route.ts:8` (API) to see the two places that ask the question.

**Q2. What may the caller do?** Read `src/lib/auth/permissions.ts:24-80`. The answer is a static role → permission list. Note what is *not* there: no record-level rule ("this client's invoices"), no ownership rule ("time entries I logged"). Then search for `assertPermission(`: one call site.

**Q3. What data does the caller get?** Read `src/modules/dashboard/service.ts`. The answer is "everything" — `getOverview()` has no parameters (`:6`). This is the gap between Q2 and Q3: the role table says `CLIENT` is read-only, but nothing says *read-only of what*.

When you can answer all three in one sentence each, you understand the security model better than the header badges do (`src/components/layout/app-shell.tsx:33-35`).

## Exercise ladder (Goal + Check)

Levels go from reading to designing. "Run" means the check was executed during the 2026-10-06 docs pass with a dependency-free `node --test` scratch file (copied logic or a reference solution); "Read" means it is answered by reading code; "Needs install" means it requires `npm install` and was not run.

### Level 1 — Read the permission table

- **Goal:** know the role matrix cold.
- **Check (Run):** `ADMIN` has 17 permissions, `TEAM_MEMBER` 15, `CLIENT` 7; `TEAM_MEMBER` lacks exactly `invoices.write` and `jobs.read`; every `CLIENT` permission ends in `.read` and `time.read` is not among them. Source: `src/lib/auth/permissions.ts:24-70`. Result: pass.

### Level 2 — Trace the login

- **Goal:** follow a login from button to cookie.
- **Check (Read):** list, in order, the files and lines a successful admin login touches: `src/app/login/page.tsx:44-48` → `:32-34` → `src/features/shared/api-client.ts:31-32`, `:7-25` → `src/app/api/auth/login/route.ts:12-16` → `src/lib/api/route-helpers.ts:5-11` → `src/modules/auth/service.ts:6-18` → `src/modules/auth/repository.ts:4-8` → `src/lib/auth/session.ts:35-59` → back to `login/page.tsx:35-38`. Compare with Trace 1 in `docs/architecture/auth-permissions.md`.

### Level 3 — Forge a session (on paper)

- **Goal:** understand why an unsigned cookie is not authentication.
- **Check (Run):** `Buffer.from('{"userId":"user_admin"}').toString("base64url")` equals `eyJ1c2VySWQiOiJ1c2VyX2FkbWluIn0`, and feeding that value through the copied `decodeSession` + user lookup returns the `ADMIN` session. Result: pass. Explain which single line would have to change for this to fail (`session.ts:23-25` and its counterpart `:27-33`, plus a server-side check).

### Level 4 — Predict the dashboard

- **Goal:** compute the dashboard numbers by hand from `src/lib/demo/state.ts`.
- **Check (Run):** leads 1, active clients 1, active projects 1, overdue 0, sent 1, accepted 0, paid 240000, outstanding 420000, billable 300, non-billable 90 — and the UI shows non-billable as `2h`, not `1.5h` (`dashboard-overview-panel.tsx:116`). Result: pass. Bonus: explain why `overdueInvoices` can never be non-zero in learning mode (no code sets `InvoiceStatus.OVERDUE`; `service.ts:11` checks status only).

### Level 5 — Design per-client scoping

- **Goal:** change `getOverview` so a `CLIENT` sees only their clients' data.
- **Check (Run, reference solution):** for `user_client` (linked to `client_northstar` via `state.ts:179`) your function returns leads 0, active clients 1, active projects 1, paid 0, outstanding 420000, sent 0; for `user_admin` it returns the Level 4 numbers. A reference implementation produced exactly these values. Then say which existing test you must update (`tests/integration/dashboard-overview.test.ts` — it should become an admin-scoped test plus a new client-scoped one).

### Level 6 — Design an invoice transition guard

- **Goal:** write `canTransition(from, to)` for `InvoiceStatus` (`prisma/schema.prisma:68-74`).
- **Check (Run, reference solution):** it rejects `DRAFT → PAID` (the transition recorded for `invoice_41`, `state.ts:315-323`), allows `DRAFT → ISSUED`, `ISSUED → OVERDUE`, `OVERDUE → PAID`, and treats `PAID` and `VOID` as terminal. A reference table passed all five assertions. Then derive "overdue" from data instead of status: `status === ISSUED && dueDate < now`; with the seed, `invoice_42` (due in 7 days) is not overdue — also checked.

### Level 7 — Run the real suite (needs install)

- **Goal:** confirm the six Vitest tests pass on your machine.
- **Check (Needs install):** `npm install`, `npm run prisma:generate` (the tests import Prisma enums), then `npm test` reports 3 files / 6 tests passing. Not run in the docs pass.
