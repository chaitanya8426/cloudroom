import { usePrivacyMode } from "@cloudroom/shared-ui/lib/privacy-mode";
import {
  codexAccountLabel,
  useCodexAccountChoices,
} from "@/hooks/queries/codex-account-queries";

export function AssignedCodexAccountLabel({
  accountId,
}: {
  accountId: string;
}) {
  const [privacy] = usePrivacyMode();
  const { data } = useCodexAccountChoices(true);
  const account = data?.find((candidate) => candidate.id === accountId);
  return account
    ? codexAccountLabel(account, privacy)
    : "Assigned Codex account";
}
