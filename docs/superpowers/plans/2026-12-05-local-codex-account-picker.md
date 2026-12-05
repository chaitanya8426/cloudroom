# Local Codex Account Picker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal** — Run simultaneous Local Codex threads on Windows with individually selected ChatGPT accounts.

**Architecture** — Persist an optional saved-account ID on each thread, resolve it on the server, and apply the resulting authorization to the thread’s existing Codex app-server connection. Use the existing account list in the composer and display the saved assignment in the thread.

**Tech stack** — TypeScript, React, SQLite, Drizzle, Vitest.

**Spec** — [Local Codex account picker](../specs/2026-12-05-local-codex-account-picker-design.md)

## Global constraints

- The first release covers Local Codex threads on Windows.
- **Use default** keeps the current behavior, including for threads created before the feature.
- Account selection is independent of usage measurements.

## Review focus

- A duplicate create request with a different account must conflict before dispatch.
- An unavailable account or a Cloudroom owner change must stop dispatch for the assigned thread.
- A default-login switch and a quota event must preserve both agents’ assignments.
- A Local history fork inherits its source’s assignment. A Hosted Cloud transfer must stop before carrying it over.
- A fresh composer submission must send the account only for Local Codex and reset the picker after a successful start.

## Task 1 — Persist and validate the assignment

- [ ] Add optional `codexAccountId` to `gui/packages/server-contract/src/api/threads.ts` and `gui/packages/domain/src/thread.ts`. Add nullable `codex_account_id` and `codex_account_owner_id` columns to the thread table and check the migration with Drizzle Kit.
- [ ] Carry `codexAccountId` through `gui/apps/server/src/services/threads/thread-create.ts`, `thread-create-helpers.ts`, and `gui/packages/db/src/data/threads.ts`. Include it in idempotency checks. Keep the source’s ID for Local Codex history forks and validate explicit requests before provisioning. Reject an assigned thread’s move to Hosted Cloud in `thread-teleport.ts` and the underlying Cloud transition.
- [ ] Extend the thread creation and fork tests with saved account A, a duplicate request for B, an invalid account, and a Cloud transfer attempt. Assert that only the Local requests with valid assignments reach dispatch.

## Task 2 — Resolve auth per thread

- [ ] In `gui/apps/server/src/services/cloudroom/codex-accounts.ts`, accept an optional account ID and owner in `environment`. Use `requireAvailable(id: string, ownerId?: string | null): Promise<string>` for admission validation and persist the returned owner ID. Refresh the assigned account as needed under that owner. Fail an explicit lookup when the account cannot be used.
- [ ] Pass the thread’s assignment from `gui/apps/server/src/services/threads/thread-runtime-config.ts`. In `gui/plugins/accounts/server.ts`, preserve the assigned identity during limit bookkeeping and exclude assigned threads from global account-switch replay.
- [ ] Extend `gui/apps/server/test/threads/thread-runtime-config.test.ts` and the account tests to exercise A and B concurrently, default changes, cache refresh, removed accounts, and rejection before fallback. Run the focused Vitest files on Windows.

## Task 3 — Pick and show accounts on Windows

- [ ] Add the existing account list and a per-draft choice to `gui/apps/app/src/components/promptbox/NewThreadComposer.tsx`. Send the chosen `codexAccountId` with the first submission. Clear the selection after success and omit it for other providers, hosted threads, and history forks.
- [ ] Show the assigned account in `gui/apps/app/src/views/thread-detail/ThreadDetailView.tsx`. For assigned threads, use assignment-specific quota and reconnect actions in the timeline.
- [ ] Extend the composer and timeline tests. Run the focused app, server, and migration checks and `git diff --check`. Build the affected Windows app targets if the pinned toolchain is available.
