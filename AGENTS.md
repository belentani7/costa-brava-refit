# Reglas de ingeniería
Priorizar la recuperación sobre reescrituras; dos identidades distintas, Lloret como centro geográfico, traducciones completas, diseño adulto y editorial, reservas externas verificadas, no inventar precios ni disponibilidad. No publicar el laboratorio. Probar teclado, formularios, resolución 320–1440 y reducción de movimiento. No subir secretos ni datos de clientes. Revisar visualmente antes de entregar. No usar métricas de líneas como objetivo aislado.

## Frontend toolkit
Use the relevant project skills under `.agents/skills/` or `.claude/skills/`; one design direction and one runtime engine per capability. Read `toolkit/README.md` and `toolkit/catalog.json` before adding dependencies. External skills require audited project-local installation; optional profiles must not enter the static publish directory. Preserve the existing Google review indexing policy, Núria and booking workflows. Run `npm test` and visual checks before deployment.

## Universal Git branches
Follow `docs/BRANCH-POLICY.md`: main (canonical), second (optional), third (exceptional); maximum three. Reuse shared toolkit in main. Before branch changes verify unique history, protections, PRs and hosting.
