# Major Decisions

## 2026-04-05: Overall Application Architecture

Decision:

- Use a modular monolith inside one Next.js application.
- Keep UI, REST endpoints, and domain logic in the same repo and deployment unit.
- Enforce strict internal boundaries with domain modules, services, repositories, validation, and permissions.

Why this matters:

- The biggest early failure mode for junior engineers is picking complexity that the team cannot sustain.
- The portal has rich workflow logic, but it does not yet justify distributed services.
- We still want code organized the way a stronger team would organize a growing internal SaaS product.

Options considered:

1. Modular monolith in one Next.js app
   - Pros: fastest shipping path, simple local dev, easy end-to-end refactors, one deployable
   - Cons: requires discipline to avoid accidental coupling
   - Future pain: teams may let route handlers absorb business logic unless boundaries are enforced
2. Separate Next.js frontend and standalone Node API service
   - Pros: strongest HTTP boundary, clearer ownership split
   - Cons: more setup, duplicated auth/session concerns, slower iteration for one developer
   - Future pain: extra ops overhead before product complexity demands it
3. Microservices from day one
   - Pros: service boundaries are explicit
   - Cons: unjustified operational overhead, harder local development, higher cognitive cost
   - Future pain: premature network boundaries and coordination tax
4. Thin Next.js app with heavy “server actions everywhere”
   - Pros: less endpoint boilerplate for simple CRUD
   - Cons: weaker explicit API design, harder review of permissions/data flow, easier to hide business logic in UI-adjacent files
   - Future pain: difficult evolution toward integrations and background workers

Choice:

- Option 1, the modular monolith, is the best fit.

Why this option won:

- It optimizes for learning strong backend habits without paying the operational tax of multiple deployables.
- It keeps the code easy to run and review while still allowing production-style layering.
- It preserves a realistic migration path: if a domain later needs extraction, the service/repository boundaries will already exist.

What different experience levels notice:

- Junior engineer: sees “one app” and thinks it is simpler.
- Mid-level engineer: notices the real issue is not app count, but where business rules and permissions live.
- Senior engineer: cares about changeability, operability, clear boundaries, and avoiding premature distributed complexity.

Recommended AI workflow:

- Best mode for this stage: Single Agent + Tools.
- Why: the important work is tightly coupled across docs, structure, schema design, and scaffolding. Subagents would add handoff cost too early.
- Safe AI generation: folder scaffolding, docs skeletons, repetitive CRUD shell structure.
- Manual review required: architecture boundaries, permission model, schema design, workflow states, audit/history patterns.

Manual vs AI-assisted:

- Manual: choose the architecture, define module boundaries, decide state/workflow modeling.
- AI-assisted: generate docs scaffolds, project skeletons, repetitive wiring, initial boilerplate.

Follow-up:

- Keep documenting decisions as slices are implemented.

## 2026-04-07: Runtime Mode For Offline Learning

Decision:

- Keep the production Prisma/PostgreSQL schema in the repo.
- Run the app itself against a server-side demo store until database adapters and full repositories are wired.

Why this matters:

- The user needed an offline-friendly, continuation-safe repo.
- The earlier runtime was blocked on current Prisma adapter setup.
- Shipping a coherent learning-mode app is more valuable than leaving a half-wired database runtime.

Options considered:

1. Stop with a broken Prisma runtime
   - Pros: keeps the production target “pure”
   - Cons: poor handoff, poor offline value, weak learning loop
2. Remove Prisma entirely
   - Pros: simpler runtime
   - Cons: loses the domain-modeling and schema-learning value
3. Keep Prisma as the production target and use a demo runtime for now
   - Pros: preserves architecture, keeps app runnable, enables offline continuation
   - Cons: requires discipline so docs clearly separate current vs target state

Choice:

- Option 3.

What different experience levels notice:

- Junior: sees “mock data” and may think it is fake work.
- Mid-level: notices this is a practical way to preserve momentum while keeping architecture honest.
- Senior: sees explicit separation between delivery constraints and long-term system direction.

## 2026-10-06: Verification Of The Two Decisions Above (docs pass)

This entry records what a code read found when each decision's claims were checked against the repo. No code was changed.

**Decision 1 (modular monolith) — the shape holds; the boundaries are thinner than stated.**

- "Enforce strict internal boundaries with domain modules, services, repositories, validation, and permissions." Verified state: two modules exist (`src/modules/auth`, `src/modules/dashboard`). One repository exists (`src/modules/auth/repository.ts`, 9 lines). Validation exists on one route (`src/app/api/auth/login/route.ts:7-10`). Permissions are asserted on one route (`src/app/api/dashboard/overview/route.ts:9`). The boundaries are *demonstrated once*, not enforced; nothing (lint rule, import restriction, test) stops a future route from importing `getDemoState` directly.
- "If a domain later needs extraction, the service/repository boundaries will already exist." True only for `auth`. The dashboard service already reaches past the repository to the store (`src/modules/dashboard/service.ts:3,7`). That is the precedent the next slice will copy unless it is corrected first.
- Option 4 was rejected partly because server actions make it "harder [to] review permissions/data flow". That reasoning still stands — and it implies the REST routes must actually carry the permission checks. Today only one does.

**Decision 2 (demo runtime) — honest, with one gap in the honesty.**

- The decision says docs must "clearly separate current vs target state". Most docs did; three places did not, and were corrected in this pass: the README's "Explicit session handling and RBAC", the app header badges `RBAC enforced server-side` / `Audit-aware workflows` (`src/components/layout/app-shell.tsx:33-35`, code not changed — documented in `docs/architecture/auth-permissions.md`), and `docs/learning/next-session-handoff.md`'s "lint/build/test pass" (not re-runnable here: no `node_modules`).
- A consequence the decision did not record: the demo store reproduces the schema's *enums* but not its *safety properties* — `passwordHash` became `password` (`src/lib/demo/state.ts:27`), opaque `Session` tokens became a base64 user id (`src/lib/auth/session.ts:23-25`). A demo runtime can simplify storage without simplifying security; this one did both. That is the main item to reverse before the clients slice.

**Recommended next decision to record:** "Services receive the caller's session." Options: (a) pass `AppSession` into every service method; (b) a request-scoped context object; (c) keep services identity-free and filter in route handlers. (a) is the simplest and keeps the rule visible in signatures; (c) is what the code does by accident today and is the one most likely to leak data.
