# Testing Strategy

Included now:

- unit tests for RBAC logic
- unit tests for auth repository lookup in learning mode
- integration-style test for dashboard service aggregation

Why these tests were chosen:

- permissions are a high-risk correctness boundary
- auth lookup is a foundational dependency
- dashboard aggregation is representative backend business logic

What production-grade testing would add:

- route-handler tests for HTTP status and error mapping
- workflow transition tests for proposals, invoices, and deliverables
- repository tests against a real PostgreSQL test database
- end-to-end tests for login and core CRUD flows
- security and authorization regression tests

## What the existing tests actually assert

Three files, six `it` blocks, run by Vitest with `environment: "node"` and `globals: true` (`vitest.config.ts:10-13`) and the `@` → `src` alias (`:5-9`).

| File | Assertions | What it protects | What it does not |
| --- | --- | --- | --- |
| `tests/unit/permissions.test.ts:6-17` | `ADMIN` has `invoices.write`; `CLIENT` lacks it; `TEAM_MEMBER` has `deliverables.write` but not `invoices.write` | Three cells of the 3 × 17 permission table | `assertPermission` (the function routes call), `jobs.read`, the `CLIENT` read set, unknown roles |
| `tests/unit/auth-repository.test.ts:4-15` | admin email resolves to `user_admin` / "Avery Stone"; unknown email → `null` | The lookup | Case-insensitivity (`repository.ts:6` lower-cases both sides — untested), the password check in `service.ts:13` |
| `tests/integration/dashboard-overview.test.ts:4-15` | eight numbers from `getOverview()` | The aggregation over seed data | `overdueInvoices` and `proposalConversion.accepted` (not asserted), the route, auth, scoping |

Two naming notes:

- The "integration" test is a unit test of a service over an in-memory array. It crosses no process, network or database boundary. Call it what it is so nobody assumes the route is covered.
- All three files transitively import `@prisma/client` for enums (`Role` in `permissions.test.ts:1`; the status enums via `src/lib/demo/state.ts:1-12`). Those enums come from the generated client, so `npm run prisma:generate` must have produced it before `npm test` can import them, even though no test touches a database.

**Run status in this docs pass:** `npm test` was **not** run — dependencies are not installed in this checkout and the pass did not install anything. The previous claim in `docs/learning/next-session-handoff.md` that tests pass is therefore not re-verified.

## Dependency-free checks that were run (2026-10-06)

To verify the claims made in these docs without installing anything, the pure logic was copied out of the source into a scratch `.mjs` file and run with `node --test` on Node 22. **Result: 12 tests, 12 passed, 0 failed.** The scratch file is not committed; the list below is enough to rebuild it.

| # | What was checked | Source copied from | Outcome |
| --- | --- | --- | --- |
| 1 | A hand-built cookie `eyJ1c2VySWQiOiJ1c2VyX2FkbWluIn0` decodes to the `ADMIN` user | `src/lib/auth/session.ts:23-33`, `:73-102` | pass — cookie is forgeable |
| 2 | Garbage, unknown-user, `null` and empty cookies return `null` (no throw) | same | pass — failure handling is sound |
| 3 | Two logins for one user produce identical cookie values | `session.ts:23-25` | pass — no per-session randomness |
| 4 | Permission table sizes 17 / 15 / 7; `TEAM_MEMBER` lacks exactly `invoices.write`, `jobs.read`; `CLIENT` has only `*.read` and no `time.read` | `src/lib/auth/permissions.ts:24-74` | pass |
| 5 | `hasPermission` throws `TypeError` for an unknown role | `permissions.ts:72-74` | pass — throws rather than denies |
| 6 | Dashboard numbers over the seed rows equal the integration test's expectations, plus `overdueInvoices: 0`, `accepted: 0` | `src/modules/dashboard/service.ts:6-50`, seed rows from `src/lib/demo/state.ts` | pass |
| 7 | An `ISSUED` invoice 30 days past due is still not counted overdue | same | pass — overdue is status-only |
| 8 | Accepting the only proposal yields `{ accepted: 1, sent: 0 }` | same | pass — not a conversion rate |
| 9 | A `PAID` invoice with a non-zero balance still counts its full total as paid | same | pass |
| 10 | `formatCurrency(240000)` → `$2,400.00`; 90 minutes renders as `2h` | `src/lib/utils/format.ts:1-6`, `dashboard-overview-panel.tsx:116` | pass |
| 11 | Non-`AppError` errors map to 500; `AppError` keeps 400/401 | `src/lib/api/responses.ts:9-29` | pass — so `ZodError` → 500 |
| 12 | The `.env` loader keeps `=` inside values, strips double quotes, keeps single quotes, treats `export B=1` as key `"export B"`, and never overrides a real env var | `prisma.config.ts:4-25` | pass |

A second scratch file ran three **reference solutions** for the exercise ladder in `docs/learning/how-to-study-this-codebase.md` (Levels 5-6): a per-client scoped dashboard, an invoice transition table, and a derived "overdue" rule. **Result: 3 tests, 3 passed.** These confirm that the expected values written in the exercises are correct for the seed data; they are not repo code.

Limits of these checks: they test copies, not the files themselves, so they prove the *logic* behaves as documented, not that the TypeScript compiles. Real Zod and real Next.js were not executed.

## Next tests to write (in priority order)

Each one maps to a finding in `auth-permissions.md`, `data-flow.md` or `database-design.md`.

1. **Session cannot be forged** — after the session fix, a test that a cookie built from `{"userId":"user_admin"}` is rejected. Fails today; that is the point.
2. **`CLIENT` dashboard is scoped** — `getOverview(clientSession).revenueSnapshot.paidInCents === 0` over seed data (Northstar has no `PAID` invoice). Fails today.
3. **Route maps validation errors to 400** — call the login `POST` with `{ email: "x", password: "y" }`. Returns 500 today.
4. **Logout invalidates server-side** — only meaningful once sessions are stored.
5. **`assertPermission` throws `ForbiddenError` with status 403** — currently untested; it is the function routes actually call.
6. **Invoice transition guard rejects `DRAFT → PAID`** — once a guard exists; use `invoice_41` (`state.ts:315-323`) as the fixture.

## Exercise

- **Goal:** find the untested branch that matters most. **Check:** you pick `src/lib/api/responses.ts:22-29` (the 500 fallback) or `src/lib/auth/session.ts:87-91` (unknown user → `null`) and can explain which real request reaches it.
