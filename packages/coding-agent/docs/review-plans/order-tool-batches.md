# Order Tool Batches for File Changes

## Summary

The coding agent currently allows an assistant message to run multiple tool calls in parallel by default. That is useful for independent reads, but it is unsafe when the same batch mixes file mutations and validation commands because validation can start before the final workspace state exists.

## Evidence

- The agent default is parallel tool execution unless configured otherwise.
- The loop only switches a batch to sequential execution when the agent is configured sequentially or one tool in the batch declares sequential execution.
- The built-in bash, edit, and write tools do not currently declare sequential execution.

## Recommended Plan

1. Mark built-in side-effectful tools as sequential:
   - bash
   - edit
   - write
2. Keep read-only tools parallel where possible so independent exploration remains efficient.
3. Add a regression test that emits a mixed write/edit plus bash batch and asserts the bash command starts after the mutation tool completes.
4. Verify existing agent-loop tests still cover the generic sequential override behavior.

## Acceptance Criteria

- [ ] A batch containing write, edit, or bash executes sequentially.
- [ ] Purely read-only batches can still execute in parallel.
- [ ] A regression test covers mixed mutation/validation ordering.
- [ ] The linked issue is updated with the PR URL.
