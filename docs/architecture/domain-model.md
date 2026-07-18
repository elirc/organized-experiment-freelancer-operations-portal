# Domain Model

Implemented domain modeling lives in [prisma/schema.prisma](/Users/Owner/Desktop/z9/prisma/schema.prisma).

Core domains:

- Identity and access: `User`, `Session`, `ClientUserAccess`
- CRM/client ops: `Client`, `ClientContact`, `ClientNote`, `ClientStatusHistory`
- Proposals: `Proposal`, `ProposalRevision`, `ProposalStatusHistory`
- Project delivery: `Project`, `ProjectMember`, `ProjectStatusHistory`, `Milestone`, `Task`
- Time tracking: `TimeEntry`, `TimeEntryHistory`
- Billing: `Invoice`, `InvoiceLineItem`, `InvoiceStatusHistory`
- Deliverables: `Deliverable`, `DeliverableHistory`
- Communications: `Communication`
- Files: `FileAsset`
- Async workflows: `BackgroundJob`, `NotificationLog`
- Cross-cutting audit: `AuditLog`

Senior-engineer takeaway:

- The schema is intentionally richer than the current runtime because good domain modeling should lead the product, not trail the current demo implementation.
