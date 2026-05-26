# Ordered workspace actions

## Summary

**Context:** Pi executes multiple same-turn tool calls in parallel unless the session or one tool asks for sequential execution.

**Problem:** Built-in mutation and shell tools do not currently force sequential execution, so a same-turn batch can mix edits, reads, and commands without a deterministic workspace order.

**Impact:** A check can run before an edit finishes, or a read can inspect stale content, giving the agent misleading evidence about whether the work is correct.

**Recommendation:** Sequence mutation-bearing tool batches so reads and commands observe the intended workspace state.

## Evidence

- The core agent defaults tool execution to parallel.
- The loop only switches to sequential mode when the global mode or a tool's execution mode requests it.
- Built-in write, edit, and bash tools do not declare a sequential execution mode.
- File mutation queuing protects same-path mutations but does not order cross-file mutations or command/read actions in the same assistant turn.

Related: Introspection issue I-2.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Mark write, edit, and bash as sequential built-ins. | Smallest change; preserves parallelism for read-only batches. | Serializes multiple independent shell/read-adjacent actions when bash is included. |
| B | Add batch classification in the loop: if any call mutates or shells out, run the whole batch sequentially. | Keeps tool definitions simple and centralizes policy. | Requires a reliable tool metadata flag for custom tools. |
| C | Add explicit tool metadata such as `workspaceEffect: read | mutate | command` and sequence only risky mixes. | Most precise and extensible for custom tools. | Larger API change for tool authors and tests. |

## Recommended Plan

1. Start with a minimal built-in fix by marking write/edit/bash sequential or introducing equivalent built-in metadata.
2. Add tests where a model emits edit plus bash/read in one turn and assert execution order is deterministic.
3. Document how extension/custom tools can request sequential execution when they mutate shared state.
4. Consider a follow-up API for richer workspace-effect metadata if extension authors need precise batching.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Same-turn built-in mutation and shell batches execute in a deterministic order.
- [ ] Read-only batches can still run in parallel where safe.
- [ ] Tests cover at least one mutation-plus-command batch.
