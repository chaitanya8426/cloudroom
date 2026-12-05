import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it, vi } from "vitest";
import { CodexAccounts } from "../../src/services/cloudroom/codex-accounts.js";
import type { SandboxAccount } from "../../src/services/cloudroom/sandboxes.js";

function savedAccount(id: string) {
  return {
    id,
    name: id,
    email: null,
    plan: null,
    error: null,
    accountId: `workspace-${id}`,
    accessToken: `fixture-${id}`,
    expiresAt: null,
  };
}

it("keeps concurrent Local threads on their assigned accounts when the default changes", async () => {
  const directory = await mkdtemp(join(tmpdir(), "local-codex-accounts-"));
  const path = join(directory, "accounts.json");
  let owner = { userId: "owner-a" } as SandboxAccount;
  let accounts = [savedAccount("a"), savedAccount("b")];
  let selected = "a";
  const account = async () => owner;
  const call = async (request: Record<string, unknown>) => {
    if (request.action === "use") selected = String(request.id);
    return { accounts, selected };
  };
  const restart = vi.fn();
  const service = new CodexAccounts(call, account, path, restart);
  const fetch = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValue(new Response(null, { status: 503 }));
  const authToken = (env: Awaited<ReturnType<CodexAccounts["environment"]>>) =>
    env.find(({ name }) => name === "CLOUDROOM_CODEX_ACCESS_TOKEN")?.value;
  try {
    const ownerA = await service.requireAvailable("a");
    await expect(service.requireAvailable("b")).resolves.toBe(ownerA);
    const [threadA, threadB] = await Promise.all([
      service.environment("a", ownerA),
      service.environment("b", ownerA),
    ]);
    expect([authToken(threadA), authToken(threadB)]).toEqual([
      "fixture-a",
      "fixture-b",
    ]);

    await service.request({ action: "use", id: "b" });
    expect(restart).toHaveBeenCalledOnce();
    expect(authToken(await service.environment())).toBe("fixture-b");
    const reopened = new CodexAccounts(call, account, path, restart);
    expect(authToken(await reopened.environment("a", ownerA))).toBe(
      "fixture-a",
    );

    owner = { userId: "owner-b" } as SandboxAccount;
    await expect(reopened.environment("a", ownerA)).rejects.toMatchObject({
      body: { code: "codex_account_unavailable" },
    });
    owner = { userId: "owner-a" } as SandboxAccount;
    accounts = [savedAccount("b")];
    const updated = new CodexAccounts(
      call,
      account,
      join(directory, "updated.json"),
      restart,
    );
    await expect(updated.environment("a", ownerA)).rejects.toMatchObject({
      body: { code: "codex_account_unavailable" },
    });
    expect(authToken(await updated.environment("b", ownerA))).toBe("fixture-b");
  } finally {
    fetch.mockRestore();
    await rm(directory, { recursive: true, force: true });
  }
});
