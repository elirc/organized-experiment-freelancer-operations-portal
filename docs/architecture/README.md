# Architecture Docs

This folder documents both:

- the **intended production architecture**
- the **current learning-mode implementation**

Current repo reality:

- frontend/runtime shell is live
- auth and dashboard routes are live
- the active runtime uses the demo store in `src/lib/demo/state.ts`
- Prisma schema models the production PostgreSQL target

Interpretation:

- If you want to learn architecture and backend boundaries, read these docs and the code as a serious modular-monolith design.
- If you want to finish the product, the main next step is swapping demo-store reads/writes for repository-backed Prisma modules one slice at a time.
- Before that step, fix the session and service-identity gaps documented in `auth-permissions.md`; otherwise every Prisma-backed module inherits them.

## Files in this folder

| File | Read it for | Most important verified finding |
| --- | --- | --- |
| `major-decisions.md` | Why a modular monolith; why a demo runtime | Boundaries are demonstrated once, not enforced (2026-10-06 entry) |
| `auth-permissions.md` | Login, page gate, API gate, logout traced line by line | Unsigned, non-expiring session cookie; `CLIENT` sees firm-wide revenue |
| `data-flow.md` | The dashboard request end to end; what each number means | `overdueInvoices` is always 0; "conversion" is not a rate |
| `domain-model.md` | Target (Prisma) vs running (demo) model, entity by entity | Demo invoices merge internal and client notes into one field |
| `database-design.md` | Schema review with line numbers | Deleting a client cascades to its invoices |
| `frontend-backend-structure.md` | Which file runs where | No `server-only` guard on the module holding plaintext passwords |
| `testing-strategy.md` | What the six existing tests assert; which checks this docs pass ran | 12/12 dependency-free scratch checks passed; `npm test` not re-run |
| `future-risks.md` | Ranked risk register | R1 forgeable cookie, R2 identity-free services |

## Verification convention

Every `path:line` reference in this folder was re-read against the committed source on 2026-10-06. If you change a cited file, update the reference or delete it — a stale line number is worse than none. Statements marked **Checked** were executed as dependency-free `node --test` scratch tests (see `testing-strategy.md`); everything else is from reading code, and says so where it is reasoning rather than observation.
