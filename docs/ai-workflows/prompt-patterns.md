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

What this prompt still leaves out (found on 2026-10-06): it never says the service must receive the caller, never says `CLIENT` reads must be scoped, and never asks for validation errors to be 400. A model following it faithfully would copy `dashboardService.getOverview()`'s identity-free shape (`src/modules/dashboard/service.ts:6`). Add the three constraints below, or run the session-hardening prompt first.

## Prompt For Slice 0: Session And Identity Hardening

Harden auth in this repo without changing the learning-mode runtime.

Constraints:

- Replace the base64url `{userId}` cookie in `src/lib/auth/session.ts` with a random opaque token stored in the demo store as `{ token, userId, expiresAt }`, mirroring `Session` in `prisma/schema.prisma:169-180`. Set `maxAge`. Delete the record in `clearSession`. Write the cookie only after the user is confirmed.
- Store `bcryptjs` hashes for demo users instead of plaintext and compare with `compare` in `src/modules/auth/service.ts`.
- Map `ZodError` to HTTP 400 in `src/lib/api/responses.ts`, putting issues in `error.details`.
- Change `dashboardService.getOverview()` to accept the session and filter by `user.clientIds` for the `CLIENT` role.
- Tests: forged cookie rejected; replayed cookie after logout rejected; short password → 400; `CLIENT` dashboard `paidInCents === 0` over seed data.
- Do not touch `prisma/schema.prisma`. Do not add dependencies.
- Report which tests you ran and their output. If you could not run them, say so.

## Anti-Patterns Seen In This Repo's Own Docs

- **Unverifiable status claims.** "`npm test` passes" with no date or output. Ask the model for the command and the last lines of output, or "not run".
- **Target described as current.** "RBAC enforced server-side" printed in the UI while one route enforces it. Ask the model to label every capability as *implemented (file:line)* or *planned*.
- **Generic security language.** "Explicit session handling" is true of any cookie. Ask instead: "Can a user forge, replay or extend a session? Cite the line that prevents it."
