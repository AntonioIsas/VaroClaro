"use client";

import {
  ArrowUpRight,
  ArrowDownRight,
  ArrowsLeftRight,
  PencilSimple,
  Trash,
} from "@phosphor-icons/react/dist/ssr";

import {
  formatMXN,
  formatDate,
  type Transaction,
  type TransactionType,
} from "@/lib/accounts";

interface TransactionListProps {
  transactions: Transaction[];
  pendingId: number | null;
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
}

const TYPE_CONFIG: Record<
  TransactionType,
  { icon: typeof ArrowUpRight; color: string; label: string }
> = {
  income: { icon: ArrowUpRight, color: "text-positive", label: "Ingreso" },
  expense: {
    icon: ArrowDownRight,
    color: "text-destructive",
    label: "Gasto",
  },
  transfer: {
    icon: ArrowsLeftRight,
    color: "text-secondary",
    label: "Transferencia",
  },
};

export function TransactionList({
  transactions,
  pendingId,
  onEdit,
  onDelete,
}: TransactionListProps) {
  if (transactions.length === 0) {
    return (
      <p className="py-4 text-center text-sm text-muted-foreground">
        Sin transacciones
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {transactions.map((tx) => (
        <TransactionRow
          key={tx.id}
          transaction={tx}
          pending={pendingId === tx.id}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}

interface TransactionRowProps {
  transaction: Transaction;
  pending: boolean;
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
}

function TransactionRow({
  transaction,
  pending,
  onEdit,
  onDelete,
}: TransactionRowProps) {
  const config = TYPE_CONFIG[transaction.type];
  const Icon = config.icon;

  return (
    <li className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 transition-colors duration-200">
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted ${config.color}`}
      >
        <Icon size={16} aria-hidden />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">
          {transaction.description}
        </p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
          <span className="font-data">{formatDate(transaction.date)}</span>
          {transaction.category && (
            <>
              <span>·</span>
              <span>{transaction.category}</span>
            </>
          )}
        </p>
      </div>

      <p
        className={`font-data shrink-0 text-sm font-semibold ${
          transaction.amount >= 0 ? "text-positive" : "text-destructive"
        }`}
      >
        {formatMXN(transaction.amount)}
      </p>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={() => onEdit(transaction)}
          aria-label={`Editar ${transaction.description}`}
          className="rounded-lg p-2 text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground"
        >
          <PencilSimple size={16} aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => onDelete(transaction)}
          aria-label={`Eliminar ${transaction.description}`}
          className="rounded-lg p-2 text-muted-foreground transition-colors duration-200 hover:bg-destructive hover:text-destructive-foreground"
        >
          <Trash size={16} aria-hidden />
        </button>
      </div>
    </li>
  );
}
