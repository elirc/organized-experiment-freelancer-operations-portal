# Future Risks

Top current risks:

- the demo store could accidentally become permanent runtime infrastructure
- missing repository modules may tempt future logic into route handlers or services (correction: there are no *empty* repository modules — the dashboard simply has none, and its service reads `getDemoState()` directly at `src/modules/dashboard/service.ts:7`)
- client-role record scoping is not finished — and today's absence already leaks firm-wide totals to the `CLIENT` role (see R2)
- module CRUD pages beyond dashboard are still placeholder routes (all seven, `src/app/(app)/*/page.tsx`)
- Prisma production wiring is not complete (no adapter package, no migrations directory)

What to watch next:

- do not mix demo-store mutation logic into React components
- keep future Prisma migration slice-by-slice, not big-bang
- add transition helpers before invoice/proposal logic sprawls

## Ranked risk register (verified 2026-10-06)

Ranked by "damage if this ships unchanged" × "how likely a future slice copies the pattern".

| # | Risk | Evidence | Why it ranks here | Cheapest mitigation |
| --- | --- | --- | --- | --- |
| R1 | Forgeable, non-expiring session cookie | `src/lib/auth/session.ts:23-25`, `:37-42`, `:61-71` | Total auth bypass the moment the app is reachable by anyone else | Random token stored server-side (the `Session` model at `prisma/schema.prisma:169-180` already describes it) |
| R2 | Services have no caller identity, so `CLIENT` sees all data | `src/modules/dashboard/service.ts:6` (`getOverview()` takes no arguments) | Every new module will copy the dashboard's signature | Change the signature to take the session *before* the clients slice |
| R3 | Plaintext passwords at runtime | `src/modules/auth/service.ts:13`, `src/lib/demo/state.ts:167,175,183` | Habit-forming; easy to carry into a Prisma repository | Use `bcryptjs` as `prisma/seed.ts:26` does |
| R4 | Cascading deletes on financial records | `prisma/schema.prisma:446`, `:491`, `:513`, `:526` | Irreversible data loss once a real database exists | `onDelete: Restrict` + archive flows, before the first migration |
| R5 | Validation errors become 500s | `src/lib/api/route-helpers.ts:10`, `src/lib/api/responses.ts:22-29` | Every future `POST`/`PATCH` route will reuse `parseJsonBody` | Map `ZodError` → 400 in one place |
| R6 | No transition guards | no transition helper exists; `invoice_41` goes `DRAFT → PAID` (`src/lib/demo/state.ts:315-323`) | Invoice/proposal/time workflows are the core of the product | A pure `assertTransition(from, to)` per workflow, tested with `node --test`-style unit tests |
| R7 | UI claims that the code doesn't back | header badges `src/components/layout/app-shell.tsx:33-35`; coaching card `dashboard-overview-panel.tsx:77-79` | Teaches learners the wrong mental model of their own system | Reword or remove until true |
| R8 | Global, process-wide demo state | `src/lib/demo/state.ts:438-448` | Concurrency and multi-instance surprises once writes exist | Keep writes behind a repository interface so the store can be swapped |
| R9 | No idempotency on jobs/notifications | `prisma/schema.prisma:634-667` | Double-sent emails once a runner exists | Unique key per (job type, entity, schedule) |
| R10 | Unverified "passes" claims | `docs/learning/next-session-handoff.md` (lint/build/test) | Docs that assert green builds nobody re-ran erode trust in all docs | Re-run and date the result, or mark as unverified (done in this pass) |

## Risks that look scary but are fine for now

- **Credentials in the login page bundle** (`src/app/login/page.tsx:20-24`). They are demo-only and match the store; acceptable while the store is the only user source. Remove when real users exist.
- **No CSRF token.** `sameSite: "lax"` (`session.ts:40`) plus JSON bodies covers login/logout. Revisit when state-changing routes arrive.
- **Redundant `Session` index** (`schema.prisma:179`). Costless at this scale.

## Exercise

- **Goal:** rank your own list. **Check:** before reading the table above, write the top three risks you see from the code alone; compare. If you did not list R2, re-read `src/modules/dashboard/service.ts:6` and ask "how would this function know who is calling?"
