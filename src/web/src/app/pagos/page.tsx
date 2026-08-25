"use client";

import Link from "next/link";
import {
  ArrowRight,
  Plus,
  FileArrowUp,
  Wallet,
} from "@phosphor-icons/react/dist/ssr";
import { useEffect, useState } from "react";

import { AccountCard } from "@/components/account-card";
import { AccountFormDialog } from "@/components/account-form-dialog";
import { TransactionFormDialog } from "@/components/transaction-form-dialog";
import { TransactionList } from "@/components/transaction-list";
import {
  ACCOUNT_TYPE_ORDER,
  ACCOUNT_TYPE_LABELS,
  fetchAccounts,
  fetchAccountTransactions,
  createAccount,
  updateAccount,
  deleteAccount,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  type Account,
  type AccountInput,
  type AccountWithBalance,
  type Transaction,
  type TransactionInput,
} from "@/lib/accounts";

export default function PagosPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [accountsWithBalances, setAccountsWithBalances] = useState<
    AccountWithBalance[]
  >([]);
  const [selectedAccountId, setSelectedAccountId] = useState<number | null>(
    null,
  );
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [accountDialogOpen, setAccountDialogOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [accountSaving, setAccountSaving] = useState(false);
  const [accountFormError, setAccountFormError] = useState<string | null>(null);

  const [txDialogOpen, setTxDialogOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [txAccountId, setTxAccountId] = useState<number | null>(null);
  const [txSaving, setTxSaving] = useState(false);
  const [txFormError, setTxFormError] = useState<string | null>(null);

  const [pendingId, setPendingId] = useState<number | null>(null);

  async function loadAccounts() {
    try {
      const data = await fetchAccounts();
      setAccounts(data);

      const enriched: AccountWithBalance[] = await Promise.all(
        data.map(async (account) => {
          const txs = await fetchAccountTransactions(account.id);
          const balance = txs.reduce((sum, tx) => sum + tx.amount, 0);
          return {
            ...account,
            balance: Math.round(balance * 100) / 100,
            transaction_count: txs.length,
          };
        }),
      );
      setAccountsWithBalances(enriched);
      setError(null);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudo cargar la información",
      );
    } finally {
      setLoading(false);
    }
  }

  async function loadTransactions(accountId: number) {
    try {
      const data = await fetchAccountTransactions(accountId);
      setTransactions(data);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudieron cargar las transacciones",
      );
    }
  }

  useEffect(() => {
    void loadAccounts();
  }, []);

  useEffect(() => {
    if (selectedAccountId) {
      void loadTransactions(selectedAccountId);
    } else {
      setTransactions([]);
    }
  }, [selectedAccountId]);

  function openCreateAccount() {
    setEditingAccount(null);
    setAccountFormError(null);
    setAccountDialogOpen(true);
  }

  function openEditAccount(account: Account) {
    setEditingAccount(account);
    setAccountFormError(null);
    setAccountDialogOpen(true);
  }

  async function handleAccountSubmit(input: AccountInput) {
    setAccountSaving(true);
    setAccountFormError(null);
    try {
      if (editingAccount) {
        await updateAccount(editingAccount.id, input);
      } else {
        await createAccount(input);
      }
      setAccountDialogOpen(false);
      await loadAccounts();
    } catch (cause) {
      setAccountFormError(
        cause instanceof Error ? cause.message : "No se pudo guardar la cuenta",
      );
    } finally {
      setAccountSaving(false);
    }
  }

  function openCreateTransaction(accountId: number) {
    setEditingTx(null);
    setTxAccountId(accountId);
    setTxFormError(null);
    setTxDialogOpen(true);
  }

  function openEditTransaction(tx: Transaction) {
    setEditingTx(tx);
    setTxAccountId(tx.account_id);
    setTxFormError(null);
    setTxDialogOpen(true);
  }

  async function handleTxSubmit(input: TransactionInput) {
    setTxSaving(true);
    setTxFormError(null);
    try {
      if (editingTx) {
        await updateTransaction(editingTx.id, input);
      } else {
        await createTransaction(input);
      }
      setTxDialogOpen(false);
      await loadAccounts();
      if (selectedAccountId) {
        await loadTransactions(selectedAccountId);
      }
    } catch (cause) {
      setTxFormError(
        cause instanceof Error
          ? cause.message
          : "No se pudo guardar la transacción",
      );
    } finally {
      setTxSaving(false);
    }
  }

  async function handleDeleteTransaction(tx: Transaction) {
    setPendingId(tx.id);
    try {
      await deleteTransaction(tx.id);
      await loadAccounts();
      if (selectedAccountId) {
        await loadTransactions(selectedAccountId);
      }
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "No se pudo eliminar",
      );
    } finally {
      setPendingId(null);
    }
  }

  const groupedAccounts = ACCOUNT_TYPE_ORDER.map((type) => ({
    type,
    accounts: accountsWithBalances.filter((a) => a.type === type),
  })).filter((group) => group.accounts.length > 0);

  return (
    <main className="min-h-screen p-6 sm:p-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Cuentas</h1>
          <p className="text-sm text-muted-foreground">
            Tu dinero, en claro
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/dashboard"
            aria-label="Ir al panel general"
            className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium transition-colors duration-200 hover:bg-muted sm:hidden"
          >
            Panel
          </Link>
          <button
            type="button"
            onClick={() => {
              /* TODO: import logic */
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium transition-colors duration-200 hover:bg-muted"
          >
            <FileArrowUp size={16} aria-hidden />
            Importar
          </button>
          <button
            type="button"
            onClick={openCreateAccount}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors duration-200 hover:bg-primary-hover"
          >
            <Plus size={16} weight="bold" aria-hidden />
            Nueva cuenta
          </button>
        </div>
      </header>

      {error && (
        <div className="mt-6 rounded-xl border border-destructive bg-card p-4">
          <p className="text-sm text-destructive">{error}</p>
          <button
            type="button"
            onClick={() => {
              setError(null);
              void loadAccounts();
            }}
            className="mt-2 text-sm font-medium underline underline-offset-4 hover:text-foreground"
          >
            Reintentar
          </button>
        </div>
      )}

      {loading ? (
        <LoadingState />
      ) : accountsWithBalances.length === 0 ? (
        <EmptyState onCreate={openCreateAccount} />
      ) : (
        <>
          <div className="mt-8 space-y-8">
            {groupedAccounts.map((group) => (
              <section key={group.type}>
                <h2 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {ACCOUNT_TYPE_LABELS[group.type]}
                </h2>
                <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {group.accounts.map((account) => (
                    <AccountCard
                      key={account.id}
                      account={account}
                      onAddTransaction={(a) => openCreateTransaction(a.id)}
                      onEdit={openEditAccount}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>

          {selectedAccountId && (
            <section className="mt-8">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-medium text-foreground">
                  Transacciones
                </h2>
                <button
                  type="button"
                  onClick={() => setSelectedAccountId(null)}
                  className="text-xs text-muted-foreground hover:text-foreground"
                >
                  Cerrar
                </button>
              </div>
              <div className="mt-3">
                <TransactionList
                  transactions={transactions}
                  pendingId={pendingId}
                  onEdit={openEditTransaction}
                  onDelete={(tx) => void handleDeleteTransaction(tx)}
                />
              </div>
            </section>
          )}
        </>
      )}

      <AccountFormDialog
        open={accountDialogOpen}
        editing={editingAccount}
        saving={accountSaving}
        error={accountFormError}
        onClose={() => setAccountDialogOpen(false)}
        onSubmit={(input) => void handleAccountSubmit(input)}
      />

      <TransactionFormDialog
        open={txDialogOpen}
        editing={editingTx}
        accountId={txAccountId}
        saving={txSaving}
        error={txFormError}
        onClose={() => setTxDialogOpen(false)}
        onSubmit={(input) => void handleTxSubmit(input)}
      />

      <footer className="mt-12 pb-8">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground"
        >
          Ir al panel general
          <ArrowRight size={14} aria-hidden />
        </Link>
      </footer>
    </main>
  );
}

function LoadingState() {
  return (
    <section aria-busy="true" aria-label="Cargando cuentas" className="mt-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="h-[140px] animate-pulse rounded-xl border border-border bg-card"
          />
        ))}
      </div>
    </section>
  );
}

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <section className="mt-8 rounded-xl border border-border bg-card p-10 text-center">
      <Wallet size={40} className="mx-auto text-muted-foreground" aria-hidden />
      <h2 className="mt-4 text-lg font-semibold">Sin cuentas registradas</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
        Crea tu primera cuenta para empezar a registrar transacciones y ver tu
        dinero en claro.
      </p>
      <button
        type="button"
        onClick={onCreate}
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors duration-200 hover:bg-primary-hover"
      >
        <Plus size={16} weight="bold" aria-hidden />
        Crear primera cuenta
      </button>
    </section>
  );
}
