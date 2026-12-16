# Reglas de ingeniería
Priorizar la recuperación sobre reescrituras; dos identidades distintas, Lloret como centro geográfico, traducciones completas, diseño adulto y editorial, reservas externas verificadas, no inventar precios ni disponibilidad. No publicar el laboratorio. Probar teclado, formularios, resolución 320–1440 y reducción de movimiento. No subir secretos ni datos de clientes. Revisar visualmente antes de entregar. No usar métricas de líneas como objetivo aislado.

<!-- BELENTANI-10X-SMALL-MODELS:BEGIN -->
## Protocolo 10× (Modelos Pequeños) y Taxonomía
- **Manifiesto inmutable:** `C:\Users\USER\.belentani\MANIFESTO_INMUTABLE_BELENTANI.md` (`.sha256` verificable; no editar en silencio).
- **Dividir en 10 lotes (~10% c/u):** En modelos pequeños o contexto acotado, dividir TODA tarea, lectura o cambio en 10 micro-pasos atómicos (`01/10` alcance → `02/10` contrato → `03/10` repro/test → `04..06/10` slices → `07/10` a11y/perf → `08/10` gitleaks → `09/10` lint/build/test → `10/10` smoke + checkpoint). Leer máximo ~100 líneas por vista.
- **Nem toda ferramenta é repositório:** Separar **Repos Git** (código + tests + historial) de **Herramientas/CLIs/MCPs/Skills/Scripts** (`.noiacore/mcp-servers`, `Desktop/VibeClean`, `BELENTANI-AGENT-TOOLS`, `.belentani/agent-harness`, `gh`/`uv`/`gitleaks`) y de **Artefactos/Mídia/Backups** (`G:\Mi unidad`, Desktop dumps). No contar herramientas como repos ni forzar plantillas de app sobre utilidades.
- **Botón Honesto y privacidad:** Reportar solo `PASÓ | FALLÓ | NO EJECUTADO | NO APLICA` con salida real; nunca leer `00_PRIVADO_SENSIBLE/**`, `04_LEGAL_Y_DEFENSA/**` ni credenciales; mantener separados artista, clientes y educación.
<!-- BELENTANI-10X-SMALL-MODELS:END -->
