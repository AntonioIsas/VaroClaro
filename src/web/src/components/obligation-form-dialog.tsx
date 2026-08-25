"use client";

import { useEffect, useRef, useState } from "react";

import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  type Obligation,
  type ObligationCategory,
  type ObligationInput,
} from "@/lib/payments";

interface ObligationFormDialogProps {
  open: boolean;
  editing: Obligation | null;
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (input: ObligationInput) => void;
}

export function ObligationFormDialog({
  open,
  editing,
  saving,
  error,
  onClose,
  onSubmit,
}: ObligationFormDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState(editing?.name ?? "");
  const [category, setCategory] = useState<ObligationCategory>(
    editing?.category ?? "fixed",
  );
  const [amount, setAmount] = useState(
    editing ? String(editing.amount) : "",
  );
  const [dueDay, setDueDay] = useState(String(editing?.due_day ?? 1));
  const [cutDay, setCutDay] = useState(
    editing?.cut_day === null || editing?.cut_day === undefined
      ? ""
      : String(editing.cut_day),
  );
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

  const isCard = category === "credit_card";
  const canSubmit =
    name.trim().length > 0 &&
    Number(amount) > 0 &&
    Number(dueDay) >= 1 &&
    Number(dueDay) <= 31;

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!canSubmit) return;
    onSubmit({
      name: name.trim(),
      category,
      amount: Number(amount),
      due_day: Number(dueDay),
      cut_day: isCard && cutDay !== "" ? Number(cutDay) : null,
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
        {editing ? "Editar pago" : "Nuevo pago"}
      </h2>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <Field label="Nombre" htmlFor="obligation-name">
          <input
            id="obligation-name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ej. Tarjeta BBVA, Renta, Préstamo auto"
            maxLength={120}
            required
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Categoría" htmlFor="obligation-category">
            <select
              id="obligation-category"
              value={category}
              onChange={(event) =>
                setCategory(event.target.value as ObligationCategory)
              }
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            >
              {CATEGORY_ORDER.map((value) => (
                <option key={value} value={value}>
                  {CATEGORY_LABELS[value]}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Monto mensual (MXN)" htmlFor="obligation-amount">
            <input
              id="obligation-amount"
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
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Día de pago" htmlFor="obligation-due-day">
            <input
              id="obligation-due-day"
              type="number"
              min="1"
              max="31"
              value={dueDay}
              onChange={(event) => setDueDay(event.target.value)}
              required
              className="font-data w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </Field>

          {isCard && (
            <Field label="Día de corte (opcional)" htmlFor="obligation-cut-day">
              <input
                id="obligation-cut-day"
                type="number"
                min="1"
                max="31"
                value={cutDay}
                onChange={(event) => setCutDay(event.target.value)}
                className="font-data w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
            </Field>
          )}
        </div>

        <Field label="Notas (opcional)" htmlFor="obligation-notes">
          <textarea
            id="obligation-notes"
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
            {saving ? "Guardando…" : editing ? "Guardar cambios" : "Agregar pago"}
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
