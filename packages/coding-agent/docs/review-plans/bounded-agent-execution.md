# Bounded agent and shell execution

## Summary

**Context:** Pi supports interactive use, print mode, JSON event output, and RPC mode using a shared model-controlled tool loop.

**Problem:** The loop and shell tool do not have deterministic default bounds for repeated turns or hanging commands.

**Impact:** A mistaken model loop or long-running command in headless, RPC, or unattended CLI use can consume time and cost until an external process controller intervenes.

**Recommendation:** Add configurable turn, tool-call, wall-clock, and shell timeout limits that produce a clear recoverable stop result.

## Evidence

- The shared loop continues while tool calls or follow-up messages continue, without an intrinsic maximum turn or tool-call budget.
- The bash tool accepts an optional timeout, and the schema describes it as having no default timeout.
- Print/RPC modes can run without a human actively watching the terminal, so external interruption is not a sufficient stop state.

Related: Introspection issue I-4.

## What I Found

Pi has useful recovery mechanisms for provider errors and context overflow, but routine execution control still depends on the model stopping and on shell commands returning. That is workable interactively, but it is weaker for automation modes where users expect deterministic completion or a clear failure.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Add global defaults for max turns, max tool calls, wall-clock time, and shell timeout. | Simple and consistent across modes. | Needs good defaults to avoid breaking legitimate long work. |
| B | Keep interactive defaults loose but enforce stricter print/RPC defaults. | Targets unattended risk. | Different mode behavior may surprise users. |
| C | Only add warnings when commands lack timeouts or turn counts grow. | Low disruption. | Does not produce deterministic stop states. |

## Recommended Plan

1. Add settings and CLI/RPC overrides for max turns, max tool calls, wall-clock budget, and default shell timeout.
2. Make the loop stop with a structured assistant error or tool result when a budget is exceeded.
3. Let users and models explicitly extend shell timeouts for known long-running commands.
4. Add tests for a repeating tool-call model and a bash command without a provided timeout.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Headless runs have deterministic default execution bounds.
- [ ] Budget exhaustion produces a clear stop result that callers can recover from.
- [ ] Users can intentionally override limits for long-running trusted work.
