# Backend Concepts To Study

Study these next:

- domain modeling from a product workflow perspective
- service vs repository ownership
- explicit RBAC
- status transition design
- audit/history table design
- reporting aggregation logic
- demo-mode vs production-mode architecture compromises
- migrating from in-memory store to real database access safely

Below, each concept is explained **as it appears in this repo**, with the lines to read and a question that checks you understood it.

## 1. Domain modeling from a workflow perspective

**Where:** `prisma/schema.prisma`. Look at `Invoice` (`:469-502`): it has a `status`, timestamps for each lifecycle moment (`issuedAt`, `paidAt`, `voidedAt`, `:481-484`), and its own history table (`InvoiceStatusHistory`, `:518-529`). That is what "modeling the workflow" means here — the table describes not just what an invoice *is* but how it *moves*.
**Contrast:** the demo `DemoInvoice` (`src/lib/demo/state.ts:87-100`) keeps `status` and an embedded `history` array but drops `paidAt`/`voidedAt`.
**Check:** name the two places the schema records "this proposal was sent" (`Proposal.sentAt` at `:281` and a `ProposalStatusHistory` row) and say which you would treat as authoritative.

## 2. Service vs repository ownership

**Where:** `src/modules/auth/service.ts` and `src/modules/auth/repository.ts`. The repository answers "find this user" (`repository.ts:4-8`); the service decides what a failed lookup *means* — a 401 with a deliberately vague message (`service.ts:9-15`).
**Counter-example:** `src/modules/dashboard/service.ts:3,7` reads the store directly. There is no repository to swap when Prisma arrives, so the service itself must be rewritten.
**Check:** sketch `dashboardRepository` with the methods `getOverview` would need (counts by status, sums by status, sums of minutes by billable flag) and note that each one should take a client-id filter.

## 3. Explicit RBAC

**Where:** `src/lib/auth/permissions.ts`. Permissions are strings like `"invoices.write"` (`:5-22`); roles map to arrays of them (`:24-70`); `assertPermission` throws a `ForbiddenError` (403) (`:76-80`, `src/lib/api/errors.ts:18-22`).
**What "explicit" buys you:** a reviewer can read the whole policy on one screen; a test can enumerate it.
**What it does not buy you:** record-level rules. RBAC answers "can a CLIENT read invoices?" not "*which* invoices?" — the second question is unanswered in this code (see `docs/architecture/auth-permissions.md`, F4).
**Check:** what does `hasPermission` do for a role string that is not in the table? (It throws `TypeError` because `rolePermissions[role]` is `undefined`, `:73` — verified in a scratch test.)

## 4. Authentication vs session integrity

**Where:** `src/lib/auth/session.ts`. Authentication (password check) happens once in `authService.login`; after that, *every* request is authenticated by the cookie alone (`getCurrentSession`, `:73-102`). So the cookie's integrity is the real security boundary.
**This repo's lesson:** the schema models an opaque token with expiry (`Session`, `prisma/schema.prisma:169-180`), and the runtime replaced it with base64 of the user id (`session.ts:23-25`). Base64 is an encoding, not a protection.
**Check:** list three properties a session token needs that this cookie lacks (unforgeable, expiring, revocable) and the line that would provide each in the target schema (`token @unique` `:171`, `expiresAt` `:173`, row deletion).

## 5. Status transition design

**Where:** nowhere yet — which is the lesson. Every workflow has an enum (`schema.prisma:15-99`), none has a guard. The demo data already contains a questionable jump: `invoice_41` `DRAFT → PAID` (`state.ts:315-323`).
**Shape to aim for:** a pure function per workflow (`canTransition(from, to)`), a service method that calls it, updates `status`, sets the matching timestamp, and appends a history row — all in one transaction.
**Check:** Level 6 in `how-to-study-this-codebase.md`.

## 6. Audit/history table design

**Where:** six `*History` models plus `AuditLog` (`schema.prisma:621-632`). History tables are typed per entity (enum `fromStatus`/`toStatus`); `AuditLog` is generic (`entityType`, `entityId`, `action` strings, `metadata Json`).
**Trade-off visible here:** typed history gives you database-checked status values but cascades away with its parent (`onDelete: Cascade`, e.g. `:526`); the generic `AuditLog` has no foreign keys, so it survives deletes but cannot be checked.
**Check:** if a client is deleted, which audit evidence survives? (Only `AuditLog` rows — the client's `ClientStatusHistory` cascades at `:261`.)

## 7. Reporting aggregation logic

**Where:** `src/modules/dashboard/service.ts:8-28`. Ten passes over in-memory arrays. In SQL these would be `COUNT(*) ... GROUP BY status` and `SUM(...) WHERE status IN (...)` — the indexes `Client @@index([status])` (`:210`), `Invoice @@index([clientId, status])` (`:499`) and `TimeEntry @@index([userId, status])` (`:452`) anticipate that.
**Definitions matter more than code:** "overdue" (status-only), "conversion" (current counts), "paid" (sum of totals) — each is a business definition someone should sign off. See the table in `docs/architecture/data-flow.md`.
**Check:** rewrite "overdue" as a SQL `WHERE` clause using the `(dueDate, status)` index (`:501`): `status = 'ISSUED' AND "dueDate" < now()`.

## 8. Error mapping at the HTTP boundary

**Where:** `src/lib/api/errors.ts` and `responses.ts`. Domain code throws typed errors (`AppError` with a `statusCode`); one function converts them to HTTP (`errorResponse`, `responses.ts:9-29`). Unknown errors become a generic 500 without leaking internals — good.
**The gap:** third-party errors that *are* client mistakes (Zod validation) fall into the unknown bucket (`route-helpers.ts:10`).
**Check:** which status does a too-short password produce on `/api/auth/login`? (500 — verified with a copied `instanceof` branch.)

## 9. Demo-mode vs production-mode compromises

**Where:** `docs/architecture/major-decisions.md` (2026-04-07 entry) and `src/lib/db/prisma.ts:7-12`.
**The good compromise:** keeping the app runnable offline while the schema matures.
**The costly compromise:** simplifying *security properties* along with storage (plaintext passwords, unsigned cookie). Simplify storage freely; never simplify the properties a later migration will assume exist.
**Check:** name one simplification that is safe to carry until the Prisma migration (e.g. dates as ISO strings) and one that is not (plaintext passwords).

## 10. Migrating from an in-memory store safely

**Where:** `docs/learning/next-session-handoff.md` ("Important Constraint") and `src/lib/demo/state.ts:438-448`.
**The pattern:** define a repository interface per module; implement it first over the demo store, then over Prisma; switch per module. Services never import either implementation directly.
**Hidden coupling to watch:** tests currently assert on demo seed values (`tests/integration/dashboard-overview.test.ts:7-14`). When the dashboard moves to Prisma, those numbers must come from a test database seeded with the same rows — and `prisma/seed.ts` does **not** produce identical data. The seed creates only one invoice (`INV-2026-0042`, `seed.ts:308-356`) and only one project (`:179-225`); the demo store also has the paid Lighthouse invoice `invoice_41` and the Harbor project. Against a database seeded by `seed.ts`, the existing test's `paidInCents` expectation of 240000 (`dashboard-overview.test.ts:11`) would be 0.
**Check:** list which seed rows the dashboard test depends on (three clients, two projects, two invoices, three time entries, one proposal).
