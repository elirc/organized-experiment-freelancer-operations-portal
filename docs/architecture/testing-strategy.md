# Testing Strategy

Included now:

- unit tests for RBAC logic
- unit tests for auth repository lookup in learning mode
- integration-style test for dashboard service aggregation

Why these tests were chosen:

- permissions are a high-risk correctness boundary
- auth lookup is a foundational dependency
- dashboard aggregation is representative backend business logic

What production-grade testing would add:

- route-handler tests for HTTP status and error mapping
- workflow transition tests for proposals, invoices, and deliverables
- repository tests against a real PostgreSQL test database
- end-to-end tests for login and core CRUD flows
- security and authorization regression tests
