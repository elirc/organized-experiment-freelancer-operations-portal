# Architecture Docs

This folder documents both:

- the **intended production architecture**
- the **current learning-mode implementation**

Current repo reality:

- frontend/runtime shell is live
- auth and dashboard routes are live
- the active runtime uses the demo store in `src/lib/demo/state.ts`
- Prisma schema models the production PostgreSQL target

Interpretation:

- If you want to learn architecture and backend boundaries, read these docs and the code as a serious modular-monolith design.
- If you want to finish the product, the main next step is swapping demo-store reads/writes for repository-backed Prisma modules one slice at a time.
