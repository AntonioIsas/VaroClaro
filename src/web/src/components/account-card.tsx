"use client";

import {
  CreditCard,
  Bank,
  Wallet,
  Money,
  Plus,
} from "@phosphor-icons/react/dist/ssr";

import {
  ACCOUNT_TYPE_LABELS,
  type AccountWithBalance,
  type AccountType,
  formatMXN,
} from "@/lib/accounts";

interface AccountCardProps {
  account: AccountWithBalance;
  onAddTransaction: (account: AccountWithBalance) => void;
  onEdit: (account: AccountWithBalance) => void;
}

const TYPE_ICONS: Record<AccountType, typeof CreditCard> = {
  credit_card: CreditCard,
  debit_card: Bank,
  loan: Wallet,
  cash: Money,
};

export function AccountCard({
  account,
  onAddTransaction,
  onEdit,
}: AccountCardProps) {
  const Icon = TYPE_ICONS[account.type] ?? Wallet;

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
            <Icon size={20} className="text-muted-foreground" aria-hidden />
          </div>
          <div>
            <h3 className="text-sm font-medium text-foreground">
              {account.name}
            </h3>
            <p className="text-xs text-muted-foreground">
              {ACCOUNT_TYPE_LABELS[account.type]}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onAddTransaction(account)}
            aria-label={`Agregar transacción a ${account.name}`}
            className="rounded-lg p-2 text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground"
          >
            <Plus size={16} aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => onEdit(account)}
            aria-label={`Editar ${account.name}`}
            className="rounded-lg p-2 text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground"
          >
            <span className="text-xs font-medium">···</span>
          </button>
        </div>
      </div>

      <div className="mt-4">
        <p
          className={`font-data text-lg font-semibold ${
            account.balance >= 0 ? "text-positive" : "text-destructive"
          }`}
        >
          {formatMXN(account.balance)}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          {account.transaction_count} transaccion
          {account.transaction_count !== 1 ? "es" : ""}
        </p>
      </div>
    </div>
  );
}
