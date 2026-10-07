# Learning Docs

Read this folder if your goal is to grow from junior toward mid/senior backend-heavy product engineering.

Current learning value in this repo:

- modular-monolith thinking
- explicit auth/permissions
- service-layer boundaries
- schema-first product modeling
- honest documentation of tactical compromises
- **reading claims against code**: several things this repo says about itself (session handling, server-side RBAC, audit-awareness, passing builds) turned out to be partly or wholly untrue when checked. Learning to catch that is the most transferable skill here.

## Files in this folder

| File | Use it when |
| --- | --- |
| `file-reading-order.md` | You have 60-90 minutes and want the shortest path through the code, with what to look for in each file |
| `how-to-study-this-codebase.md` | You want a guided reading pass plus the Goal / **Check** exercise ladder (levels 1-6) |
| `how-to-review-this-codebase.md` | You are reviewing a PR or AI-generated change; contains a findings-based checklist |
| `backend-concepts-to-study.md` | You want each concept explained as it appears *in this code*, with the line to read |
| `next-session-handoff.md` | You are about to continue building; lists the corrected status and the recommended next slice |
| `pr-slices.md` | You want the history as reviewable slices and the proposed next ones |
| `build-journal.md` | You want dated notes on what changed and why |

## How the exercises work

Every exercise is written as **Goal** (what to understand or build) + **Check** (an observable result that tells you whether you got it). Where a check could be run without installing anything, it was run during the 2026-10-06 docs pass by copying the pure logic into a scratch `.mjs` file and executing it with `node --test`; those results are listed in `docs/architecture/testing-strategy.md` (12/12 logic checks and 3/3 exercise reference solutions passed). Checks that need the app running (`npm run dev`) or the real test runner (`npm test`) were **not** run, because nothing was installed; they are marked as such.

## Scope note (honesty cap)

The code that actually runs here is small: three route handlers, two services, one repository, one data-fetching screen, and an in-memory store. The 667-line Prisma schema and the 550-line seed are the largest pieces of logic, and neither is executed by the app. These learning docs were expanded only as far as that material supports — traces, findings and exercises tied to specific lines — rather than to a target length. There are no exercises about features that do not exist yet (clients CRUD, invoicing, jobs), except as design exercises clearly labelled as such.
