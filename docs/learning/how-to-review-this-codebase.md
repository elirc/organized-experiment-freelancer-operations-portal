# How To Review This Codebase

Review order:

1. Confirm the docs say whether a path is production-target or learning-mode.
2. Confirm auth and permission logic is server-side.
3. Confirm route handlers stay thin.
4. Confirm service files hold the operational meaning.
5. Confirm the current demo runtime does not erase the future repository seam.
6. Confirm tests protect at least one risky boundary.

Strong reviewer questions:

- where would Prisma repositories plug in next
- what invariants are still implicit
- what business transitions still need dedicated helpers
