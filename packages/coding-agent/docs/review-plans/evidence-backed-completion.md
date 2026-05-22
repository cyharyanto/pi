# Evidence-backed completion

## Summary

**Context:** The default prompt lets the agent read, execute commands, edit code, and write files even when a project does not provide local instructions.

**Problem:** The default prompt does not say what counts as done after a code mutation.

**Impact:** The agent can report completion without running checks, inspecting changed files, or explaining why validation was skipped.

**Recommendation:** Add a small default completion contract for mutation tasks without overriding project-specific instructions.

## Evidence

- `packages/coding-agent/src/core/system-prompt.ts` builds concise/file-path/tool-use guidelines.
- Existing prompt tests assert tool visibility and guideline plumbing, but not completion evidence or skipped-check reporting.

## What I Found

Project context files can supply stronger rules, but Pi should still have a safe baseline for repositories without `AGENTS.md` or `CLAUDE.md`. The default should be concise and proportional rather than mandating expensive checks for every edit.

## Recommended Plan

1. Add default prompt guidance for mutation tasks:
   - inspect the changed path before finalizing when feasible;
   - run the most relevant lightweight check when obvious;
   - if no check is run, state that validation was not run and why.
2. Keep project context higher priority: local instructions can name the exact commands.
3. Add prompt tests that assert the completion contract appears when mutation tools are enabled.
4. Avoid eval-specific requirements in this change; this is a default task-completion contract.

## Acceptance Criteria

- [ ] Default mutation-capable sessions include evidence-before-success guidance.
- [ ] Read-only sessions are not told to run mutation-related checks.
- [ ] Final-answer guidance is concise enough not to bloat the prompt.
- [ ] Prompt tests pin the new behavior.
