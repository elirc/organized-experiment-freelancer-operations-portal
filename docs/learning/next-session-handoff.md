# Next Session Handoff

Start here next time.

## Repo Status

- `npm run lint` passes
- `npm run build` passes
- `npm test` passes
- app runtime is in learning mode, backed by `src/lib/demo/state.ts`
- production database target is modeled in `prisma/schema.prisma`

## What Is Actually Done

- app shell and login
- explicit session + RBAC
- dashboard API + screen
- demo operational state for major entities
- architecture/learning/AI docs baseline
- initial tests

## What Is Not Done

- full CRUD routes and pages for clients, proposals, projects, time, invoices, deliverables, communications
- repository layer backed by Prisma
- file uploads
- jobs/notifications execution path
- richer record-level authorization

## Best Next Slice

Implement `clients` end to end.

Reason:

- it is the cleanest first CRUD slice
- it touches auth, filtering, service boundaries, and UI tables without invoice complexity
- it creates patterns the other modules can copy

Recommended order:

1. add `src/modules/clients` schemas/service/repository interface
2. add `/api/clients` GET/POST and `/api/clients/[clientId]` PATCH
3. replace the clients placeholder page with a searchable list and create form
4. add tests for client filtering and archive flow
5. update docs and PR slices

## Important Constraint

Do not rip out the demo store all at once.

Safer approach:

- keep repository interfaces
- implement one module with demo-backed repository first
- then add Prisma-backed repository behind the same service boundary
