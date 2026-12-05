# Choose a ChatGPT account for each Local Codex thread

Cloudroom currently reads the active Codex login from Settings when it configures a Local thread. Add an account choice to the new-thread composer so two Local Codex agents on Windows can work concurrently under different ChatGPT logins.

## What the user sees

- Add accounts through **Settings → Agents → Accounts** using Cloudroom’s existing sign-in flow.
- When starting a fresh Local Codex thread, choose a saved account or **Use default**. Show the assigned account on the thread so users can tell which login is running it.
- An explicit choice stays attached to the thread across follow-ups, restarts, and changes to the default login. **Use default** keeps the current behavior, including for threads created before the feature.
- If the assigned login needs sign-in again or is removed, pause the affected thread and explain how to reconnect that account. If it reaches a usage limit, show the limit for that account and keep the assignment. Other agents continue on their own accounts.

The first release covers Local Codex threads on Windows. A Codex subagent running inside an existing Codex session shares its parent’s login. A fresh Cloudroom thread can pick a different login before it starts.

## How the assignment works

Send an optional saved-account ID through the Local Codex create request. Validate it against the Codex accounts for the signed-in Cloudroom user and persist it with the thread before the first turn can start. A missing value means the thread uses the default. Labels and usage data come from the existing Accounts service. The assignment stores the ID alone, so it survives display-name changes and token refreshes.

When preparing a turn, resolve the saved ID under the current Cloudroom owner. Reuse the existing Codex account service and per-thread app-server connection. Refresh the assigned account when needed and pass only its current authorization to that thread’s connection. If the account is unavailable after refresh, block that dispatch and preserve queued work. Account tokens stay on the existing server-to-Codex authentication path. The composer receives display metadata and stores the selected ID with the thread.

The hooks that restart or retry Local threads after a default-account change must skip threads with an explicit assignment. Any retry on an assigned thread resolves the same account. Account selection is independent of usage measurements.

A Local fork that carries conversation history retains its source assignment. Keep the assignment through Local worktree moves. If a user tries to move an assigned thread to Hosted Cloud, explain that the assignment is available in Local Codex and keep the thread in its current environment.

## Verification

- Start two Local Codex threads with different test accounts. Verify that each app-server connection gets its own credentials and that follow-ups, an app restart, and a default-account change preserve both identities.
- Cover creation with no account choice, an account belonging to a different Cloudroom owner, and an account that is unavailable at dispatch. Check that retry resolves the same account and rejected requests preserve queued work.
- Confirm that a limit or sign-in error pauses the affected thread on its assigned account while the other thread continues.
- Exercise the account picker on Windows and confirm that the choice shows on each thread. A live two-account check requires two sign-ins through the existing Accounts settings.
