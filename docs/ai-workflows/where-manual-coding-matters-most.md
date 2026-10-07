# Where Manual Coding Matters Most

Manual care is highest value in:

- permission gates
- workflow transitions
- invoice calculations
- repository migration from demo state to Prisma
- record-level client scoping

AI is safer for:

- repetitive page scaffolding
- DTO and schema boilerplate
- docs synchronization
- small focused test generation

## Evidence from this repo

The list above was written before the code existed. Checked against the code on 2026-10-06, the manual-care list was right — and session integrity belongs at the top of it.

| Area | Was it hand-verified? | What the code shows |
| --- | --- | --- |
| Session integrity (not on the original list) | No | Unsigned cookie (`src/lib/auth/session.ts:23-25`), no expiry (`:37-42`) |
| Permission gates | Partly | The table is sound (`src/lib/auth/permissions.ts:24-70`); it is enforced on one route |
| Record-level client scoping | No (listed as future) | Absent; `CLIENT` sees all data via the dashboard (`src/modules/dashboard/service.ts:6-28`) |
| Workflow transitions | Not yet built | Seed data already contains `DRAFT → PAID` (`src/lib/demo/state.ts:315-323`) |
| Invoice calculations | Not yet built | Schema has no total/balance constraints (`prisma/schema.prisma:476-480`) |
| Repository migration | Not yet started | Dashboard has no repository (`src/modules/dashboard/service.ts:3,7`) |

"Docs synchronization" was listed as AI-safe. In practice, the docs it produced described the target as current in several places (see `review-checklists.md`). AI-written docs need the same claim-vs-code review as AI-written code: every "is enforced", "passes" or "is secured" needs a line reference or a date-stamped command.

Recommended addition to the manual list: **session and token handling**, **error-to-status mapping**, and **`onDelete` choices in the schema**.
