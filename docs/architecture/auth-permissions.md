# Auth And Permissions

Current implementation:

- cookie-backed demo session in [session.ts](../../src/lib/auth/session.ts)
- role checks in [permissions.ts](../../src/lib/auth/permissions.ts)
- roles (Prisma enum at `prisma/schema.prisma:9-13`, reused at runtime via `@prisma/client`):
  - `ADMIN`
  - `TEAM_MEMBER`
  - `CLIENT`

Current permission posture (as declared in `src/lib/auth/permissions.ts:24-70`):

- Admin: all 17 permissions
- Team member: 15 permissions — everything except `invoices.write` and `jobs.read`
- Client: 7 permissions, all of them `*.read`; notably **no** `time.read`

Important learning point:

- The UI showing or hiding buttons is not security.
- The route handler plus permission gate is the security boundary.
- **But a gate is only as strong as the identity it trusts.** In this repo the identity (the cookie) is forgeable, so the gate currently protects nothing against a deliberate caller. Details below.

Next improvement:

- add record-level scoping for client users so they only access their own client-linked data
- before that: make the session unforgeable (see "Fix order" at the end)

---

## Verified status table

Each row was checked by reading the cited lines on 2026-10-06.

| Claim (where it appears) | Status | Evidence |
| --- | --- | --- |
| "Explicit session handling" (README) | **Partly false** — session exists, but is an unsigned, non-expiring, non-revocable cookie | `src/lib/auth/session.ts:23-25`, `:37-42`, `:61-71` |
| "RBAC enforced server-side" (badge in `src/components/layout/app-shell.tsx:33`) | **Only on one route** | `assertPermission` is called once in the whole app: `src/app/api/dashboard/overview/route.ts:9` |
| "Audit-aware workflows" (badge, `app-shell.tsx:35`) | **False at runtime** — nothing writes audit or history rows | `AuditLog` (`prisma/schema.prisma:621-632`) is only written by `prisma/seed.ts:513-537`; the demo store has `history` arrays but no code appends to them |
| "Client: read-only operational visibility" (this doc, previous version) | **True for the role table, misleading for data** — the client sees firm-wide totals | `src/modules/dashboard/service.ts:7-28` reads every client/invoice/time entry; `DemoUser.clientIds` (`src/lib/demo/state.ts:23`) is never read |
| "The route authenticates, validates with Zod, enforces permissions, then delegates to a service ... uses repositories" (coaching card, `src/features/dashboard/components/dashboard-overview-panel.tsx:77-79`) | **Not what the dashboard route does** — no Zod (it has no input), and the service reads the store directly with no repository | `src/app/api/dashboard/overview/route.ts:6-16`, `src/modules/dashboard/service.ts:3,7` |
| Passwords hashed | **False at runtime**, true only in the unused seed | Runtime: `src/modules/auth/service.ts:13` plaintext `!==`; seed: `prisma/seed.ts:26` `hash("Password123!", 10)` |

---

## Trace 1: logging in

Follow one login from click to cookie. Every line number below was re-read.

1. **Form state.** `src/app/login/page.tsx:28-29` pre-fills the form with `demoAccounts[0]` (the admin). The three demo credentials, including passwords, are a literal array at `:20-24`, so they ship in the client JavaScript bundle. Acceptable for a demo; a finding the moment this becomes anything else.
2. **Submit.** `handleSubmit` (`:44-48`) calls `loginMutation.mutate({ email, password })`. The mutation (`:32-42`) posts through `apiClient.post` to `/api/auth/login`.
3. **Client transport.** `src/features/shared/api-client.ts:7-25` sets `Content-Type: application/json`, `JSON.stringify`s the body, and on a non-2xx response throws `new Error(payload?.error?.message ?? ...)` (`:17-22`). That is why server error messages appear verbatim in the red box at `login/page.tsx:133-137`.
4. **Route handler.** `src/app/api/auth/login/route.ts:12-20`:
   - `parseJsonBody(request, loginSchema)` (`src/lib/api/route-helpers.ts:5-11`) — a body that is not JSON becomes `AppError("Request body must be valid JSON.", 400)` (`:6-8`); a body that is JSON but fails the schema throws a **`ZodError`** from `schema.parse` (`:10`).
   - `authService.login(input.email, input.password)`.
   - `successResponse(session)` — the JSON body is `{ sessionId, user }`, where `sessionId` is just the user id (`session.ts:51`).
