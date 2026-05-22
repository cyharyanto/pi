# Bound Shell Commands by Default

## Summary

The bash tool supports a timeout argument, but the default contract leaves it unset unless the model supplies one. That makes routine coding tasks vulnerable to hanging tests, watch processes, and interactive commands that never finish in print, RPC, or interactive modes.

## Evidence

- The bash tool schema describes timeout as optional with no default.
- The local executor only installs a kill timer when a positive timeout is provided.
- The execution path forwards the model-supplied timeout directly to the shell backend.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Add a configurable default timeout for bash calls, with an explicit opt-out for intentional long-running commands. | Bounds unattended runs and keeps user intent visible. | Needs settings naming and migration defaults. |
| B | Keep runtime behavior but strengthen the prompt/tool guidance to require timeouts for tests and commands likely to hang. | Small prompt-only change. | Still depends on model discipline for the safety boundary. |
| C | Add command classification in a pre-execution hook and prompt users before likely long-running commands. | Stronger for interactive use. | More complex and less suitable for headless/RPC use unless host policy is defined. |

## Recommended Plan

1. Implement option A with a conservative default and a documented way to request no timeout for intentional long-running commands.
2. Add tool-result wording that clearly distinguishes timed-out commands from nonzero exits.
3. Add tests for default timeout application, explicit timeout override, and explicit long-running opt-out.
4. Keep prompt guidance short: use bounded commands for checks; only opt out when the user asked for a long-running process.

## Acceptance Criteria

- [ ] Bash commands have a bounded default in ordinary coding-agent sessions.
- [ ] Users and SDK hosts can intentionally opt into long-running commands.
- [ ] Timeout, override, and opt-out behavior are covered by tests.
- [ ] The linked issue is updated with the PR URL.
