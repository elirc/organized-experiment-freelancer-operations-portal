# Domain Model

Implemented domain modeling lives in [prisma/schema.prisma](../../prisma/schema.prisma).

There are actually **two** domain models in this repo, and the difference between them is the most instructive thing in it:

1. the **target** model — Prisma models in `prisma/schema.prisma` (27 models), used only by `prisma/seed.ts`;
2. the **running** model — TypeScript types `DemoUser` … `DemoState` in `src/lib/demo/state.ts:14-146`, which reuse the Prisma *enums* (imported at `:1-12`) but not the Prisma *models*.

Core domains:

- Identity and access: `User`, `Session`, `ClientUserAccess`
- CRM/client ops: `Client`, `ClientContact`, `ClientNote`, `ClientStatusHistory`
- Proposals: `Proposal`, `ProposalRevision`, `ProposalStatusHistory`
- Project delivery: `Project`, `ProjectMember`, `ProjectStatusHistory`, `Milestone`, `Task`
- Time tracking: `TimeEntry`, `TimeEntryHistory`
- Billing: `Invoice`, `InvoiceLineItem`, `InvoiceStatusHistory`
- Deliverables: `Deliverable`, `DeliverableHistory`
- Communications: `Communication`
- Files: `FileAsset`
- Async workflows: `BackgroundJob`, `NotificationLog`
- Cross-cutting audit: `AuditLog`

Senior-engineer takeaway:

- The schema is intentionally richer than the current runtime because good domain modeling should lead the product, not trail the current demo implementation.
- The cost of that choice is drift: every field that exists in one model but not the other is a migration decision someone has to make later. The table below lists them so that decision is explicit.

## Target vs running model, entity by entity

| Entity | Prisma (target) | Demo store (running) | Why the difference matters |
| --- | --- | --- | --- |
| User | `passwordHash` (`schema.prisma:150`), `isActive` (`:152`), client access via `ClientUserAccess` rows (`:214-224`) | `password` in plaintext (`state.ts:27`), `clientIds: string[]` (`:23`) | Runtime auth compares plaintext; `clientIds` is the only data that could scope a `CLIENT`, and nothing reads it |
| Client | `slug @unique` (`:185`), `relationshipOwnerId` (`:196`), contacts/notes/history as child tables | `ownerId` (`state.ts:35`), `primaryContact` string (`:36`), `notes: string[]` (`:42`), `history` embedded (`:43`) | Embedded arrays have no author or timestamp per note; the schema's `ClientNote` has both (`:241-251`) |
| Proposal | subtotal/discount/total, `currency`, lifecycle timestamps `sentAt`…`expiredAt` (`:276-285`), revision rows | `totalInCents` only (`state.ts:54`), `revisionNumber` (`:50`) with no revision rows | Demo cannot express a discount or a revision history; the seed can (`seed.ts:271-290`) |
| Project | `code @unique` (`:338`), tasks/milestones as rows, `healthSummary` (`:342`) | `activeTaskCount: number` (`state.ts:61`), `progressSummary` (`:68`) | A stored count drifts from reality once tasks exist; the schema derives it from `Task` rows |
| TimeEntry | `taskId`, `approvedById`, `approvedAt` (`:432-441`) | none of these (`state.ts:75-85`) | Approval workflow is not representable in the running model |
| Invoice | separate `internalNotes` and `clientNotes` (`:485-486`); line items with `type`, `quantity`, `unitPriceInCents` (`:504-516`) | one `notes` string (`state.ts:95`); line items `{ description, totalInCents }` (`:94`) | **Visibility hazard:** the demo collapses internal and client-facing notes into one field. When a client invoice view is built on the demo store, there is no way to tell which text is safe to show |
| Deliverable | `clientVisible` (`:541`), `description`, `completionNotes` | no visibility flag (`state.ts:102-112`) | Same hazard as above for deliverables |
| Communication | `internalOnly @default(true)` (`:581`) | `internalOnly: boolean` (`state.ts:118`) | Matches — the one entity whose visibility rule survived into the running model |
| Background job | `type: JobType`, `status: JobStatus` (`PENDING`/`PROCESSING`/`COMPLETED`/`FAILED`, `:117-122`), `payload Json` | `status: "pending" \| "completed"` lowercase string union (`state.ts:132`), free-text `summary` | Different spelling *and* different state set — a migration cannot map `"pending"` with a type cast |
| Dates | `DateTime` | ISO strings computed at first access (`state.ts:148-158`) | Sorting and comparison semantics change when moving to real dates |

## Workflow states as modeled

Each workflow has an enum and (in the target) a history table, but **no transition rules exist anywhere in code** — there is no `canTransition`, no state-machine table, no guard. The relevant enums:

- `ClientStatus`: `LEAD → ACTIVE → INACTIVE → ARCHIVED` (`schema.prisma:15-20`)
- `ProposalStatus`: `DRAFT, SENT, VIEWED, ACCEPTED, REJECTED, EXPIRED` (`:22-29`)
- `ProjectStatus`: `PLANNED, ACTIVE, BLOCKED, COMPLETED, CANCELLED` (`:31-37`)
- `TimeEntryStatus`: `DRAFT, SUBMITTED, APPROVED, REJECTED, INVOICED` (`:60-66`)
- `InvoiceStatus`: `DRAFT, ISSUED, PAID, OVERDUE, VOID` (`:68-74`)
- `DeliverableStatus`: seven states including `READY_FOR_CLIENT` and `APPROVED` (`:91-99`)

Evidence that guards are needed: the demo store's own data already contains a transition most finance teams would reject. `invoice_41` goes `DRAFT → PAID` directly, skipping `ISSUED` (`src/lib/demo/state.ts:315-323`), while `issuedAt` is still set (`:326`). Nothing complains, because nothing checks.

A second subtlety: `Proposal` stores lifecycle timestamps (`sentAt`, `viewedAt`, `acceptedAt`, `rejectedAt`, `expiredAt`, `:281-285`) **and** a `ProposalStatusHistory` table (`:320-331`). That is two records of the same event. Pick which one is authoritative and derive the other, or they will disagree after the first bug.

## Exercises

- **Goal:** write the invoice transition table. **Check:** your table rejects `DRAFT → PAID` (the `invoice_41` history), allows `ISSUED → OVERDUE`, and makes `VOID` and `PAID` terminal; then decide whether `OVERDUE → PAID` is allowed (it should be — late payments still happen).
- **Goal:** plan the `notes` split. **Check:** for each of the two demo invoices (`state.ts:306`, `:328`), you can say whether the text belongs in `internalNotes` or `clientNotes` — and you notice you are guessing, which is the point.
- **Goal:** map `DemoJob.status` to `JobStatus`. **Check:** you produce an explicit mapping function (`"pending" → PENDING`, `"completed" → COMPLETED`) and note that `PROCESSING`/`FAILED` have no demo equivalent.
