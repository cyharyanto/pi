# Artifact tool schema and prompt alignment

Related issue: I-4

## Problem

The artifact tool schema accepts a `command` field and a `logs` command, while the model-facing instructions show `action` and `htmlArtifactLogs`. A model can follow the prompt exactly and still produce invalid tool calls.

## Recommended fix

1. Update artifact prompt examples to use `command` consistently.
2. Rename the documented log operation to `logs` or add a backwards-compatible schema alias if `htmlArtifactLogs` is intentionally supported.
3. Keep the returns section aligned with the operation names.
4. Add a small consistency check or snapshot that fails when prompt examples drift from the schema enum.

## Verification

- Exercise artifact create/update/get/logs calls in the existing tool rendering or smoke coverage.
- Run the web-ui check command after implementation.
