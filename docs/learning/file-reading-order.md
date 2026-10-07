# File Reading Order

Start here:

1. [README.md](../../README.md)
2. [docs/learning/next-session-handoff.md](next-session-handoff.md)
3. [docs/architecture/major-decisions.md](../architecture/major-decisions.md)
4. [prisma/schema.prisma](../../prisma/schema.prisma)
5. [src/lib/demo/state.ts](../../src/lib/demo/state.ts)
6. [src/lib/auth/session.ts](../../src/lib/auth/session.ts)
7. [src/lib/auth/permissions.ts](../../src/lib/auth/permissions.ts)
8. [src/modules/dashboard/service.ts](../../src/modules/dashboard/service.ts)
9. [src/features/dashboard/components/dashboard-overview-panel.tsx](../../src/features/dashboard/components/dashboard-overview-panel.tsx)
10. tests (`tests/unit/permissions.test.ts`, `tests/unit/auth-repository.test.ts`, `tests/integration/dashboard-overview.test.ts`)

## What to look for in each file

Budget: about 75 minutes. Line counts are from the committed files.

| # | File (lines) | Spend | Look for | Question to answer before moving on |
| --- | --- | --- | --- | --- |
| 1 | `README.md` | 5 min | The "What Runs Where" table | Which three HTTP routes exist? |
| 2 | `next-session-handoff.md` | 5 min | The corrected status block | What was claimed but not re-verified? |
| 3 | `major-decisions.md` | 10 min | Options considered, and the 2026-10-06 verification entry | Which boundary is demonstrated only once? |
| 4 | `prisma/schema.prisma` (667) | 15 min | Skim enums `:9-144`; read `User`/`Session` `:146-180`, `Client` `:182-212`, `Invoice` `:469-502` closely; note every `onDelete` | What happens to invoices when a client row is deleted? (`:491`) |
| 5 | `src/lib/demo/state.ts` (464) | 10 min | Types `:14-146`; users `:161-186`; the global singleton `:438-448` | Which fields from the schema are missing here, and which one would scope a `CLIENT`? (`clientIds`, `:23`) |
| 6 | `src/lib/auth/session.ts` (112) | 10 min | `encodeSession` `:23-25`; cookie options `:37-42`; lookup `:87` | Could you build a valid admin cookie by hand? (yes — see `auth-permissions.md`, F1) |
| 7 | `src/lib/auth/permissions.ts` (80) | 5 min | The table `:24-70`; `assertPermission` `:76-80` | Which two permissions does `TEAM_MEMBER` lack? |
| 8 | `src/modules/dashboard/service.ts` (51) | 5 min | The ten filters `:8-28` | Where would a `clientId` filter go, and how would the function get it? |
| 9 | `dashboard-overview-panel.tsx` (124) | 5 min | `useQuery` `:33-36`; display rounding `:59`, `:116`; the coaching card `:77-79` | Is the coaching card's description of the request flow true for this request? |
| 10 | tests (50 total) | 5 min | What is *not* asserted | Which test would fail first if you scoped the dashboard per client? (the integration test — its numbers assume firm-wide totals) |

## Files you can skip on a first pass

- `src/components/ui/*` — presentational wrappers (141 lines total).
- The seven `src/app/(app)/*/page.tsx` placeholders — identical 10-line shells.
- `prisma/seed.ts` — read it when you start the Prisma migration; until then, the demo store is the data you see.
- `prisma.config.ts` — only matters for Prisma CLI commands; its hand-written `.env` loader (`:4-25`) has quirks documented in `docs/architecture/testing-strategy.md` (check 12).

## Exercise

- **Goal:** prove you followed the order. **Check:** you can answer all ten "question" cells without reopening the files, and for row 10 you can name the assertion that would break (`tests/integration/dashboard-overview.test.ts:7` or `:11`, depending on whether you scope leads or revenue).
