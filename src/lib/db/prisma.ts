import { PrismaClient } from "@prisma/client";

declare global {
  var __prisma__: PrismaClient | undefined;
}

// Learning-mode note:
// The active app runtime currently uses the demo store under `src/lib/demo/state.ts`
// so the project can be explored offline without installing Prisma driver adapters.
// When switching back to a real database runtime, this singleton is the place to wire
// the official Prisma 7 adapter setup (for PostgreSQL that means `pg` +
// `@prisma/adapter-pg`) and then update services to call repositories backed by Prisma.
export const prisma =
  global.__prisma__ ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  global.__prisma__ = prisma;
}
