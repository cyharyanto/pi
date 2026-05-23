# Plan write overwrite intent

Related Introspection issue: I-4

## Problem

The write tool accepts only a path and content, creates parent directories, and overwrites an existing file if one is already present. The tool cannot distinguish new-file creation from intentional full-file replacement.

## Recommended direction

Make overwrite intent explicit while keeping new-file creation simple:

- Add an overwrite or expected state field to the write schema.
- Reject existing files unless overwrite intent is explicit.
- Prefer the exact-match edit tool for ordinary changes to existing files.
- Provide a compatibility path for callers that intentionally perform full rewrites.

## Acceptance criteria

- Writing a new file continues to work without extra ceremony.
- Writing an existing file without explicit overwrite intent returns a recoverable tool error.
- Intentional full rewrites remain possible and are visible in tool arguments/results.
- Tests cover new file, existing file rejected, and explicit overwrite accepted.

