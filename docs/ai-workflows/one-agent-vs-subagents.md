# One Agent Vs Subagents

Current recommendation for this repo:

- use **Single Agent + Tools** for most architectural and full-slice implementation work
- only use subagents when the write scopes are clearly separated

Useful future subagent roles:

- repo mapper
- clients-slice implementer
- reviewer focused on auth and permission leaks
- docs sync pass

Why subagents are not the default here:

- the current work is still tightly coupled across docs, runtime mode, and future architecture
