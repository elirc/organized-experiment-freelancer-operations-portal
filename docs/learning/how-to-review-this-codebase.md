# How To Review This Codebase

Review order:

1. Confirm the docs say whether a path is production-target or learning-mode.
2. Confirm auth and permission logic is server-side.
3. Confirm route handlers stay thin.
4. Confirm service files hold the operational meaning.
5. Confirm the current demo runtime does not erase the future repository seam.
6. Confirm tests protect at least one risky boundary.

Strong reviewer questions:

- where would Prisma repositories plug in next
- what invariants are still implicit
- what business transitions still need dedicated helpers

## The review order, applied to the current code

What each step finds today (2026-10-06), so you can calibrate your own review.

1. **Production-target vs learning-mode labelling.** Mostly good in docs. Not good in the UI: the header badges `RBAC enforced server-side` and `Audit-aware workflows` (`src/components/layout/app-shell.tsx:33,35`) describe the target, not the running code. A reviewer should flag UI text as a claim just like a doc.
2. **Auth and permission logic is server-side.** Yes — but "server-side" is necessary, not sufficient. The server trusts an unsigned cookie (`src/lib/auth/session.ts:23-25`, `:87`). Ask "server-side *and* based on what?"
3. **Route handlers stay thin.** Yes. All three handlers are 11-20 lines and delegate immediately (`src/app/api/auth/login/route.ts`, `logout/route.ts`, `dashboard/overview/route.ts`).
4. **Services hold the operational meaning.** Yes for the dashboard (`src/modules/dashboard/service.ts:6-50`). But the meaning has quirks a reviewer should name: "overdue" is status-only (`:11`), "conversion" is two current-state counts (`:27-28`), "paid" sums totals not payments (`:12-14`).
5. **The repository seam survives.** Only for auth. The dashboard service reads the store directly (`:3,7`). Flag it: the next slice will copy the closest example.
6. **Tests protect a risky boundary.** Partly. `permissions.test.ts` covers three cells of the role table. Nothing tests the session (the riskiest boundary), the error mapping, or `assertPermission`.

## Findings-based checklist for any new PR

Each item exists because the current code fails or nearly fails it. Use it on human and AI-written changes alike.

- [ ] **Identity reaches the service.** Does every new service method that returns data take the caller (`AppSession`) or a scoped filter? (`getOverview()` does not — `service.ts:6`.)
- [ ] **Role check *and* record check.** For a `CLIENT`, is the result filtered by `clientIds` / `ClientUserAccess`? (Nothing reads `DemoUser.clientIds`, `src/lib/demo/state.ts:23`.)
- [ ] **Validation failures return 4xx.** If the route uses `parseJsonBody`, is `ZodError` mapped to 400? (Today it becomes 500 — `src/lib/api/responses.ts:22-29`.)
- [ ] **Pages that render data have their own gate.** The `(app)` layout checks login only (`src/app/(app)/layout.tsx:11-15`), never role.
- [ ] **No plaintext secrets.** No new `password` fields; use hashes (`bcryptjs` is already a dependency, `package.json:19`).
- [ ] **No `getDemoState()` outside a repository.** Search the diff for `getDemoState`.
- [ ] **No client component imports server-only modules.** In particular `src/lib/demo/state.ts`, which contains passwords and has no `server-only` guard.
- [ ] **Status changes go through a guard and write history.** The demo types have `history` arrays (`state.ts:43`, `:57`, `:72`, `:99`, `:111`); a PR that changes `status` without appending to them is incomplete.
- [ ] **Schema changes check `onDelete`.** Any new relation to `Client`, `Invoice` or `User` states its referential action deliberately (see `docs/architecture/database-design.md`, S1-S3).
- [ ] **Claims match code.** If the PR description or a doc says "secured", "audited", "validated" or "tested", find the line that does it.

## Worked review: the dashboard slice as if it were a new PR

Suppose the dashboard route + service + panel arrived as one PR today. A strong review would say:

> **Blocking:** `getOverview()` has no caller parameter, so the `CLIENT` role receives firm-wide revenue (`paidInCents: 240000` comes entirely from another customer's invoice, `state.ts:311-331`). Please pass the session and filter by `clientIds`.
>
> **Blocking:** the auth this route depends on is forgeable (`session.ts:23-25`). Not this PR's fault, but it should not merge behind a badge that says "RBAC enforced server-side".
>
> **Non-blocking:** `overdueInvoices` will always be 0 because no code sets `OVERDUE`; either derive it from `dueDate` or label it "marked overdue".
>
> **Non-blocking:** "Proposal conversion" shows `accepted / sent` where both are current-state counts; accepting a proposal decreases `sent`. Rename or compute from history.
>
> **Non-blocking:** the panel has no error state (`dashboard-overview-panel.tsx:33-38`); a 401 renders `"..."` forever.
>
> **Nit:** the panel re-declares the response type (`:11-30`); export it from the module instead.

## Exercise

- **Goal:** review like the worked example. **Check:** pick `src/app/api/auth/login/route.ts` and produce at least one blocking and two non-blocking comments with line numbers. A good answer mentions the 500-on-validation path (`route-helpers.ts:10` → `responses.ts:22-29`) and that the response body echoes `sessionId` (which equals the user id, `session.ts:51`).
