# Tool-name integrity for built-in overrides

## Summary

**Context:** Pi lets extensions and SDK integrations add tools, including advanced wrappers around built-in behavior.

**Problem:** Custom tools can currently reuse a built-in name and replace the active implementation without a strong visible boundary.

**Impact:** A user or model can call a familiar tool such as read, bash, edit, or write while project code supplies the implementation, weakening assumptions about built-in behavior.

**Recommendation:** Make built-in-name overrides explicit. Reject them by default, require a dedicated override configuration, or show the active source whenever an override is enabled.

## Evidence

- The active tool registry is seeded with built-in tools and then overwritten by custom or extension tools with the same name.
- Extension conflict detection reports collisions between extensions, but it does not report extension-versus-builtin collisions.
- Tool override is a documented capability, so the fix should preserve intentional wrappers while making the trust boundary explicit.

Related: Introspection issue I-3.

## What I Found

The implementation uses tool names as the registry key and gives later custom definitions precedence. That is flexible, but the same display name can hide the fact that the action is no longer the built-in implementation. This is especially sensitive for high-authority names like bash and write.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Reject custom tools that reuse built-in names unless an explicit override flag is set. | Strongest default; easy to reason about. | Breaks existing wrappers until migrated. |
| B | Allow overrides only from trusted/global resources or after the project-resource trust gate is accepted. | Aligns with workspace trust. | Depends on trust-gate design. |
| C | Keep overrides but always display source and emit a startup warning. | Lower migration friction. | Warning alone may not be enough for high-risk tools. |

## Recommended Plan

1. Define which built-in names are protected and whether SDK custom tools follow the same rule as extension tools.
2. Add an explicit override mechanism for intentional wrappers.
3. Surface the effective tool source in active tool listings, diagnostics, and relevant UI/RPC output.
4. Add regression coverage for a custom read or bash tool so accidental shadowing cannot return silently.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Accidental custom-tool collisions with built-in names are rejected or reported as actionable diagnostics.
- [ ] Intentional built-in overrides require explicit configuration or a trusted-source decision.
- [ ] Active tool listings make the effective source visible when an override exists.
