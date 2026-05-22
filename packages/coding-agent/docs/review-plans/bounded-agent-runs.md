# Bounded agent runs

## Summary

**Context:** The agent loop alternates model turns and tool execution until there are no tool calls or queued messages.

**Problem:** The coding-agent runtime does not expose default budgets for turns, tool calls, or repeated actions.

**Impact:** A bad model/tool loop can continue spending tokens or touching files until a provider error, context overflow, or user abort stops it.

**Recommendation:** Add configurable run budgets with a clear stop result that preserves the current state and explains what limit fired.

## Evidence

- `packages/agent/src/agent-loop.ts` continues while tool calls or pending messages remain.
- The core loop has stop extension points, but the coding-agent settings do not define max turn/tool-call or repeated-action budgets.

## What I Found

The lower-level loop supports `shouldStopAfterTurn` and tool-level `terminate`, so the missing piece is not extensibility. The product runtime needs default, user-visible limits for normal CLI/SDK sessions.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Add coding-agent settings for max turns, max tool calls, and repeated identical tool-call thresholds. | Directly addresses runaway sessions. | Needs sensible defaults and user messaging. |
| B | Add only a max-turn budget. | Simple first step. | Does not catch high-volume tool batches in one turn. |
| C | Leave budgets to extensions. | Maximum flexibility. | Default users remain unprotected. |

## Recommended Plan

1. Add runtime counters for turns and tool calls in each prompt run.
2. Add settings with conservative defaults and opt-out or high-limit options for trusted automation.
3. Detect repeated identical tool calls or repeated failures with no changed input.
4. Stop with an assistant-visible/user-visible message that names the limit and suggests how to continue.
5. Add tests for max turns, max tool calls, and repeated-action stop behavior.

## Acceptance Criteria

- [ ] A runaway tool loop stops before provider/context failure.
- [ ] The final state is persisted and recoverable.
- [ ] Users can intentionally raise or disable limits for trusted runs.
- [ ] Tests cover default and configured limits.
