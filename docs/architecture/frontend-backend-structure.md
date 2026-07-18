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
