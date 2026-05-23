# RPC command scheduler plan

## Summary

**Context:** RPC mode lets external clients drive the coding agent through JSONL commands while session events stream back over stdout.

**Problem:** Incoming JSONL lines are handled independently, so a client can overlap prompts, shell runs, session switches, forks, and cancellation in ways that mutate the active session concurrently.

**Impact:** A headless integration can cancel, inspect, or switch the wrong operation if it sends commands back-to-back while a previous command is still running.

**Recommendation:** Add a command scheduling policy that serializes or rejects conflicting mutating operations while keeping safe interrupts and extension UI responses responsive.

## Evidence

- RPC input currently starts command handling without awaiting previous input-line work.
- Mutating handlers can start prompts, run bash, compact, switch or fork sessions, change model state, and rebind the active session.
- Bash cancellation is owned by one session-level abort controller, so overlapping bash commands can overwrite the cancellable operation.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Add a single RPC command queue with an allowlist for extension UI responses and explicit interrupts. | Simple mental model; protects all mutating state transitions. | Read-only queries may wait behind long operations unless separately exempted. |
| B | Add conflict classes: session mutation, prompt/run, bash, compaction, read-only, interrupt. | Keeps safe state queries responsive while blocking unsafe overlap. | More policy code and more cases to document/test. |
| C | Reject any command while busy except abort/UI responses. | Lowest implementation risk. | Less ergonomic for clients that poll state or update UI during long runs. |

## Recommended Plan

1. Define command classes and decide which are safe while the session is busy.
2. Route JSONL command handling through a small scheduler that queues, rejects, or immediately handles commands based on the current active operation.
3. Keep extension UI responses, abort, and safe read-only state queries available during long-running prompts and shell commands.
4. Add focused tests for overlapping prompt + switch, bash + abort, two bash commands, and read-only state during a busy operation.
5. Document the RPC busy/conflict behavior for embedding clients.

## Acceptance Criteria

- [ ] Conflicting mutating commands cannot overlap the same active session.
- [ ] Abort and extension UI responses remain responsive during long-running work.
- [ ] A client receives a clear response when a command is rejected due to an active conflicting operation.
- [ ] Tests cover the command conflict cases above.
