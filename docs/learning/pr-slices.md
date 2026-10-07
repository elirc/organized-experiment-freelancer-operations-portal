# PR Slices

## Slice 1: Foundation And Docs

- Purpose: establish app shell, package structure, architecture docs, and decision log
- Files touched: root scaffold, docs, app layout, UI primitives
- Main risks: drifting into starter-template code or over-documenting before real code
- Reviewer focus: do the docs reflect actual structure
- Likely follow-up: auth/session and service-layer baseline
- Junior reviewer might miss: docs can encode bad architecture just as easily as code
- Stronger reviewer flags: whether the boundaries are real or merely promised

## Slice 2: Auth + Dashboard Learning Mode

- Purpose: make the repo runnable/buildable offline while preserving backend structure
- Files touched: `src/lib/auth/*`, `src/lib/demo/state.ts`, `src/modules/auth/*`, `src/modules/dashboard/service.ts`, dashboard route/page
- Main risks: demo runtime becoming permanent and hiding future repository work
- Reviewer focus: security boundary clarity and separation between current runtime vs target architecture
- Likely follow-up: migrate one real domain slice from placeholder page to full module CRUD
- Junior reviewer might miss: why a tactical demo store can still be a strong engineering move
- Stronger reviewer flags: where production repository seams still need to be formalized
- What a 2026-10-06 re-review found that this slice's review missed (evidence in `docs/architecture/auth-permissions.md`):
  - the session cookie is unsigned base64url JSON (`src/lib/auth/session.ts:23-25`) — the "security boundary clarity" focus above should have caught it
  - passwords became plaintext in the demo store (`src/lib/demo/state.ts:27`) even though the schema says `passwordHash`
  - `dashboardService.getOverview()` takes no caller (`src/modules/dashboard/service.ts:6`) and skips the repository (`:3,7`)
  - validation errors map to 500 (`src/lib/api/route-helpers.ts:10`, `src/lib/api/responses.ts:22-29`)

Note on history: the repository's git log has a single import commit, so Slices 1-2 are reconstructed descriptions of how the work was organized, not commits you can check out.

## Proposed Slice 0.5: Session And Identity Hardening

- Purpose: make the auth boundary real before any module copies it
- Files touched: `src/lib/auth/session.ts`, `src/lib/demo/state.ts` (user type + a session list), `src/modules/auth/service.ts`, `src/lib/api/responses.ts`, `src/modules/dashboard/service.ts`, `src/app/api/dashboard/overview/route.ts`, `src/components/layout/app-shell.tsx` (badge text), tests
- Main risks: breaking login for the three demo accounts; changing dashboard numbers that `tests/integration/dashboard-overview.test.ts` asserts
- Reviewer focus: a forged cookie is rejected; logout invalidates server-side; `CLIENT` dashboard excludes other clients; `ZodError` → 400
- Size: small — roughly five files of logic plus tests
- Junior reviewer might miss: that changing the dashboard numbers for `CLIENT` is the *fix*, not a regression
- Stronger reviewer flags: whether the session list in the demo store mirrors the Prisma `Session` model closely enough to migrate (`prisma/schema.prisma:169-180`)

## Proposed Slice 3: Clients Module

- Purpose: the first CRUD module and the template for the rest
- Files touched: `src/modules/clients/{schemas,service,repository}.ts`, `src/app/api/clients/route.ts`, `src/app/api/clients/[clientId]/route.ts`, `src/features/clients/*`, `src/app/(app)/clients/page.tsx`, tests
- Main risks: copying the dashboard's identity-free service shape; implementing delete (cascades to invoices in the schema, `prisma/schema.prisma:491`); storing status changes without history
- Reviewer focus: every service method takes the session; `CLIENT` read is scoped; `clients.write` asserted on `POST`/`PATCH`; archive sets status and `archivedAt` consistently; history row appended with `byUserId`
- Likely follow-up: proposals module (revisions + transitions)
- Junior reviewer might miss: that the in-memory store makes writes visible to every user instantly and loses them on restart
- Stronger reviewer flags: `slug` uniqueness (schema `:185`) has no demo equivalent; decide generation now

## Proposed Slice 4: Invoice Transitions And Overdue

- Purpose: introduce the first workflow guard and a derived overdue rule
- Files touched: `src/modules/invoices/*`, transition helper + tests, `src/modules/dashboard/service.ts` (overdue derivation)
- Main risks: changing the meaning of `overdueInvoices` on the dashboard; the seed's `invoice_41` history (`DRAFT → PAID`, `src/lib/demo/state.ts:315-323`) violating the new guard
- Reviewer focus: guard is a pure function with exhaustive tests; status, timestamp and history change together
- Junior reviewer might miss: that "overdue" can be derived (`ISSUED` and `dueDate < now`) rather than stored
- Stronger reviewer flags: whether `OVERDUE` should remain a stored status at all once it is derivable
