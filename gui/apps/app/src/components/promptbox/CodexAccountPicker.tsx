import { usePrivacyMode } from "@cloudroom/shared-ui/lib/privacy-mode";
import {
  codexAccountLabel,
  type CodexAccountChoice,
} from "@/hooks/queries/codex-account-queries";

export function CodexAccountPicker({
  accounts,
  value,
  onChange,
  disabled,
}: {
  accounts: readonly CodexAccountChoice[] | undefined;
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
}) {
  const [privacy] = usePrivacyMode();
  return (
    <label className="flex items-center gap-2 px-3.5 pt-2 text-xs text-muted-foreground">
      Codex account
      <select
        className="min-w-0 max-w-72 rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">Use default</option>
        {value && !accounts?.some((account) => account.id === value) ? (
          <option value={value}>Unavailable account</option>
        ) : null}
        {accounts?.map((account) => (
          <option
            key={account.id}
            value={account.id}
            disabled={Boolean(account.error)}
          >
            {codexAccountLabel(account, privacy)}
          </option>
        ))}
      </select>
    </label>
  );
}
