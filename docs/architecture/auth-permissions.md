# Auth And Permissions

Current implementation:

- cookie-backed demo session in [session.ts](/Users/Owner/Desktop/z9/src/lib/auth/session.ts)
- role checks in [permissions.ts](/Users/Owner/Desktop/z9/src/lib/auth/permissions.ts)
- roles:
  - `ADMIN`
  - `TEAM_MEMBER`
  - `CLIENT`

Current permission posture:

- Admin: full internal access
- Team member: broad operational access, but no invoice write
- Client: read-only operational visibility

Important learning point:

- The UI showing or hiding buttons is not security.
- The route handler plus permission gate is the security boundary.

Next improvement:

- add record-level scoping for client users so they only access their own client-linked data
