# Build Journal

## 2026-04-05

- Initialized documentation structure
- Chose modular monolith architecture inside one Next.js application
- Next step: scaffold the app and encode backend boundaries directly into the file structure

## 2026-04-07

- Stabilized the repo into a coherent learning-mode runtime
- Replaced live Prisma usage in the active app path with demo-store-backed auth and dashboard logic
- Kept Prisma schema and seed as the production data-model target
- Added tests and refreshed the docs to match the actual repo state
- Left module pages beyond dashboard as staged placeholders rather than pretending unfinished CRUD is done

## 2026-10-06 — Docs verification pass (no code changes)

- Re-read every source file and checked each docs claim against it; replaced machine-specific absolute links with repo-relative links.
- Corrected claims that the code does not support:
  - "explicit session handling" → the cookie is unsigned base64url JSON with no expiry or server-side record (`src/lib/auth/session.ts:23-25`, `:37-42`)
  - "RBAC enforced server-side" (UI badge) → one route asserts a permission (`src/app/api/dashboard/overview/route.ts:9`)
  - "Client: read-only operational visibility" → the client role receives firm-wide totals (`src/modules/dashboard/service.ts:6-28`)
  - "lint/build/test pass" → claimed in April, not re-verifiable here (no dependencies installed)
- Added schema review findings: cascading deletes on invoices and time entries, history actor columns without foreign keys, non-unique revision numbers, inconsistent visibility defaults (`docs/architecture/database-design.md`).
- Ran dependency-free checks with `node --test` on copied pure logic: 12/12 passed; plus 3/3 reference solutions for the exercise ladder. Did not run `npm test`, `npm run build` or `npm run lint`.
- Added Goal/**Check** exercises, debugging scenarios D1-D5, a findings-based review checklist, and a proposed Slice 0 (session and identity hardening) ahead of the clients slice.
- Lesson recorded: a demo runtime may simplify *storage*; it should not silently simplify *security properties* that the target design depends on.
