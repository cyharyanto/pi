# Project extension trust gate

## Summary

**Context:** Pi loads project, user, package, and CLI extension resources during startup so repositories can add tools, commands, provider hooks, and UI behavior.

**Problem:** Project-scoped extension files are discovered from the working tree and executed during resource loading before the repository has been trusted.

**Impact:** Starting Pi inside an untrusted repository can execute repository-controlled code before the user prompt or model loop starts.

**Recommendation:** Add an explicit trust decision for project-scoped extension execution, while keeping user/global extensions and explicit CLI extension paths available for trusted workflows.

## Evidence

- Project extension resources are auto-discovered from the project resource directory.
- Resource loading merges discovered project extensions unless extension discovery is disabled.
- Extension loading imports each extension module and invokes the exported factory.

Related Introspection issue: Project issue 2.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Default-disable project extension discovery unless the repo is trusted in Pi settings. | Strongest safe default for untrusted checkouts. | Existing projects with local extensions need a one-time trust step. |
| B | Prompt interactively before first project extension load and persist the decision per canonical repo path. | Less disruptive for interactive users. | Headless/print/RPC modes still need a deterministic noninteractive default. |
| C | Keep loading but show a warning. | Lowest compatibility risk. | Does not prevent startup code execution. |

## Recommended Plan

1. Add a per-repository trust store keyed by canonical cwd or VCS root.
2. Treat untrusted project extensions as disabled by default in noninteractive modes, with a clear diagnostic.
3. In interactive mode, ask once before loading project-scoped extensions and persist the decision.
4. Keep explicit CLI extension paths as an opt-in path, and make the startup diagnostic distinguish project, user, package, and CLI sources.
5. Add tests for trusted, untrusted, noninteractive, and explicit-extension cases.

## Acceptance Criteria

- [ ] Project-scoped extensions do not execute before a repository is trusted.
- [ ] Noninteractive modes have a deterministic safe default.
- [ ] Users can intentionally enable project extensions without disabling user/global extensions.
- [ ] Diagnostics explain which extension sources were skipped or loaded.