5. **Credential check.** `src/modules/auth/service.ts:6-18`. `authRepository.findUserByEmail` (`src/modules/auth/repository.ts:4-8`) does a case-insensitive `find` over the three demo users. Unknown email and wrong password both produce the same `AppError("Invalid email or password.", 401)` (`service.ts:10`, `:14`) — good: no user enumeration through the message. The password comparison is `user.password !== password` (`:13`): plaintext, and not constant-time.
6. **Cookie.** `createSession(user.id)` (`session.ts:35-59`) sets `portal_session` to `encodeSession({ userId })` with `httpOnly: true`, `path: "/"`, `sameSite: "lax"`, `secure` only when `NODE_ENV === "production"` (`:37-42`). There is no `maxAge` or `expires`, so it is a browser-session cookie. Note the order: the cookie is written at `:37` *before* the user is looked up at `:44`; if the lookup failed the handler would return 401 **with** a `Set-Cookie`. In practice unreachable (the repository already found the user in the same store), but it is the kind of ordering bug that becomes real once the two lookups hit different data sources.
7. **Client redirect.** On success, `router.push("/")` then `router.refresh()` (`login/page.tsx:35-38`).

## Trace 2: opening a protected page

1. Any page under `src/app/(app)/` is wrapped by `ProtectedLayout` (`src/app/(app)/layout.tsx:6-18`).
2. `getCurrentSession()` (`session.ts:73-102`) reads the cookie (`:75`), decodes it (`:81`), and looks up `payload.userId` in the demo users (`:87`). Any failure returns `null` — the decode is wrapped in `try/catch` (`:27-33`).
3. `null` → `redirect("/login")` (`layout.tsx:13-15`). Otherwise the session is passed to `AppShell`, which renders the name, email and role in the sidebar (`src/components/layout/sidebar.tsx:34-38`).
4. **No role check happens here.** A `CLIENT` can open `/invoices`, `/time-entries` etc. Today those are `PlaceholderScreen`s with no data (`src/features/shared/placeholder-screen.tsx`), so nothing leaks — but the first real module page will inherit "any logged-in user" unless it adds its own gate.

## Trace 3: calling the dashboard API

`src/app/api/dashboard/overview/route.ts:6-16`:

1. `requireSession()` (`session.ts:104-112`) throws `UnauthorizedError` (401, `src/lib/api/errors.ts:12-16`) when there is no valid session.
2. `assertPermission(session.user.role, "dashboard.read")` (`permissions.ts:76-80`) throws `ForbiddenError` (403, `errors.ts:18-22`) when the role lacks it. Every role has `dashboard.read` (`permissions.ts:26`, `:45`, `:54`), so this gate can never fire today.
3. `dashboardService.getOverview()` takes **no argument** — it has no way to know who is asking.
4. `errorResponse` (`src/lib/api/responses.ts:9-29`) maps `AppError` subclasses to their `statusCode` and everything else to a generic 500.

## Trace 4: logging out

`src/components/layout/sidebar.tsx:24-28` posts to `/api/auth/logout`, whose handler (`src/app/api/auth/logout/route.ts:4-11`) calls `clearSession()` (`session.ts:61-71`): it overwrites the cookie with `""` and `expires: new Date(0)`. That is all. There is no server-side session record to delete, so **a copy of the old cookie value keeps working forever** — logout is a client-side courtesy, not a revocation.

---

## Findings (senior-level, with evidence)

### F1 — The session cookie is forgeable (critical outside localhost)

`encodeSession` is `Buffer.from(JSON.stringify(payload)).toString("base64url")` (`session.ts:23-25`). No HMAC, no signature, no server-side lookup table. The cookie for the admin is always the literal string `eyJ1c2VySWQiOiJ1c2VyX2FkbWluIn0` (base64url of `{"userId":"user_admin"}`). Setting that cookie in a browser makes `getCurrentSession` return the admin (`:87-101`) and makes every gate pass.

**Checked:** reproduced in a scratch `node --test` file that copies `encodeSession`/`decodeSession` and the lookup in `getCurrentSession`; the hand-built value decodes to the `ADMIN` user, and two logins for the same user produce byte-identical cookies (no per-session randomness). Result: pass.

Why it matters even in a demo: the Prisma schema already models the right thing — `Session { token @unique, expiresAt, lastSeenAt }` with an index on `(token, expiresAt)` (`prisma/schema.prisma:169-180`) — and the runtime ignores it. A junior reading only the schema would believe sessions are opaque, expiring tokens.

### F2 — No expiry, no revocation, no rotation

No `maxAge`/`expires` in `createSession` (`session.ts:37-42`); `clearSession` only clears the browser's copy (`:61-71`); the value is a pure function of the user id, so it never rotates. Combined with F1: a leaked cookie is valid for the lifetime of the user id.

### F3 — Plaintext password storage and comparison at runtime

