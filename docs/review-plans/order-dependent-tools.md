# Plan order-dependent tool batches

Related Introspection issue: I-2

## Problem

The agent defaults to parallel execution for all tool calls in a model turn. That is useful for independent read-only exploration, but it is unsafe when a batch includes file mutations and a command meant to verify those mutations.

## Recommended direction

Classify built-in tools by dependency behavior:

- Read-only exploration tools can remain parallel.
- File mutations should be ordered relative to each other and relative to shell commands.
- Shell commands should not run concurrently with pending file mutations unless the caller explicitly opts into parallel execution.

The smallest safe implementation is to mark mutating tools and bash as sequential, then revisit a richer scheduler if the latency cost is noticeable.

## Acceptance criteria

- A batch containing edit/write plus bash executes in model-emitted order.
- Independent read-only calls can still run in parallel when no sequential tool is present.
- Tests cover stale-verification prevention and retained read-only parallelism.

