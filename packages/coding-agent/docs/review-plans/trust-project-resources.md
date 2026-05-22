# Project resource trust boundary

## Summary

**Context:** Pi intentionally supports project-local packages, extensions, skills, prompts, and themes so teams can customize the coding agent per repository.

**Problem:** Project-local packages and extensions can install or execute during resource loading without an explicit per-repository trust decision.

**Impact:** Opening an untrusted cloned repository can cause project-supplied code or package installation to run with the user's local permissions.

**Recommendation:** Add an explicit trust gate before project-local packages or extensions are installed, loaded, or executed. Keep a clear escape hatch for trusted workspaces and automation.

## Evidence

- Resource loading resolves package sources before extension loading.
- Missing npm or git package sources install by default when no missing-source decision callback is supplied.
- Project-local extension entries under the project config directory are auto-discovered and included in the loaded extension paths.
- Loaded extensions receive APIs that can run commands, register tools, mutate session state, and change model/provider behavior.

Related: Introspection issue I-2.

## What I Found

The current implementation treats project resource discovery as configuration, not as a trust boundary. Documentation warns users that extensions run with full system permissions, but the runtime path does not force a local decision for a newly opened repository before project-local code is installed or loaded.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Require a per-repository trust record before loading project packages/extensions. | Strong default for cloned repos; explicit user intent. | Needs UX for first-run trust, automation, and migration. |
| B | Load project skills/prompts by default but disable project packages/extensions until explicitly enabled. | Keeps low-risk prompt customization convenient. | Splits resource behavior and needs clear messaging. |
| C | Keep current defaults but show a prominent startup warning. | Least disruptive. | Warning fatigue; still allows execution before consent. |

## Recommended Plan

1. Decide whether project-local executable resources should be gated as a group or split from non-executable resources.
2. Add a persisted trust decision keyed by repository/workspace identity before project package install and project extension load.
3. Add non-interactive behavior for print/RPC: fail closed with an actionable message unless a config or flag opts into trusted project resources.
4. Preserve global/user resources behavior unless a broader trust model is intentionally chosen.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Project-local executable resources cannot install or execute in a new workspace without an explicit trust decision or documented automation override.
- [ ] The CLI explains how to trust or skip project resources when blocked.
- [ ] Print/RPC modes have deterministic behavior when a trust decision is required.
