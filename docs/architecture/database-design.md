# Database Design

Target production design:

- PostgreSQL as the system of record
- Prisma as the schema/type layer
- enum-backed workflow states
- separate history tables for auditable transitions
- explicit many-to-many joins where membership matters

Current repo note:

- The database model is ahead of the runtime implementation on purpose.
- That is a feature, not a bug, for learning.

Why this is senior-shaped:

- reporting and operational traceability were modeled into the schema early
- invoices, proposals, projects, and deliverables each carry their own status-history model

Status check (2026-10-06): the schema is real and readable (`prisma/schema.prisma`, 667 lines, 18 enums, 27 models), but it has **never been migrated or queried by the app**. There is no `prisma/migrations` directory (referenced at `prisma.config.ts:32`), and the only importer of the Prisma client is `prisma/seed.ts:23`. Everything below is therefore a design review of a schema on paper — which is exactly the right time to find these problems, because each one is cheap to fix before the first migration and expensive after.

## Schema map (line ranges)

| Area | Models | Lines |
| --- | --- | --- |
| Identity | `User`, `Session` | 146-180 |
| Clients | `Client`, `ClientUserAccess`, `ClientContact`, `ClientNote`, `ClientStatusHistory` | 182-264 |
| Proposals | `Proposal`, `ProposalRevision`, `ProposalStatusHistory` | 266-331 |
| Delivery | `Project`, `ProjectMember`, `ProjectStatusHistory`, `Milestone`, `Task` | 333-427 |
| Time | `TimeEntry`, `TimeEntryHistory` | 429-467 |
| Billing | `Invoice`, `InvoiceLineItem`, `InvoiceStatusHistory` | 469-529 |
| Deliverables | `Deliverable`, `DeliverableHistory` | 531-567 |
| Comms and files | `Communication`, `FileAsset` | 569-619 |
| Cross-cutting | `AuditLog`, `BackgroundJob`, `NotificationLog` | 621-667 |

Patterns that are genuinely good and worth copying:

- **Money as integer cents** everywhere (`subtotalInCents`, `totalInCents`, `balanceInCents`, …), never floats.
- **Composite indexes that match the obvious queries**: `Invoice @@index([dueDate, status])` (`:501`) is exactly what an overdue sweep needs; `BackgroundJob @@index([status, scheduledFor])` (`:649`) is what a job poller needs; history tables index `(parentId, createdAt)` for timeline reads (e.g. `:263`, `:330`).
- **Membership as explicit join tables with uniqueness**: `ClientUserAccess @@unique([clientId, userId])` (`:222`), `ProjectMember @@unique([projectId, userId])` (`:374`).
- **History rows carry `fromStatus` nullable and `toStatus` required**, so the first row ("created as X") is representable.

## Findings (verify each by opening the cited line)

### S1 — Deleting a client erases its financial records

`Invoice.client` is `onDelete: Cascade` (`:491`), as are `Proposal.client` (`:291`), `Project.client` (`:349`) and `Communication.client` (`:584`). Line items (`:513`) and invoice status history (`:526`) cascade from the invoice. One `DELETE FROM "Client"` removes every invoice ever issued to that customer, plus the history tables meant to prove what happened. For accounting data the usual rule is: archive, never delete — and the schema already has `Client.archivedAt` (`:195`) and `ClientStatus.ARCHIVED` (`:19`) for that. Fix: change these to `Restrict` so the database refuses the delete, and use archiving.

### S2 — Deleting an invoice silently un-bills time

`TimeEntry.invoice` is `onDelete: SetNull` (`:448`). Deleting (rather than voiding) an invoice leaves its time entries with `invoiceId = null` but `status = INVOICED`. Those minutes are then neither billable again (status says invoiced) nor traceable to an invoice. The schema has `InvoiceStatus.VOID` (`:73`) and `voidedAt` (`:484`) — the intended path — but nothing enforces it.

### S3 — Deleting a user can delete their logged time

`TimeEntry.user` is `onDelete: Cascade` (`:446`). Other required user relations — `Project.owner` (`:350`), `ClientNote.createdBy` (`:248`), `Communication.createdBy` (`:588`), `FileAsset.uploadedBy` (`:609`) — declare no `onDelete`, which in Prisma means the default for a required relation (restrict). So a user who owns nothing but has logged time can be deleted, and every one of their entries — including `INVOICED` ones — disappears. Use `isActive` (`:152`) for offboarding instead.

### S4 — "Who did it" columns are not foreign keys

