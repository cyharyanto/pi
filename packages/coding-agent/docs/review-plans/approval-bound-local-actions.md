# Approval-bound local actions

## Summary

**Context:** Pi Coding Agent defaults to a high-agency coding setup that can read, run shell commands, edit files, and write files.

**Problem:** The default shell and file-mutation tools are not protected by a deterministic approval or workspace-boundary policy.

**Impact:** A model mistake, malicious project instruction, or bad path can change files outside the intended project before the user has a chance to review.

**Recommendation:** Add a default action policy layer that allows routine project-local edits but gates workspace escapes and destructive shell patterns.

## Evidence

- `packages/coding-agent/src/core/sdk.ts` enables `read`, `bash`, `edit`, and `write` by default.
- `packages/coding-agent/src/core/tools/path-utils.ts` allows absolute paths and home-directory expansion.
- `packages/coding-agent/src/core/tools/bash.ts` executes arbitrary shell commands in the active working directory.

## What I Found

The product has opt-in mitigations: callers can suppress tools, use an allowlist, or install extension hooks. Those controls are useful for embedding, but the default CLI/SDK path still grants broad local mutation authority without an enforced checkpoint.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Add a built-in policy that blocks or asks before file mutations outside the workspace and before obviously destructive shell commands. | Best default protection; keeps normal project edits smooth. | Needs careful UX for intentional absolute-path work. |
| B | Add an approval callback API and make the CLI install the default callback. | Good SDK flexibility; embedders can decide policy. | More integration work; unsafe if embedders omit it. |
| C | Keep defaults and document `--tools`/`noTools`. | Minimal code churn. | Does not protect common default use. |

## Recommended Plan

1. Add a central action-policy interface used by built-in bash, edit, and write execution.
2. Default to allowing cwd-contained file changes and ask/block for paths outside cwd.
3. Add shell policy checks for destructive commands and commands that target paths outside cwd when detectable.
4. Expose SDK/extension override points for trusted automation.
5. Add regression tests for allowed project edits, outside-cwd writes, and destructive shell commands.

## Acceptance Criteria

- [ ] Default CLI sessions cannot silently mutate files outside the selected workspace.
- [ ] SDK callers can provide an explicit policy for trusted automation.
- [ ] Blocked or approval-required actions produce a model-readable result.
- [ ] Tests cover file and shell policy decisions.
