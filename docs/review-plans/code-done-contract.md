# Code-change done contract plan

## Summary

**Context:** The default coding-agent prompt gives the assistant file, shell, edit, and write tools for code-changing tasks.

**Problem:** The default behavior does not define what evidence is needed before saying a code change is complete.

**Impact:** A run can end with a confident final answer after edits even when no test, typecheck, targeted command, or explicit unverified caveat was produced.

**Recommendation:** Add a default done contract that asks the assistant to report checks run and their outcome, or explicitly say the work is unverified when no practical check was run.

## Evidence

- The default prompt currently covers tool availability, file exploration guidance, concise responses, path display, and Pi documentation lookup.
- It does not ask for verification evidence or an explicit unverified status after code-changing actions.
- The agent loop treats the final assistant message as completion once there are no more tool calls or queued follow-ups.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Add concise default prompt criteria for code-changing tasks. | Small change; improves every out-of-box session. | Prompt-only guidance can still be skipped. |
| B | Add prompt criteria plus a final-response helper/checklist in the session layer. | More consistent final answers. | More product surface and rendering decisions. |
| C | Add configurable done-contract snippets per tool or package. | Lets packages specialize verification guidance. | Can drift if no default baseline exists. |

## Recommended Plan

1. Add a short default instruction for mutating tasks: summarize changed files, checks run, and remaining verification gaps.
2. Phrase it as evidence reporting, not a blanket requirement to always run tests.
3. Let project context or custom prompts override with stricter rules when needed.
4. Consider a small session-level final-response helper only if prompt guidance proves too easy to miss.
5. Add focused prompt tests to confirm the default prompt includes the done contract only when appropriate.

## Acceptance Criteria

- [ ] Default code-changing sessions ask for checks run or an explicit unverified statement.
- [ ] The wording does not require irrelevant tests for documentation-only or trivial changes.
- [ ] Project/custom instructions can still impose stricter local verification rules.
- [ ] Prompt tests cover the default done-contract text.
