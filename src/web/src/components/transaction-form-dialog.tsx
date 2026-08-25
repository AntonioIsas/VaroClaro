"use client";

import { useEffect, useRef, useState } from "react";

import {
  type Transaction,
  type TransactionInput,
  type TransactionType,
} from "@/lib/accounts";

const TRANSACTION_TYPES: { value: TransactionType; label: string }[] = [
  { value: "expense", label: "Gasto" },
  { value: "income", label: "Ingreso" },
  { value: "transfer", label: "Transferencia" },
];

interface TransactionFormDialogProps {
  open: boolean;
  editing: Transaction | null;
  accountId: number | null;
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (input: TransactionInput) => void;
}

export function TransactionFormDialog({
  open,
  editing,
  accountId,
  saving,
  error,
  onClose,
  onSubmit,
}: TransactionFormDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [date, setDate] = useState(
    editing?.date
      ? new Date(editing.date).toISOString().slice(0, 10)
      : new Date().toISOString().slice(0, 10),
  );
  const [description, setDescription] = useState(editing?.description ?? "");
  const [amount, setAmount] = useState(
    editing ? String(Math.abs(editing.amount)) : "",
  );
  const [type, setType] = useState<TransactionType>(
    editing?.type ?? "expense",
  );
  const [category, setCategory] = useState(editing?.category ?? "");
  const [notes, setNotes] = useState(editing?.notes ?? "");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const canSubmit = description.trim().length > 0 && Number(amount) > 0;

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!canSubmit || !accountId) return;

    const numAmount = Number(amount);
    const signedAmount = type === "expense" ? -numAmount : numAmount;

    onSubmit({
      account_id: accountId,
      date: new Date(date).toISOString(),
      description: description.trim(),
      amount: signedAmount,
      type,
      category: category.trim() === "" ? null : category.trim(),
      notes: notes.trim() === "" ? null : notes.trim(),
    });
  }

  return (
    <dialog
      ref={dialogRef}
      onCancel={onClose}
      className="w-full max-w-md rounded-xl border border-border bg-card p-6 text-foreground backdrop:bg-black/60"
    >
      <h2 className="text-lg font-semibold">
        {editing ? "Editar transacción" : "Nueva transacción"}
      </h2>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Fecha" htmlFor="tx-date">
            <input
              id="tx-date"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
              className="font-data w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </Field>

          <Field label="Tipo" htmlFor="tx-type">
            <select
              id="tx-type"
              value={type}
              onChange={(event) =>
                setType(event.target.value as TransactionType)
              }
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            >
              {TRANSACTION_TYPES.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field label="Descripción" htmlFor="tx-description">
          <input
            id="tx-description"
            type="text"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Ej. Compra en super, Depósito nómina"
            maxLength={200}
            required
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Monto (MXN)" htmlFor="tx-amount">
            <input
              id="tx-amount"
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="0.00"
              required
              className="font-data w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </Field>

          <Field label="Categoría (opcional)" htmlFor="tx-category">
            <input
              id="tx-category"
              type="text"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              placeholder="Ej. Super, Gasolina, Nómina"
              maxLength={60}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </Field>
        </div>

        <Field label="Notas (opcional)" htmlFor="tx-notes">
          <textarea
            id="tx-notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            rows={2}
            maxLength={500}
            className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </Field>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-border px-4 py-2 text-sm font-medium transition-colors duration-200 hover:bg-muted"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!canSubmit || saving}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors duration-200 hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving
              ? "Guardando…"
              : editing
                ? "Guardar cambios"
                : "Agregar transacción"}
          </button>
        </div>
      </form>
    </dialog>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="mb-1 block text-xs font-medium uppercase tracking-wider text-muted-foreground"
      >
        {label}
      </label>
      {children}
    </div>
  );
}