`DemoUser.password` (`src/lib/demo/state.ts:27`) holds `"Password123!"` for all three users (`:167`, `:175`, `:183`); `authService.login` compares with `!==` (`src/modules/auth/service.ts:13`). `bcryptjs` is a runtime dependency (`package.json:19`) but only `prisma/seed.ts:1,26` imports it. The schema field is correctly named `passwordHash` (`schema.prisma:150`), so the target design is right and the runtime diverges.

### F4 — The `CLIENT` role sees firm-wide financials (data isolation absent)

`getOverview()` (`src/modules/dashboard/service.ts:6-50`) aggregates **all** clients, projects, invoices and time entries. The client user is linked only to `client_northstar` (`state.ts:179`), yet receives `paidInCents: 240000` — which is entirely the Lighthouse Creative invoice `invoice_41` (`state.ts:311-331`), a different customer. The dashboard renders that number as "Revenue Snapshot" (`dashboard-overview-panel.tsx:61-67`). Record-level scoping is not "the next improvement" on top of a working read-only role; today the read-only role leaks other customers' revenue and lead counts.

**Checked:** the scratch test runs the same filter/reduce logic as `service.ts:8-28` over the seed rows and gets `paid 240000 / outstanding 420000 / billable 300 / non-billable 90 / overdue 0` regardless of which user asks (the function has no user input). Result: pass.

### F5 — Validation failures return 500, not 400

`parseJsonBody` calls `schema.parse(payload)` (`route-helpers.ts:10`), which throws a `ZodError`. `ZodError` is not an `AppError`, so `errorResponse` falls through to the generic branch (`responses.ts:22-29`): HTTP 500, message "An unexpected error occurred." Posting `{"email":"admin@opsportal.dev","password":"short"}` therefore yields a 500, and the login page shows "An unexpected error occurred." The `details` field on `AppError` (`errors.ts:5`) exists for exactly this purpose and is unused.

**Checked:** the scratch test copies the `instanceof AppError` branch and confirms a non-`AppError` error maps to 500 while `AppError(…, 400)` and `AppError(…, 401)` keep their codes. (Real Zod was not executed — nothing was installed.)

### F6 — `hasPermission` assumes a known role

`rolePermissions[role].includes(permission)` (`permissions.ts:73`) throws `TypeError` for a role that is not a key. With today's demo users this cannot happen; once roles come from a database row or a token, an unexpected value turns into a 500 rather than a clean 403. **Checked** in the scratch test (`hasPermission("GUEST", …)` throws).

### F7 — No CSRF token; `SameSite=Lax` is the only defence

Both mutating routes are `POST` with JSON bodies. `sameSite: "lax"` (`session.ts:40`) blocks the cookie on cross-site `POST`s in modern browsers, and the JSON `Content-Type` forces a CORS preflight for `fetch`. That is adequate for login/logout today; write it down as an explicit assumption before adding state-changing routes.

---

## Fix order (smallest safe sequence)

1. **Hash passwords in the demo store** (store `bcryptjs` hashes, compare with `compare`). Removes F3 without touching the session shape.
2. **Make the cookie opaque.** Either sign it (HMAC of the payload with a secret from env) or — closer to the schema — generate a random token, keep `{ token, userId, expiresAt }` in the demo store, and look it up in `getCurrentSession`. Add `maxAge`. Fixes F1/F2; logout can now delete the record.
3. **Map `ZodError` to 400** in `errorResponse` (F5) and add a route-level test.
4. **Pass the session into services** (`getOverview(session)`) and filter by `user.clientIds` for `CLIENT` (F4). Do this before building the clients module, because every module will copy the dashboard's shape.
5. **Gate pages, not just APIs**, once module pages start rendering data.

## Exercises

- **Goal:** prove F1 to yourself without running the app. **Check:** in Node, `Buffer.from('{"userId":"user_ops"}').toString("base64url")` produces `eyJ1c2VySWQiOiJ1c2VyX29wcyJ9`; explain which line of `session.ts` would accept it.
- **Goal:** list every place a permission is enforced. **Check:** a search for `assertPermission(` across `src/` returns exactly one call site (`src/app/api/dashboard/overview/route.ts:9`).
- **Goal:** design the F4 fix. **Check:** your `getOverview` signature takes the session, and for `user_client` your version returns `paidInCents: 0` and `leads: 0` over the seed data (only Northstar is visible; Northstar has no PAID invoice and is `ACTIVE`, not `LEAD`).
- **Goal:** design the F5 fix. **Check:** your `errorResponse` returns 400 with the Zod issues in `error.details`, and the 500 branch is still reachable for genuine bugs.
