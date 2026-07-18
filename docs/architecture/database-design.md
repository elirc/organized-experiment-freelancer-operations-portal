# Database Design

Target production design:

- PostgreSQL as the system of record
- Prisma as the schema/type layer
- enum-backed workflow states
- separate history tables for auditable transitions
- explicit many-to-many joins where membership matters

Current repo note:

- The database model is ahead of the runtime implementation on purpose.
- That is a feature, not a bug, for learning.

Why this is senior-shaped:

- reporting and operational traceability were modeled into the schema early
- invoices, proposals, projects, and deliverables each carry their own status-history model
