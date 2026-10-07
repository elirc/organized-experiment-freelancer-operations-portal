# One Agent Vs Subagents

Current recommendation for this repo:

- use **Single Agent + Tools** for most architectural and full-slice implementation work
- only use subagents when the write scopes are clearly separated

Useful future subagent roles:

- repo mapper
- clients-slice implementer
- reviewer focused on auth and permission leaks
- docs sync pass

Why subagents are not the default here:

- the current work is still tightly coupled across docs, runtime mode, and future architecture

## Concrete write scopes, if you do split

For Slice 0 (session hardening) — **do not split.** It touches `src/lib/auth/session.ts`, `src/modules/auth/service.ts`, `src/lib/demo/state.ts`, `src/lib/api/responses.ts` and `src/modules/dashboard/service.ts`, and the changes depend on each other (the session shape decides the service signature). One agent, one PR.

For Slice 3 (clients) — a split can work once Slice 0 has landed:

| Agent | Writes only | Reads |
| --- | --- | --- |
| Backend implementer | `src/modules/clients/*`, `src/app/api/clients/**` | `src/lib/auth/*`, `src/lib/api/*`, `src/lib/demo/state.ts` |
| UI implementer | `src/features/clients/*`, `src/app/(app)/clients/page.tsx` | The backend agent's response types only |
| Reviewer (read-only) | nothing | the diff + `review-checklists.md` |

The shared file to watch is `src/lib/demo/state.ts`: if two agents both add seed rows or types there, they will conflict. Give it to the backend implementer only.

## Why a reviewer subagent is worth it here

The gaps found on 2026-10-06 (forgeable cookie, identity-free service, 500-on-validation) were all visible in single files. A reviewer whose only job is to fill in the evidence column of `review-checklists.md` would likely have caught them; the implementing agent, focused on making things work, did not.
