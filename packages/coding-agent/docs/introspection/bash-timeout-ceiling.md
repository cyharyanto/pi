# Bounded shell execution

## Summary

**Context:** Pi exposes shell execution through the model-facing bash tool and through direct interactive/RPC bash commands.

**Problem:** The model-facing bash tool accepts an optional timeout but has no default, and direct bash execution has no timeout parameter.

**Impact:** A watcher, server, stalled test, or accidental long-running command can keep a run active until a human or host aborts it.

**Recommendation:** Add a configurable default shell timeout that applies consistently to model and direct bash paths, with explicit opt-in for longer-running commands.

## Evidence

- The bash tool schema describes timeout as optional with no default.
- Local shell execution only installs a timeout handler when a positive timeout is supplied.
- Direct session/RPC bash execution passes only an abort signal to the shared executor.

Related Introspection issue: Project issue 3.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Add `shell.defaultTimeoutSeconds` and apply it to all shell paths unless explicitly overridden. | Consistent and configurable. | Requires settings migration/docs and UI wording. |
| B | Add a hardcoded default only to the model-facing bash tool. | Smallest code change for agent-initiated commands. | Direct RPC/interactive bash can still hang. |
| C | Leave no default but strengthen prompt guidance. | Minimal compatibility risk. | Still depends on model/user discipline. |

## Recommended Plan

1. Add a shell timeout setting with a conservative default and a documented way to disable or extend it for trusted long-running workflows.
2. Thread the effective timeout through the model bash tool and direct `executeBash` path.
3. Make timeout errors keep partial output and the command status already returned by the tool.
4. Update help/settings docs so users know how to opt into longer commands.
5. Add tests covering default timeout, explicit longer timeout, disabled timeout, and direct RPC/session bash behavior.

## Acceptance Criteria

- [ ] Shell commands have a bounded default in model and direct execution paths.
- [ ] Callers can intentionally choose a longer or disabled timeout.
- [ ] Timeout failures return actionable output instead of silently killing work.
- [ ] Existing short commands and explicit timeout behavior continue to work.
