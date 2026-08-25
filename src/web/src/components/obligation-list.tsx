"use client";

import {
  CheckCircle,
  Circle,
  PencilSimple,
  Trash,
  WarningCircle,
} from "@phosphor-icons/react/dist/ssr";

import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  formatMXN,
  type MonthlyItem,
} from "@/lib/payments";

interface ObligationListProps {
  items: MonthlyItem[];
  pendingId: number | null;
  onToggle: (item: MonthlyItem) => void;
  onEdit: (item: MonthlyItem) => void;
  onDelete: (item: MonthlyItem) => void;
}

export function ObligationList({
  items,
  pendingId,
  onToggle,
  onEdit,
  onDelete,
}: ObligationListProps) {
  const groups = CATEGORY_ORDER.map((category) => ({
    category,
    rows: items.filter((item) => item.category === category),
  })).filter((group) => group.rows.length > 0);

  return (
    <div className="mt-8 space-y-8">
      {groups.map(({ category, rows }) => (
        <section key={category} aria-label={CATEGORY_LABELS[category]}>
          <h2 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {CATEGORY_LABELS[category]}
          </h2>
          <ul className="mt-3 space-y-2">
            {rows.map((item) => (
              <Row
                key={item.id}
                item={item}
                pending={pendingId === item.id}
                onToggle={onToggle}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

interface RowProps {
  item: MonthlyItem;
  pending: boolean;
  onToggle: (item: MonthlyItem) => void;
  onEdit: (item: MonthlyItem) => void;
  onDelete: (item: MonthlyItem) => void;
}

function Row({ item, pending, onToggle, onEdit, onDelete }: RowProps) {
  const paid = item.paid;

  return (
    <li
      className={`flex items-center gap-3 rounded-xl border border-border bg-card p-4 transition-colors duration-200 ${
        paid ? "opacity-70" : ""
      }`}
    >
      <button
        type="button"
        onClick={() => onToggle(item)}
        disabled={pending}
        aria-label={paid ? `Marcar ${item.name} como pendiente` : `Marcar ${item.name} como pagado`}
        aria-pressed={paid}
        className="shrink-0 transition-transform duration-150 hover:scale-110 disabled:cursor-wait disabled:opacity-50"
      >
        {paid ? (
          <CheckCircle size={24} weight="fill" className="text-positive" aria-hidden />
        ) : (
          <Circle size={24} className="text-muted-foreground" aria-hidden />
        )}
      </button>

      <div className="min-w-0 flex-1">
        <p
          className={`truncate text-sm font-medium ${
            paid ? "text-muted-foreground line-through" : "text-foreground"
          }`}
        >
          {item.name}
        </p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
          <span>Día {item.due_day}</span>
          {item.cut_day !== null && <span>· corte día {item.cut_day}</span>}
          {item.overdue && !paid && (
            <span className="inline-flex items-center gap-1 font-medium text-destructive">
              <WarningCircle size={12} aria-hidden />
              Vencido
            </span>
          )}
        </p>
      </div>

      <p
        className={`font-data shrink-0 text-sm font-semibold ${
          paid ? "text-positive" : "text-foreground"
        }`}
      >
        {formatMXN(item.amount)}
      </p>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={() => onEdit(item)}
          aria-label={`Editar ${item.name}`}
          className="rounded-lg p-2 text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground"
        >
          <PencilSimple size={16} aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => onDelete(item)}
          aria-label={`Eliminar ${item.name}`}
          className="rounded-lg p-2 text-muted-foreground transition-colors duration-200 hover:bg-destructive hover:text-destructive-foreground"
        >
          <Trash size={16} aria-hidden />
        </button>
      </div>
    </li>
  );
}
