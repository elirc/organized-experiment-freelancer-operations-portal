# Future Risks

Top current risks:

- the demo store could accidentally become permanent runtime infrastructure
- empty repository modules may tempt future logic into route handlers
- client-role record scoping is not finished
- module CRUD pages beyond dashboard are still mostly placeholder routes
- Prisma production wiring is not complete

What to watch next:

- do not mix demo-store mutation logic into React components
- keep future Prisma migration slice-by-slice, not big-bang
- add transition helpers before invoice/proposal logic sprawls
