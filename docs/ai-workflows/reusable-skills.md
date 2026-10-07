# Reusable Skills

Useful reusable skills for this kind of project:

- repo mapper
- schema reviewer
- policy reviewer
- API slice generator
- docs sync helper
- test gap checker

At this stage, dedicated reusable skills are not yet necessary. The higher leverage move is keeping module boundaries consistent.

## Which of these would have caught what

Mapping the skills above to the gaps found on 2026-10-06, to decide which is worth writing first:

| Skill | Would have caught | Evidence |
| --- | --- | --- |
| policy reviewer | Identity-free service; one route gated; `CLIENT` sees all data | `src/modules/dashboard/service.ts:6`; `src/app/api/dashboard/overview/route.ts:9` |
| schema reviewer | Cascading deletes on invoices/time; history actor columns without FKs; non-unique revision number | `prisma/schema.prisma:446`, `:491`, `:258`, `:317` |
| test gap checker | No test for session, error mapping, or `assertPermission` | `tests/` contains three files; none imports `session.ts` or `responses.ts` |
| docs sync helper | "passes" claims without dates; UI badges describing the target | `docs/learning/next-session-handoff.md` (old version); `src/components/layout/app-shell.tsx:33-35` |
| repo mapper | Prisma imported only by the seed | `src/lib/db/prisma.ts` has no importer under `src/` |

None of the listed skills covers **session/token integrity** explicitly; the policy reviewer should include it ("Can the identity be forged, replayed or extended? Cite the line that prevents it.").

Suggested first skill: **policy reviewer**, because the next five modules will each add routes, and every one of them needs the same three questions answered (who is the caller, what may they do, which records do they get).
