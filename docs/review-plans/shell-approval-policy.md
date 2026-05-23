# Plan shell approval policy

Related Introspection issue: I-3

## Problem

The shell tool supports extension interception, but the default product path does not provide a first-class approval policy for destructive or external side-effect commands.

## Recommended direction

Add a native shell risk policy with configurable modes:

- Allow known-safe read-only commands without interruption.
- Require confirmation for destructive filesystem operations, package installation, commits/pushes, and network execution patterns.
- Let SDK and RPC hosts provide approval responses programmatically.
- Treat no response or denied approval as a tool error that the model can recover from.

## Acceptance criteria

- Default interactive mode prompts before high-impact shell commands.
- RPC/SDK integrations can approve, deny, or set a policy without relying on extensions.
- The model receives a clear blocked-action result when approval is denied or unavailable.
- Tests cover approved, denied, and no-approval-host behavior.

