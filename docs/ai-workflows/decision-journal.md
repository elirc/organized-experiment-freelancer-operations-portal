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
