"use client";

import { useEffect, useRef, useState } from "react";

import {
  ACCOUNT_TYPE_ORDER,
  ACCOUNT_TYPE_LABELS,
  type Account,
  type AccountInput,
  type AccountType,
} from "@/lib/accounts";

interface AccountFormDialogProps {
  open: boolean;
  editing: Account | null;
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (input: AccountInput) => void;
}

export function AccountFormDialog({
  open,
  editing,
  saving,
  error,
  onClose,
  onSubmit,
}: AccountFormDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState(editing?.name ?? "");
  const [type, setType] = useState<AccountType>(editing?.type ?? "debit_card");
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

  const canSubmit = name.trim().length > 0;

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!canSubmit) return;
    onSubmit({
      name: name.trim(),
      type,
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
        {editing ? "Editar cuenta" : "Nueva cuenta"}
      </h2>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <Field label="Nombre" htmlFor="account-name">
          <input
            id="account-name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ej. Tarjeta BBVA, Efectivo, Préstamo auto"
            maxLength={120}
            required
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </Field>

        <Field label="Tipo" htmlFor="account-type">
          <select
            id="account-type"
            value={type}
            onChange={(event) => setType(event.target.value as AccountType)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          >
            {ACCOUNT_TYPE_ORDER.map((value) => (
              <option key={value} value={value}>
                {ACCOUNT_TYPE_LABELS[value]}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Notas (opcional)" htmlFor="account-notes">
          <textarea
            id="account-notes"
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
                : "Crear cuenta"}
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
