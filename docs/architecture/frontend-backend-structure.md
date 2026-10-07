# Frontend / Backend Structure

Current structure:

- `src/app/*`: layouts, pages, route handlers
- `src/components/*`: shared UI and app-shell building blocks
- `src/features/*`: page-facing client components
- `src/modules/*`: backend services
- `src/lib/auth/*`: session and permission boundary
- `src/lib/demo/state.ts`: current runtime data source
- `src/lib/db/prisma.ts`: future production database integration point
- `prisma/*`: production schema and seed

Rule of thumb:

- Components render data and handle interaction.
- Route handlers own HTTP concerns.
- Services own business meaning.
- Repository files are still mostly future work.

## File inventory (verified 2026-10-06)

Everything under `src/`, grouped by which side of the network it runs on.

**Client components** (the four files that start with `"use client"`):

| File | Role |
| --- | --- |
| `src/features/shared/providers.tsx` | One `QueryClient` per tab (`:7-17`), `staleTime` 30 s, no refetch on focus |
| `src/app/login/page.tsx` | Login form + demo-account picker; `useMutation` → `/api/auth/login` (`:32-42`) |
| `src/components/layout/sidebar.tsx` | Nav from `nav-config.ts`, active state by exact `pathname === href` (`:43`), logout (`:24-28`) |
| `src/features/dashboard/components/dashboard-overview-panel.tsx` | The only data-fetching screen (`useQuery`, `:33-36`) |

**Server components** (no directive, rendered on the server):

| File | Role |
| --- | --- |
| `src/app/layout.tsx` | Root HTML, metadata, `AppProviders` |
| `src/app/(app)/layout.tsx` | Session gate → `redirect("/login")` (`:11-15`) |
| `src/components/layout/app-shell.tsx` | Frame + header badges; passes `name/email/role` (not the whole session) to `Sidebar` (`:15-21`) |
| `src/app/(app)/page.tsx` | Renders the dashboard panel |
| `src/app/(app)/{clients,proposals,projects,time-entries,invoices,deliverables,communications}/page.tsx` | Seven `PlaceholderScreen`s, ten lines each |
| `src/components/ui/*` | `badge`, `button`, `card`, `empty-state`, `stat-card` (141 lines total) — presentational only |

**Server-only modules** (imported by route handlers or server components):

| File | Role |
| --- | --- |
| `src/app/api/auth/login/route.ts`, `logout/route.ts`, `dashboard/overview/route.ts` | The entire HTTP API |
| `src/lib/api/{errors,responses,route-helpers}.ts` | `AppError` hierarchy, JSON response helpers, `parseJsonBody` |
| `src/lib/auth/{session,permissions}.ts` | Cookie session, role table |
| `src/modules/auth/{service,repository}.ts`, `src/modules/dashboard/service.ts` | The service layer |
| `src/lib/demo/state.ts` | The running data source, including plaintext passwords |
| `src/lib/db/prisma.ts` | Unused-at-runtime Prisma singleton |

**Shared utilities:** `src/lib/utils/cn.ts` (`clsx` + `tailwind-merge`), `src/lib/utils/format.ts` (`formatCurrency`), `src/features/shared/api-client.ts` (browser `fetch` wrapper), `src/components/layout/nav-config.ts` (eight nav items, `:12-21`).

## Boundary observations

- **Nothing marks the server-only modules as server-only.** There is no `import "server-only"` in `state.ts`, `session.ts`, or the services. `session.ts` would fail loudly if a client component imported it (it uses `next/headers`, `:2`), but `state.ts` would not: a client component that imported `getDemoState` would bundle the user list — passwords included — into browser JavaScript. Adding `import "server-only"` to `state.ts` turns that mistake into a build error. (The `server-only` package is not in `package.json`; adding it is an install, so it was not done in this docs pass.)
- **The "features" folder mixes concerns.** `src/features/shared/api-client.ts` and `providers.tsx` are infrastructure, `placeholder-screen.tsx` is UI, and `dashboard/components` is a screen. That is fine at this size; when the clients slice lands, decide whether `src/features/clients` holds only UI (and `src/modules/clients` holds everything server-side) and keep to it.
- **Pages are thin.** Every page under `(app)` is 10 lines or fewer (the login page, at 148 lines, is the exception because it owns its form); logic lives in features (client) or modules (server). This is the convention to preserve.
- **API responses are not typed end-to-end.** The panel declares its own `DashboardOverview` type (`dashboard-overview-panel.tsx:11-30`) instead of importing the service's return type, and `apiClient` casts with `as T` (`api-client.ts:24`). If the service renames a field, TypeScript will not notice; the panel will just render `undefined`. Exporting `type DashboardOverview = Awaited<ReturnType<typeof dashboardService.getOverview>>` from the module (type-only import) would close that gap.

## Exercises

- **Goal:** know which side every file runs on. **Check:** without looking, name the four `"use client"` files; confirm with a search for `"use client"` under `src/`.
- **Goal:** spot the type gap. **Check:** rename `paidInCents` in `src/modules/dashboard/service.ts:43` in your head and say which file would still type-check while rendering the wrong value (the panel, because of `:11-30` and `api-client.ts:24`).
