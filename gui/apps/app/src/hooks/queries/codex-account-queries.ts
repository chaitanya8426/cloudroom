import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { hideEmail } from "@cloudroom/shared-ui/lib/privacy-mode";
import { sdk } from "@/lib/sdk";
import { wsManager } from "@/lib/ws";
import { useCloudroomAccount } from "./cloudroom-queries";

const QUERY_KEY = "local-codex-account-choices";

export type CodexAccountChoice = {
  id: string;
  name: string | null;
  email: string | null;
  error: string | null;
};

export function useCodexAccountChoices(enabled: boolean) {
  const owner = useCloudroomAccount(enabled).data?.account?.id;
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!enabled || !owner) return;
    return wsManager.onPluginSignal((signal) => {
      if (
        signal.pluginId === "accounts" &&
        signal.channel === "accounts-changed"
      ) {
        void queryClient.invalidateQueries({ queryKey: [QUERY_KEY, owner] });
      }
    });
  }, [enabled, owner, queryClient]);
  return useQuery({
    queryKey: [QUERY_KEY, owner],
    enabled: enabled && Boolean(owner),
    retry: false,
    queryFn: async ({ signal }) => {
      const result = await sdk.cloudroom.codexAccounts(
        { action: "list" },
        signal,
      );
      return "accounts" in result ? result.accounts : [];
    },
  });
}

export function codexAccountLabel(
  account: { name: string | null; email: string | null },
  privacy: boolean,
) {
  const label = hideEmail(
    account.name ?? account.email ?? "Saved account",
    privacy,
  );
  return account.name && account.email && account.name !== account.email
    ? `${label} (${hideEmail(account.email, privacy)})`
    : label;
}
