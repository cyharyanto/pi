# Add a Completion Contract for Code Changes

## Summary

The default coding-agent prompt defines the role, available tools, project context, skills, date, and cwd, but it does not tell the agent what evidence is required before claiming a code-changing task is complete. A lightweight completion contract would reduce false success without adding heavy process.

## Evidence

- The default prompt always includes concise-response and clear-file-path guidance.
- Tool-specific guidance is added when tools are active.
- There is no default instruction to inspect changed files, run scoped checks when practical, or disclose skipped verification before the final answer.

## Recommended Plan

1. Add a short default guideline for code-changing tasks:
   - inspect relevant final changes before finishing;
   - run scoped available checks when practical;
   - if checks are skipped or unavailable, say so plainly in the final answer.
2. Keep the wording proportionate so documentation-only questions and simple answers are not forced through unnecessary commands.
3. Add or update prompt snapshot tests to cover the new default guideline and custom tool-guideline composition.

## Acceptance Criteria

- [ ] The default prompt includes completion evidence guidance for code-changing tasks.
- [ ] The guideline stays concise and does not require heavyweight validation for every answer.
- [ ] Prompt tests cover the added guideline.
- [ ] The linked issue is updated with the PR URL.
