# Custom-provider key contract

Related issue: I-2

## Problem

The chat send path checks only the provider-key store before calling the agent. Custom provider records keep their optional API key separately, and embedders can provide their own `session.getApiKey`, so selectable custom-provider models can be blocked before the configured key path runs.

## Recommended fix

1. Move the preflight to a shared resolver that first honors the active session's configured key provider.
2. Teach the default resolver to look up custom provider records by selected provider name and return the provider-level key when present.
3. Only show the API-key prompt when the selected provider is a known cloud provider that actually uses the provider-key store, or when the configured resolver reports that a key is required.
4. Add a regression case where a custom-provider model with a provider-level key sends without adding a duplicate provider-key-store entry.

## Verification

- Add or update the nearest web-ui unit/browser smoke coverage for custom-provider send preflight.
- Run the web-ui check command after implementation.
