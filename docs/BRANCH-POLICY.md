# Universal branch convention — BELENTANI

Use across new and maintained repositories:
- main: canonical, complete, tested product and shared toolkit; default branch.
- second: optional alternative implementation or integration candidate; never create a branch solely for a color, version number, agent, or temporary task.
- third: exceptional, only if a real independent implementation cannot be integrated safely in main or second; document why and consolidate when feasible.
- Maximum three branches; names exactly main, second, third. Use tags/releases for versions and commits for checkpoints.
- Never delete unique history, protected branches, active PRs or deployment-linked branches. Before renaming, verify dependencies and preserve commit SHA; redundant ancestor refs may be retired after verification. Do not force-push or overwrite another agent's work.
- Keep common skills, package catalog, toolchain manifest and release gates in main. Second and third may reuse or sync the canonical tools without changing their design.
- Keep private repositories private; no paid services, secret uploads, client domain changes or bulk deletion without authorization.
