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
