# Attachment session autosave

Related issue: I-5

## Problem

Attachment sends create `user-with-attachments` messages, but the example app only treats role `user` as a user message when generating a title, creating a session ID, and deciding whether to autosave.

## Recommended fix

1. Introduce a small helper that treats both `user` and `user-with-attachments` as user-authored turns.
2. Use that helper in title generation and save eligibility.
3. For title generation, extract the text part from attachment messages and fall back to the first attachment filename when no user text is present.
4. Add a regression case for an attachment-first conversation that creates a session ID and persists messages after the assistant response.

## Verification

- Run the example or nearest browser smoke coverage for an attachment-first chat.
- Run the web-ui check command after implementation.
