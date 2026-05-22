# Read-only artifact runtime enforcement

Related issue: I-3

## Problem

HTML artifacts are created with a read-only artifact runtime provider, but the provider only changes its model-facing description. The injected runtime still exposes write/delete helpers and the message handler still performs those mutations.

## Recommended fix

1. In read-only mode, do not inject `createOrUpdateArtifact` or `deleteArtifact`; leave only listing and reads.
2. Enforce the same read-only check in the message handler so direct runtime messages cannot write or delete artifacts.
3. Return a clear error when a read-only sandbox attempts a mutation.
4. Add a regression case that renders an HTML artifact with a read-only provider and verifies create/update/delete attempts are rejected and do not append artifact messages.

## Verification

- Cover both the injected API shape and the message-handler guard.
- Run the web-ui check command after implementation.
