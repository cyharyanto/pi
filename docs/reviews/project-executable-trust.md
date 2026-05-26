# Project executable resource trust

## Summary

**Context:** Pi loads project-local resources so teams can share extensions, skills, prompts, and packages with a repository.

**Problem:** Project-local extensions and package-backed resources can execute or install during startup before the user has explicitly trusted the workspace.

**Impact:** Opening an untrusted repository can run extension code or install a package with the user's local filesystem and credential access.

**Recommendation:** Add an explicit trust boundary for project-scoped executable resources before they load or install.

## Evidence

- Project extension discovery includes `.pi/extensions` under the current working directory.
- Package resolution installs missing npm or git package sources when online, then exposes package resources.
- Pi's docs state packages and extensions run with full system access.

Related: Introspection issue I-1.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Add a per-workspace trust prompt before loading project-local extensions or package-backed executable resources. | Directly protects the risky path while preserving global/user resources. | Needs persistent trust storage and noninteractive behavior. |
| B | Default project executable resources to disabled unless `--trust-project` or a settings flag is present. | Safer default and easy to explain in automation. | More disruptive for teams already relying on shared project resources. |
| C | Keep loading but display a startup warning. | Minimal compatibility risk. | Does not prevent code execution before the warning is useful. |

## Recommended Plan

1. Add a trust state keyed by canonical workspace path and resource source.
2. Before project-local extension load or missing project package install, require explicit trust in interactive mode.
3. In print/JSON/RPC modes, fail closed with an actionable message unless trust is already recorded or an explicit CLI flag opts in.
4. Keep `--no-extensions` and explicit `--extension` behavior clear in help/docs.
5. Add tests for trusted, untrusted interactive, and untrusted noninteractive startup paths.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Project-local executable resources cannot run or install before trust is explicit.
- [ ] Noninteractive modes have deterministic fail-closed behavior.
- [ ] Existing trusted workspaces remain usable after trust is recorded.
