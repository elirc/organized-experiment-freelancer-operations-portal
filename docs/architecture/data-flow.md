# Data Flow

Current shipped flow:

1. React page or client component calls the REST API through `src/features/shared/api-client.ts`.
2. Route handler authenticates via `src/lib/auth/session.ts`.
3. Route handler enforces RBAC through `src/lib/auth/permissions.ts`.
4. Route handler delegates to a service in `src/modules/*`.
5. Service reads from the demo state in `src/lib/demo/state.ts`.
6. Route handler returns JSON via shared response helpers.

Accuracy note (verified 2026-10-06): this six-step list describes the **dashboard** request only. The login route skips steps 2-3 (it creates the session instead), and the dashboard service skips the repository layer entirely — `src/modules/dashboard/service.ts:3` imports `getDemoState` directly. The only repository in the codebase is `src/modules/auth/repository.ts`, and it too is a thin wrapper over the demo store (`:1-8`). Steps 3 (Zod), 6 (repository), 7 (Prisma) and 8 (audit/history) of the target flow below do not exist in any shipped request path yet.

## Full trace: the dashboard, from first paint to numbers

This is the only end-to-end data path in the app, so it is worth knowing line by line.

**Browser side**

1. Root layout `src/app/layout.tsx:10-22` wraps everything in `AppProviders` (`:18`).
2. `AppProviders` (`src/features/shared/providers.tsx:6-20`) creates one `QueryClient` per browser tab inside `useState` (`:7-17`) with `refetchOnWindowFocus: false` and `staleTime: 30_000` (`:12-13`). Because it lives in the root layout, the same cache survives client-side navigation, including logout → login (see Debugging scenario D3).
3. `/` resolves to `src/app/(app)/page.tsx:3-5`, which renders `DashboardOverviewPanel`. The `(app)` layout has already verified the cookie on the server (`src/app/(app)/layout.tsx:11-15`).
4. `DashboardOverviewPanel` is a client component (`"use client"`, `dashboard-overview-panel.tsx:1`). It runs `useQuery({ queryKey: ["dashboard-overview"], queryFn: () => apiClient.get(...) })` (`:33-36`). Until data arrives every value renders as `"..."` (`:47`, `:53`, `:59`, `:66`, `:98`, `:104`, `:110`, `:116`). There is **no error branch**: if the request fails, the panel shows `"..."` forever and the error is only visible in React Query devtools or the network tab.
5. `apiClient.get` (`src/features/shared/api-client.ts:28`) → `request` (`:7-25`). Cookies are sent automatically because it is a same-origin `fetch` (no `credentials` option is set; the default `same-origin` applies).

**Server side**

6. `GET` in `src/app/api/dashboard/overview/route.ts:6-16`: `requireSession()` (`:8`), `assertPermission(..., "dashboard.read")` (`:9`), `dashboardService.getOverview()` (`:11`), `successResponse(overview)` (`:12`).
7. `getOverview` (`src/modules/dashboard/service.ts:6-50`) reads `getDemoState()` once (`:7`) and runs ten independent filter/reduce passes (`:8-28`), then returns a nested object (`:30-49`).
8. `successResponse` is `NextResponse.json(data, init)` (`src/lib/api/responses.ts:5-7`) — no envelope; the dashboard JSON is the bare object. Errors, by contrast, are wrapped as `{ error: { message, details } }` (`:11-19`). The asymmetry matters to `api-client.ts:18-21`, which looks for `payload.error.message` only on non-2xx responses.

**Back in the browser**

9. The panel formats money with `formatCurrency` (`src/lib/utils/format.ts:1-6`, cents ÷ 100, `en-US` USD) and time with `Math.round(minutes / 60)` (`dashboard-overview-panel.tsx:59`, `:116`). Over the seed data that displays `5h` billable and `2h` non-billable — the real non-billable figure is 90 minutes, i.e. 1.5h, rounded up. **Checked** in the scratch test (`Math.round(90 / 60)` → 2).

## What the numbers mean (and don't)

| Field | Computed at | Definition in code | Caveat |
| --- | --- | --- | --- |
| `leads` / `activeClients` | `service.ts:8-9` | count of clients by status | firm-wide, not per user |
| `activeProjects` | `:10` | count of `ProjectStatus.ACTIVE` | — |
| `overdueInvoices` | `:11` | count of invoices whose **status** is `OVERDUE` | no code ever sets `OVERDUE`; due dates are not compared, so this is always 0 in learning mode |
| `paidInCents` | `:12-14` | sum of `totalInCents` over `PAID` invoices | uses `total`, not `total - balance`; nothing constrains `balance` to 0 when `PAID` |
| `outstandingInCents` | `:15-20` | sum of `balanceInCents` over `ISSUED`/`OVERDUE` | — |
| `billableMinutes` / `nonBillableMinutes` | `:21-26` | sum of minutes by `billable` flag | includes `SUBMITTED` (unapproved) entries, e.g. `time_3` (`state.ts:423-432`) |
| `sent` / `accepted` | `:27-28` | count of proposals **currently** in `SENT` / `ACCEPTED` | not a conversion rate: accepting a proposal moves it out of `sent`, so "accepted / sent" can be `1 / 0` |

