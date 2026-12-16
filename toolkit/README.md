# BELENTANI Frontend Toolkit 2027

15 first-party project skills discoverable by Codex and Claude Code, with identical reference copies under skills/. 123 package entries across 11 isolated profiles; 21 GSAP modules; 8 upstream skill collections configured. The currently integrated frontend contains only GSAP Core, ScrollTrigger and SplitText. Optional plugins and external skills are not installed yet. Use one engine per capability. The full GSAP distribution is available via the pinned NPM package, not separately purchased plugins.

## Commands from repository root

- `npm run toolkit:list` — list package/skill manifest.
- `npm run toolkit:skills` — print discovery commands without installation.
- `npm run toolkit:skills -- --apply` — run audited project-scope installs; no global installation. Review upstream revisions and instructions before this action. Stop if audit or discovery fails; do not bypass audit or overwrite conflicting skills.
- `npm run toolkit:packages -- gsap --apply` — resolve and install GSAP in isolated workspace.
- `npm run toolkit:packages -- all` — print all install commands.
- `npm run toolkit:packages -- all --apply` — attempt installation per profile, stopping on invalid/deprecated metadata, peer conflicts or high-severity audit failures. No lifecycle scripts by default; review native packages separately. Locks created only when installation succeeds; do not mistake catalog for a lockfile.
- `npm run test:toolkit` — check catalog and local skill copies.

No profile is copied into apps/ or published. Skills are instructions, not automatically executable website features. The curated awesome-frontend-skills and Codrops directories are discovery resources, not NPM packages. WordPress plugins are not installed in static Firebase sites. Existing live sites and billing are unchanged.

## Official GSAP skill collection

All eight MIT-licensed upstream GSAP skills are bundled intact in both agent discovery directories. Their original blob hashes and license are retained under toolkit/. The installer skips this bundled collection, avoiding duplicates. Other external collections remain configured but not installed.

## 2027.2 repair

The skills CLI is pinned to 1.10.1 and Impeccable's documented native installer to 4.13.8. The two additional upstream skills (Anthropic frontend-design and Superpowers verification-before-completion) are bundled with licenses and provenance; remaining collections are not claimed installed. Superpowers wildcard discovery must be reviewed to avoid reinstalling a bundled skill. Impeccable's installer is printed by default; execution requires `--include-impeccable` as it may install hooks. Packages now resolve exact versions individually, create lockfiles before installation, audit, and run npm ci with lifecycle scripts disabled. Independent failures are logged in toolkit/workspaces/last-packages.json instead of blocking every other package. Windows execution is still unverified due remote PowerShell preflight failure.

## 2027.3 — Complete LottieFiles motion-design

The complete MIT-licensed motion-design skill is bundled in both agent directories, including its 17 linked reference documents and license (19 files total per directory). The source manifest records all upstream blob hashes and the installer skips the bundled collection. Total: 26 distinct project-local skills (15 BELENTANI, eight GSAP, one Anthropic, one Superpowers, one LottieFiles). External collections not explicitly bundled remain uninstalled; do not treat the catalog as an installation receipt. Full Node, npm, browser and live deployment tests still require a working execution environment.

## Universal Windows toolchain and branch policy
See `toolkit/winget.json` and `docs/BRANCH-POLICY.md`. Inventory: `npm run toolkit:winget -- -Profile all`. Install selected missing tools: `npm run toolkit:winget -- -Profile development -Apply`. Existing tools are not reinstalled. `npm run test:branches` checks local branch names. Editorial Firebase sites deploy from `second` after the branch rename.


## 🌌 Módulo Integrado BELENTANI MAX+ (Tutor IA, Voz Humana y Terminal Win)
- **Tutor IA Adaptativo**: Asistencia pedagógica y técnica integrada.
- **Voz Humana de Artista**: Síntesis de voz con perfil Belentani (andrógino sutil, close-mic, -14 LUFS).
- **Terminal Windows 11 Simulada**: Interfaz de comandos interactiva integrada.
