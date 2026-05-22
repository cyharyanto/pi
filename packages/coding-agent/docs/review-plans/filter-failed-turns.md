# Filter transient failed turns on restore

## Summary

**Context:** Retry handling removes retryable assistant error records from live model state before continuing.

**Problem:** The same failed assistant records are persisted for history and can be rebuilt into model context when the session is restored.

**Impact:** A resumed session can include empty failed assistant turns that the live retry path intentionally excluded, adding confusing context to the next model request.

**Recommendation:** Keep failed-turn history visible, but filter transient error-only assistant records out of restored model context by default.

## Evidence

- `packages/coding-agent/src/core/agent-session.ts` persists assistant messages at `message_end` before retry handling.
- `packages/coding-agent/src/core/session-manager.ts` appends persisted message entries while rebuilding context.
- `packages/coding-agent/src/core/messages.ts` passes assistant messages through conversion to LLM messages.

## Recommended Plan

1. Define which assistant failures are transient and should be excluded from restored model context, starting with error-only retry records and aborted records with empty content.
2. Keep those records in the session file and UI/export history.
3. Add a model-context reconstruction filter or message flag so restored runs match live retry semantics.
4. Add tests for retry success followed by session reload, and abort followed by session reload.

## Acceptance Criteria

- [ ] Historical failed assistant records remain visible to users.
- [ ] Restored model context excludes transient empty/error assistant records by default.
- [ ] Non-transient assistant content is preserved.
- [ ] Tests prove restored context matches live retry behavior.