All three caveats in the last column were **checked** in the scratch test by mutating a copy of the seed data (ISSUED invoice 30 days past due → still `overdueInvoices: 0`; accept the only proposal → `{ accepted: 1, sent: 0 }`; PAID invoice with a non-zero balance → `paidInCents` unchanged).

## The demo store's lifecycle

`getDemoState()` (`src/lib/demo/state.ts:442-448`) lazily builds the state once and stores it on `global.__demoPortalState__` (`:438-440`). Consequences you will hit:

- **Per process, not per user.** Every request in the same Node process shares one object. When mutations arrive (the planned clients slice), two users will see each other's writes immediately, and a restart wipes them.
- **Survives hot reload.** Because it is on `global`, editing `state.ts` in dev does **not** reset the data you see until the server restarts — a classic "my change isn't showing up" trap (Debugging scenario D2).
- **Relative dates.** Seed dates are computed from `Date.now()` at first access (`daysAgo`, `daysFromNow`, `:152-158`). The invoice `invoice_42` is always "due in 7 days" relative to process start, so nothing ever becomes overdue by aging.
- **Multiple instances diverge.** On any multi-instance or serverless host, each instance has its own copy; a write on one is invisible on another.
- **Shared across tests.** Vitest runs with `globals: true` (`vitest.config.ts:12`). Within one worker, a test that mutates the store would leak into later tests in that worker. Today no test mutates it.

Production target flow:

1. React client
2. Route handler
3. Zod validation
4. Permission gate
5. Service
6. Repository
7. Prisma/PostgreSQL
8. Audit/history write
9. Response mapping

What a junior engineer might do wrong:

- stop at step 5 and let demo data become permanent architecture

What a stronger engineer notices:

- the current flow is a tactical runtime choice, not the intended long-term boundary model
- the service signature `getOverview()` takes no caller identity, so the target flow's "permission gate" can only ever be a role check, never a record check; this is the first seam to change (see `auth-permissions.md`, F4)
- step 8 ("audit/history write") needs a transaction to be meaningful; nothing in the current code or seed uses `prisma.$transaction` (`prisma/seed.ts:28-54` deletes 27 tables in sequence with no transaction)

## Debugging scenarios (grounded in real code paths)

**D1 — "Login says 'An unexpected error occurred.'"**
Symptom: the red box at `src/app/login/page.tsx:133-137` shows the generic message instead of "Invalid email or password."
Path: a password shorter than 8 characters or a malformed email fails `loginSchema` (`src/app/api/auth/login/route.ts:7-10`) inside `schema.parse` (`src/lib/api/route-helpers.ts:10`). The `ZodError` is not an `AppError`, so `errorResponse` returns 500 with the generic message (`src/lib/api/responses.ts:22-29`), and `api-client.ts:21` surfaces that message.
Confirm: the network tab shows status 500 for `/api/auth/login`. Fix: map `ZodError` to 400 in `errorResponse`.

**D2 — "I edited the seed data in `state.ts` and the dashboard didn't change."**
Path: `getDemoState` returns the cached `global.__demoPortalState__` (`state.ts:442-448`); hot reload re-evaluates the module but the global already exists.
Confirm: restart the dev server — the new values appear. Fix (for dev convenience): reset the global when the module is reloaded, or expose a dev-only reset.

**D3 — "After signing out and back in as a different user, the dashboard shows the previous user's numbers for a moment."**
Path: logout (`src/components/layout/sidebar.tsx:24-28`) clears the cookie and navigates, but does not clear the React Query cache created in `providers.tsx:7-17`. With `staleTime: 30_000`, a remount within 30 seconds serves cached `["dashboard-overview"]` data without refetching. Today all users see identical numbers (F4 in `auth-permissions.md`), so you cannot observe the leak — it becomes visible the moment F4 is fixed. Fix: call `queryClient.clear()` on logout or include the user id in query keys. (This is reasoned from React Query's documented `staleTime` behaviour; it was not reproduced in a browser during this docs pass.)

**D4 — "The dashboard shows '...' forever."**
Path: `useQuery` failed; the panel has no `isError` branch (`dashboard-overview-panel.tsx:33-38` reads only `.data`). Typical causes: a 401 from `requireSession` because the cookie was cleared in another tab, or a 500 from the service. Confirm in the network tab, then add an error state.

**D5 — "Login returns 200 but I bounce straight back to `/login`."**
Path: under `next start`, `NODE_ENV` is `production`, so the cookie gets the `Secure` flag (`session.ts:41`). If you open the app over plain `http` on a non-localhost address (for example a LAN IP from a phone), the browser refuses to store a `Secure` cookie, so the next request to the `(app)` layout has no cookie and `getCurrentSession` returns `null` (`session.ts:77-79`) → `redirect("/login")`. Confirm via the browser's cookie panel: no `portal_session` after a successful login response. Fix: serve over https, or use `next dev` for LAN testing.
