# How To Study This Codebase

Recommended reading pass:

1. [README.md](/Users/Owner/Desktop/z9/README.md)
2. [docs/architecture/major-decisions.md](/Users/Owner/Desktop/z9/docs/architecture/major-decisions.md)
3. [prisma/schema.prisma](/Users/Owner/Desktop/z9/prisma/schema.prisma)
4. [src/lib/auth/session.ts](/Users/Owner/Desktop/z9/src/lib/auth/session.ts)
5. [src/lib/auth/permissions.ts](/Users/Owner/Desktop/z9/src/lib/auth/permissions.ts)
6. [src/lib/demo/state.ts](/Users/Owner/Desktop/z9/src/lib/demo/state.ts)
7. [src/modules/dashboard/service.ts](/Users/Owner/Desktop/z9/src/modules/dashboard/service.ts)
8. [src/app/api/dashboard/overview/route.ts](/Users/Owner/Desktop/z9/src/app/api/dashboard/overview/route.ts)
9. tests

What juniors often do wrong:

- focus on pages before data flow
- ignore auth and permissions
- treat schema work as “later”

What stronger engineers do:

- trace one request completely
- compare current implementation vs target architecture
- ask where the code would be painful to extend in six months