Every history table stores `changedById String` with **no relation** to `User`: `ClientStatusHistory` (`:258`), `ProposalStatusHistory` (`:325`), `ProjectStatusHistory` (`:382`), `TimeEntryHistory` (`:461`), `InvoiceStatusHistory` (`:523`), `DeliverableHistory` (`:561`). Same for `Proposal.createdById/updatedById` (`:287-288`), `ProposalRevision.createdById` (`:313`), `Invoice.createdById/updatedById` (`:487-488`) and `AuditLog.actorId` (`:626`). Nothing stops a typo'd or deleted id. For `AuditLog` this may be deliberate (an audit row should outlive the user), but it is not documented; for the others it is most likely an omission. Decide per table and write the decision down.

### S5 — Revision numbers can collide

`ProposalRevision` has `@@index([proposalId, revisionNumber])` (`:317`) — an index, not `@@unique`. Two concurrent "save revision" requests that both read `revisionNumber = 2` and write `3` will both succeed. `Proposal.revisionNumber` (`:279`) is a separate counter with no link to the revision rows. Fix: `@@unique([proposalId, revisionNumber])` and increment inside a transaction.

### S6 — Totals are unconstrained

`Invoice` stores `subtotalInCents`, `taxInCents`, `discountInCents`, `totalInCents` and `balanceInCents` (`:476-480`) with no check that `total = subtotal - discount + tax` or that `0 <= balance <= total`; `InvoiceLineItem.lineTotalInCents` (`:511`) is not tied to `quantity * unitPriceInCents` (`:509-510`). The dashboard's "paid" figure trusts `totalInCents` of `PAID` invoices (`src/modules/dashboard/service.ts:12-14`), so an inconsistent row produces a wrong revenue number with no error. Also note Prisma `Int` maps to PostgreSQL `integer` (32-bit): the ceiling is 2,147,483,647 cents (about $21.4M) per field — fine for a freelancer, worth knowing.

### S7 — Inconsistent visibility defaults

`Communication.internalOnly` defaults to `true` (`:581`) — safe: new notes are hidden from clients unless someone opts in. `Deliverable.clientVisible` defaults to `true` (`:541`) — unsafe: a new deliverable is visible to clients unless someone opts out. Pick one convention (safe-by-default) and apply it to both.

### S8 — Two sources of truth for "archived"

`Client.status` can be `ARCHIVED` (`:19`, `:186`) and `Client.archivedAt` (`:195`) can be set independently. Nothing keeps them in sync. Either derive one from the other or document which wins.

### S9 — Jobs and notifications have no idempotency key

`BackgroundJob` (`:634-650`) has `attempts` and `lastError` but no unique key on `(type, relatedEntityType, relatedEntityId, scheduledFor)` or similar, and no lock columns (`lockedAt`/`lockedBy`). `NotificationLog` (`:652-667`) has no unique constraint either. A retried "invoice issued" job can enqueue and send twice. This is a design note rather than a live bug — there is no job runner yet (README, "Not Finished Yet").

### S10 — Redundant index

`Session.token` is already `@unique` (`:171`), which creates a unique index; `@@index([token, expiresAt])` (`:179`) duplicates its leading column. Harmless on a tiny table; delete it or document why it exists.

## The seed script (`prisma/seed.ts`)

- **Destructive and non-transactional.** `:28-54` runs 27 `deleteMany()` calls one after another (children before parents), with no `$transaction`. A failure half-way leaves a partially wiped database. Never point `DATABASE_URL` at anything you care about when running `npm run prisma:seed`.
- **Hashes correctly.** `hash("Password123!", 10)` (`:26`) — the runtime should copy this (see `auth-permissions.md`, F3).
- **One mis-linked row.** The `invoice-issued` notification (`:490-499`) is attached to `jobId: reminderJob.id`, which is the `DELIVERABLE_REMINDER` job created at `:474-486`. Harmless seed data, but if you write a test that joins notifications to jobs, it will look wrong.
- **Divergence from the demo store.** The seed's line item is "Manual adjustment for additional review cycle" (`:335`); the demo store says "Additional review cycle" (`src/lib/demo/state.ts:304`). Seed timestamps differ slightly too (deliverable due in 9 days at `seed.ts:399` vs 8 in `state.ts:258`). The two datasets are siblings, not copies.
- **Prisma 7 adapter.** `src/lib/db/prisma.ts:7-12` itself says the PostgreSQL adapter (`pg` + `@prisma/adapter-pg`) still has to be wired. Neither package is in `package.json`, so treat the seed as not runnable as-is. (Not executed in this docs pass.)

## Exercises

- **Goal:** find every cascading delete that touches money. **Check:** your list includes `schema.prisma:491`, `:513`, `:526` (invoice chain) and `:446` (time entries), and you can say what `:448` does instead.
- **Goal:** design the `Restrict` change for S1. **Check:** you can name which seed `deleteMany` order (`seed.ts:28-54`) still works afterwards (it deletes invoices before clients, so yes).
- **Goal:** write the uniqueness rule for S5. **Check:** one line, `@@unique([proposalId, revisionNumber])`, and a sentence on why the read-then-write increment still needs a transaction or retry.
