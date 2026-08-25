"use client";

import Link from "next/link";
import {
  ArrowRight,
  CaretLeft,
  CaretRight,
  CalendarBlank,
  Plus,
  Wallet,
} from "@phosphor-icons/react/dist/ssr";
import { useEffect, useState } from "react";
import { ObligationFormDialog } from "@/components/obligation-form-dialog";
import { ObligationList } from "@/components/obligation-list";
import { MonthSummary } from "@/components/month-summary";
import {
  createObligation,
  currentMonth,
  deleteObligation,
  fetchMonthlyBoard,
  monthLabel,
  shiftMonth,
  togglePayment,
  updateObligation,
  type MonthlyBoard,
  type MonthlyItem,
  type Obligation,
  type ObligationInput,
} from "@/lib/payments";

export default function PagosPage() {
  const [month, setMonth] = useState<string>(() => currentMonth());
  const [board, setBoard] = useState<MonthlyBoard | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Obligation | null>(null);
  const [formNonce, setFormNonce] = useState(0);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<number | null>(null);

  const stale = !board || board.summary.month !== month;

  useEffect(() => {
    let cancelled = false;
    fetchMonthlyBoard(month)
      .then((data) => {
        if (cancelled) return;
        setBoard(data);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(
          cause instanceof Error
            ? cause.message
            : "No se pudo cargar la información",
        );
      });
    return () => {
      cancelled = true;
    };
  }, [month]);

  async function refresh(period: string) {
    try {
      const data = await fetchMonthlyBoard(period);
      setBoard(data);
      setError(null);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudo cargar la información",
      );
    }
  }

  function openCreate() {
    setEditing(null);
    setFormError(null);
    setFormNonce((nonce) => nonce + 1);
    setDialogOpen(true);
  }

  function openEdit(item: MonthlyItem) {
    setEditing(item);
    setFormError(null);
    setFormNonce((nonce) => nonce + 1);
    setDialogOpen(true);
  }

  async function handleSubmit(input: ObligationInput) {
    setSaving(true);
    setFormError(null);
    try {
      if (editing) {
        await updateObligation(editing.id, input);
      } else {
        await createObligation(input);
      }
      setDialogOpen(false);
      await refresh(month);
    } catch (cause) {
      setFormError(
        cause instanceof Error ? cause.message : "No se pudo guardar el pago",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(item: MonthlyItem) {
    setPendingId(item.id);
    try {
      await togglePayment(item.id, month);
      if (board) {
        setBoard({
          ...board,
          items: board.items.map((row) =>
            row.id === item.id ? { ...row, paid: !item.paid } : row,
          ),
        });
      }
      await refresh(month);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo actualizar");
    } finally {
      setPendingId(null);
    }
  }

  async function handleDelete(item: MonthlyItem) {
    setPendingId(item.id);
    try {
      await deleteObligation(item.id);
      await refresh(month);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo eliminar");
    } finally {
      setPendingId(null);
    }
  }

  return (
    <main className="min-h-screen p-6 sm:p-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Pagos del mes</h1>
          <p className="text-sm capitalize text-muted-foreground">
            Tu dinero, en claro — {monthLabel(month)}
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
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors duration-200 hover:bg-primary-hover"
          >
            <Plus size={16} weight="bold" aria-hidden />
            Nuevo pago
          </button>
        </div>
      </header>

      <nav aria-label="Cambiar mes" className="mt-6 flex items-center gap-1">
        <button
          type="button"
          onClick={() => setMonth(shiftMonth(month, -1))}
          aria-label="Mes anterior"
          className="rounded-lg border border-border p-2 transition-colors duration-200 hover:bg-muted"
        >
          <CaretLeft size={16} aria-hidden />
        </button>
        <span className="font-data inline-flex min-w-36 items-center justify-center gap-2 rounded-lg border border-border px-4 py-2 text-sm capitalize">
          <CalendarBlank size={16} aria-hidden />
          {monthLabel(month)}
        </span>
        <button
          type="button"
          onClick={() => setMonth(shiftMonth(month, 1))}
          aria-label="Mes siguiente"
          className="rounded-lg border border-border p-2 transition-colors duration-200 hover:bg-muted"
        >
          <CaretRight size={16} aria-hidden />
        </button>
        {month !== currentMonth() && (
          <button
            type="button"
            onClick={() => setMonth(currentMonth())}
            className="ml-2 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground"
          >
            Hoy
          </button>
        )}
      </nav>

      {error && (
        <div className="mt-6 rounded-xl border border-destructive bg-card p-4">
          <p className="text-sm text-destructive">{error}</p>
          <button
            type="button"
            onClick={() => void refresh(month)}
            className="mt-2 text-sm font-medium underline underline-offset-4 hover:text-foreground"
          >
            Reintentar
          </button>
        </div>
      )}

      {stale && !error ? (
        <LoadingState />
      ) : board && !stale ? (
        <>
          <MonthSummary summary={board.summary} />

          {board.items.length === 0 ? (
            <EmptyState onCreate={openCreate} />
          ) : (
            <ObligationList
              items={board.items}
              pendingId={pendingId}
              onToggle={(item) => void handleToggle(item)}
              onEdit={openEdit}
              onDelete={(item) => void handleDelete(item)}
            />
          )}
        </>
      ) : null}

      <ObligationFormDialog
        key={`${editing?.id ?? "new"}-${formNonce}`}
        open={dialogOpen}
        editing={editing}
        saving={saving}
        error={formError}
        onClose={() => setDialogOpen(false)}
        onSubmit={(input) => void handleSubmit(input)}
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
    <section aria-busy="true" aria-label="Cargando pagos del mes" className="mt-8">
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="h-[92px] animate-pulse rounded-xl border border-border bg-card"
          />
        ))}
      </div>
      <div className="mt-8 space-y-2">
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="h-[68px] animate-pulse rounded-xl border border-border bg-card"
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
      <h2 className="mt-4 text-lg font-semibold">Sin pagos registrados</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
        Registra tus tarjetas de crédito, préstamos y gastos fijos para ver
        todo lo que vence este mes en un solo lugar.
      </p>
      <button
        type="button"
        onClick={onCreate}
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors duration-200 hover:bg-primary-hover"
      >
        <Plus size={16} weight="bold" aria-hidden />
        Registrar primer pago
      </button>
    </section>
  );
}
