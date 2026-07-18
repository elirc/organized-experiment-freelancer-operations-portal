# PR Slices

## Slice 1: Foundation And Docs

- Purpose: establish app shell, package structure, architecture docs, and decision log
- Files touched: root scaffold, docs, app layout, UI primitives
- Main risks: drifting into starter-template code or over-documenting before real code
- Reviewer focus: do the docs reflect actual structure
- Likely follow-up: auth/session and service-layer baseline
- Junior reviewer might miss: docs can encode bad architecture just as easily as code
- Stronger reviewer flags: whether the boundaries are real or merely promised

## Slice 2: Auth + Dashboard Learning Mode

- Purpose: make the repo runnable/buildable offline while preserving backend structure
- Files touched: `src/lib/auth/*`, `src/lib/demo/state.ts`, `src/modules/auth/*`, `src/modules/dashboard/service.ts`, dashboard route/page
- Main risks: demo runtime becoming permanent and hiding future repository work
- Reviewer focus: security boundary clarity and separation between current runtime vs target architecture
- Likely follow-up: migrate one real domain slice from placeholder page to full module CRUD
- Junior reviewer might miss: why a tactical demo store can still be a strong engineering move
- Stronger reviewer flags: where production repository seams still need to be formalized
