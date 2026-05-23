# Shell default timeout plan

## Summary

**Context:** Pi exposes shell execution both as a model-facing tool and as user/RPC bash commands.

**Problem:** Shell execution only stops automatically when a timeout is explicitly supplied. The default path has no wall-clock budget.

**Impact:** A watch command, long-running server, stalled test, or command waiting on input can keep a print or RPC run busy until an external client notices and aborts it.

**Recommendation:** Add default execution budgets with an explicit override for intentionally long-running commands.

## Evidence

- The model-facing bash schema marks timeout as optional and documents no default timeout.
- The local shell backend only installs a kill timer when a positive timeout is passed.
- The user/RPC bash executor calls the operations backend without a timeout field.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Add a configurable default timeout used by model, user, and RPC bash paths. | Consistent behavior across all modes. | Needs a clear escape hatch for long-running workflows. |
| B | Add separate defaults for model bash and user/RPC bash. | Lets user-initiated commands be more permissive than model-initiated commands. | More settings and documentation surface. |
| C | Keep no default for interactive user bash but bound model and RPC automation paths. | Minimizes surprise for manual terminal use. | Leaves one path with the old hang behavior. |

## Recommended Plan

1. Introduce a setting for the default shell timeout and decide whether it applies uniformly or by command source.
2. Pass the effective timeout through both the model-facing bash tool and `executeBashWithOperations()`.
3. Define an explicit unlimited override for intentionally long commands, and make that choice visible in the UI/RPC response.
4. Return timeout results in a form the model can recover from instead of leaving the run stuck.
5. Add tests for default timeout, explicit shorter timeout, explicit unlimited/long timeout, and timeout output preservation.

## Acceptance Criteria

- [ ] Shell commands have a default wall-clock budget in unattended paths.
- [ ] Users and SDK/RPC clients can intentionally override the budget.
- [ ] Timeout results include useful command output and a clear timeout message.
- [ ] Tests cover both model-facing and direct bash execution paths.
