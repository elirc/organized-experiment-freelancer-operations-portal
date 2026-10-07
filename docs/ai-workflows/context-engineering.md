# Context Engineering

Good context for this repo:

- whether the slice is learning-mode runtime work or production-target work
- exact files in the feature slice
- required permissions
- workflow/status rules
- what tests should move with the slice

Bad context:

- “finish the portal” with no slice boundary
- dumping the whole repo
- ignoring the current demo-store/runtime compromise

## Minimal context packs (exact files)

The runtime code is small enough that a precise pack fits easily. Prefer these over "the repo".

**Any slice that adds a route** (always include):

- `src/lib/auth/session.ts` (112 lines) — how identity is read
- `src/lib/auth/permissions.ts` (80 lines) — the permission names to reuse
- `src/lib/api/errors.ts`, `responses.ts`, `route-helpers.ts` — the error and response conventions
- `src/app/api/dashboard/overview/route.ts` — the reference route shape (but tell the model *not* to copy the identity-free service call)

**Clients slice** (add):

- `src/lib/demo/state.ts:31-44` (`DemoClient`) and `:189-230` (the three seed clients)
- `prisma/schema.prisma:182-264` (client models) — so field names line up with the migration target
- `src/app/(app)/clients/page.tsx` — the placeholder being replaced

**Session hardening** (add):

- `prisma/schema.prisma:169-180` (`Session`) — the target shape
- `src/modules/auth/service.ts`, `src/modules/auth/repository.ts`
- `src/components/layout/sidebar.tsx:24-28` (logout caller)

**Leave out:** `src/components/ui/*`, the seven placeholder pages (unless relevant), `prisma/seed.ts` (it diverges from the demo store and will mislead a model about what data exists at runtime).

## Facts to state explicitly in the prompt

Models infer from what they see. These are true and easy to get wrong:

- The app does not use Prisma at runtime; `src/lib/db/prisma.ts` is imported only by `prisma/seed.ts`.
- The demo store is a process-wide global (`src/lib/demo/state.ts:438-448`).
- Every role has `dashboard.read`; `CLIENT` has only `*.read` permissions and no `time.read`.
- This is Next.js 16 (`package.json:23`); `AGENTS.md` warns that APIs may differ from training data and points to `node_modules/next/dist/docs/`.
