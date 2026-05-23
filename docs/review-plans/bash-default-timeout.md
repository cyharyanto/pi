# Plan bash default timeout

Related Introspection issue: I-6

## Problem

The bash tool only installs a timeout when the model supplies a positive timeout argument. In print, RPC, and SDK runs, a watcher, server, or hanging test can block the run until an external host interrupts it.

## Recommended direction

Add a configurable timeout policy rather than relying entirely on the model:

- Set a conservative default for noninteractive and embedded runs.
- Let users or hosts opt into long-running commands explicitly.
- Consider command-class hints for known watchers and servers.
- Return a clear timeout result with captured output so the model can recover.

## Acceptance criteria

- Commands without an explicit timeout are bounded by default in automated modes.
- Users can intentionally allow long-running commands when needed.
- Timeout results preserve recent output and state that the command was killed.
- Tests cover default timeout, explicit shorter timeout, and explicit long-running opt-in.
