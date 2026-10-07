# AI Workflows

This folder explains how to use AI productively on this repo without letting the AI flatten the architecture.

Current recommendation:

- use AI for bounded implementation slices
- keep humans responsible for boundary choices, auth, workflow rules, and review
- require evidence: every AI claim that something is enforced, tested or passing should come with a `file:line` or a dated command result

## Files in this folder

| File | What it gives you |
| --- | --- |
| `context-engineering.md` | Exact file packs per slice and facts to state in prompts |
| `prompt-patterns.md` | Weak → strong prompts, plus a ready prompt for the session-hardening slice |
| `review-checklists.md` | A table of checks, each tied to a gap that previously slipped through |
| `where-manual-coding-matters-most.md` | Manual vs AI-safe areas, re-checked against the code |
| `one-agent-vs-subagents.md` | When to split work, with concrete write scopes |
| `reusable-skills.md` | Which skills would have caught the gaps found here |
| `decision-journal.md` | Dated workflow decisions |

## Lesson from the 2026-10-06 verification pass

The AI-assisted foundation produced a clean structure and a careful schema, and also: an unsigned session cookie, plaintext password comparison, and UI/doc claims ("RBAC enforced server-side", "tests pass") that the code did not back. None of these were hard to find — each took one file read. The workflow gap was not capability but **verification discipline**: nobody asked for evidence per claim.
