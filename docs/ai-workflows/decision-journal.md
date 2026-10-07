# Decision Journal

## 2026-04-05

- Decided to build as a modular monolith inside one Next.js application.
- Chosen workflow mode for foundation stage: Single Agent + Tools.
- Manual focus: architecture, boundaries, permissions, schema.
- AI-assisted focus: scaffolding, docs structure, repetitive module wiring.

## 2026-04-07

- Chosen temporary runtime mode: demo-store-backed app with Prisma schema retained as the production target.
- Reason: preserve offline learning value and a coherent handoff instead of leaving the repo blocked on adapter setup.
- Review burden left for later: real repository implementations and slice-by-slice migration away from demo state.

## 2026-10-06

- Ran a docs-only verification pass: read every source file and checked each documented claim against specific lines.
- Workflow mode: single agent with tools. The repo is small enough (three routes, two services) that one reader can hold all of it; splitting would have added handoff cost without parallel benefit.
- Verification method: dependency-free `node --test` on pure logic copied into scratch files (12/12 passed), plus 3/3 reference solutions for exercises. No installs, so `npm test`/`build`/`lint` were not run and are now marked "not re-verified".
- Findings that change the plan: the session must be hardened and services must receive the caller **before** the clients slice (see `docs/learning/next-session-handoff.md`, Slice 0).
- Review burden added: every future AI-generated status claim needs a dated command or a `file:line`.
