# Durable command output

## Summary

**Context:** Bash output is streamed and truncated to keep the model context and UI bounded.

**Problem:** When output is truncated, the full output is written to an OS temp file while the persisted session keeps only the tail and temp path.

**Impact:** After restart, cleanup, or session transfer, the full failing build/test output can be gone even though the session still references it.

**Recommendation:** Store full truncated output as a session artifact or stop persisting pointers that are not durable.

## Evidence

- `packages/coding-agent/src/core/tools/output-accumulator.ts` creates full-output files under `tmpdir()`.
- `packages/coding-agent/src/core/messages.ts` includes the truncated output and full-output path in the model-facing bash text.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Store full command output under the session directory and reference it from the session entry. | Best resume behavior. | Needs cleanup/size policy. |
| B | Store a bounded middle/tail summary in session and omit temp-file references after run end. | Lower storage risk. | Full forensic detail may still be lost. |
| C | Keep temp files but warn they are ephemeral. | Minimal change. | Does not fix resumed-session evidence loss. |

## Recommended Plan

1. Add a session artifact location for command outputs that exceed context limits.
2. Move or stream full truncated output there when the command finishes.
3. Persist artifact metadata with the bash/tool result entry.
4. Add retention/size controls so long-running sessions do not grow without bound.
5. Add tests that reload a session and confirm the full output reference is still usable.

## Acceptance Criteria

- [ ] Resumed sessions can retrieve full output for truncated commands when retention allows.
- [ ] Model-facing text clearly distinguishes durable artifacts from unavailable temp files.
- [ ] Storage growth has a configurable bound or cleanup policy.
- [ ] Tests cover truncation plus session reload.
