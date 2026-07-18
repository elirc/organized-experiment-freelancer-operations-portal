# Prompt Patterns

## Weak Prompt

Build the freelancer portal backend.

## Better Prompt

Implement the clients module for a Next.js App Router app using Prisma, Zod, and REST route handlers. Keep business logic out of React components and route files.

## Strong Prompt

Implement the clients module for a modular-monolith Next.js app.

Constraints:

- Use `src/modules/clients` for schemas, service, repository, DTOs, and policies.
- Route handlers live under `src/app/api/clients`.
- Zod validates request bodies and query params.
- Authorization must be explicit and reusable.
- Include audit logging for create/update/archive.
- Add light tests for validation and service behavior.
- Do not hide business logic in route handlers or UI files.

## Stronger Prompt For The Next Session

Implement the `clients` slice in this repo.

Constraints:

- Keep the current learning-mode runtime intact.
- Add `src/modules/clients` with service + repository interface + schemas.
- Add `/api/clients` and `/api/clients/[clientId]`.
- Replace the clients placeholder page with a searchable table and create form.
- Reuse `src/lib/demo/state.ts` for now, but do not leak demo-state mutation into React components.
- Add tests for filtering and archive behavior.
- Update `docs/learning/pr-slices.md` and `docs/learning/build-journal.md`.
