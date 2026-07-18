# Data Flow

Current shipped flow:

1. React page or client component calls the REST API through `src/features/shared/api-client.ts`.
2. Route handler authenticates via `src/lib/auth/session.ts`.
3. Route handler enforces RBAC through `src/lib/auth/permissions.ts`.
4. Route handler delegates to a service in `src/modules/*`.
5. Service reads from the demo state in `src/lib/demo/state.ts`.
6. Route handler returns JSON via shared response helpers.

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
