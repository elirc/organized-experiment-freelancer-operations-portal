# Review Checklists

When AI generates code for this repo, manually review:

- whether auth is enforced on the server
- whether the service boundary stayed intact
- whether the change accidentally coupled React code to demo-state mutation
- whether the docs still describe reality
- whether the next Prisma migration seam became clearer or muddier

## Concrete checks, derived from what slipped through before

The first two slices were built with AI assistance (see `decision-journal.md`) and shipped with the gaps below. Each check is phrased so it can be answered with a search or by reading one function.

| Check | How to verify quickly | What slipped through last time |
| --- | --- | --- |
| Is the identity the server trusts unforgeable? | Read the encode/decode pair and the lookup | Unsigned base64url cookie (`src/lib/auth/session.ts:23-25`, `:87`) |
| Are passwords hashed at rest and compared with a hash function? | Search the diff for `password` | `user.password !== password` (`src/modules/auth/service.ts:13`) |
| Does every data-returning service take the caller? | Read the new service's signatures | `getOverview()` with no parameters (`src/modules/dashboard/service.ts:6`) |
| Is every new route gated by `assertPermission`? | Search for `assertPermission(` and count against new routes | Only one call site exists today (`src/app/api/dashboard/overview/route.ts:9`) |
| Do validation errors return 4xx? | Send a bad body; or read `errorResponse` | `ZodError` → 500 (`src/lib/api/responses.ts:22-29`) |
| Do UI strings promise only what the code does? | Search the diff for "secure", "enforced", "audit" | Header badges (`src/components/layout/app-shell.tsx:33-35`), coaching card (`src/features/dashboard/components/dashboard-overview-panel.tsx:77-79`) |
| Do status-claiming docs show a date and a command? | Look for "passes" without a date | `docs/learning/next-session-handoff.md` claimed lint/build/test pass with no re-runnable evidence |
| Are new schema relations' `onDelete` actions deliberate? | Read each new `@relation` | Invoice and time-entry cascades (`prisma/schema.prisma:446`, `:491`) |

## How to use this with an AI reviewer

Give the reviewer this table and the diff, and ask for **evidence per row** (file:line or "not applicable"). Reject answers that say "looks fine" without a line reference; that is how the unsigned cookie passed the first time.
